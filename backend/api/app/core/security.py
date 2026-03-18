from __future__ import annotations

import hashlib
from datetime import datetime, timedelta, timezone
from typing import Any

import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.db.database import get_db
from app.models import AuthIdentity, RefreshToken, User

security_scheme = HTTPBearer(auto_error=False)
password_context = CryptContext(schemes=['bcrypt'], deprecated='auto')


def _now() -> datetime:
    return datetime.now(timezone.utc)


def create_token(payload: dict[str, Any], expires_delta: timedelta) -> str:
    data = payload.copy()
    data.update({'exp': _now() + expires_delta})
    return jwt.encode(data, settings.jwt_secret, algorithm='HS256')


def create_access_token(user: User) -> str:
    return create_token({'sub': user.id, 'type': 'access'}, timedelta(minutes=settings.access_token_minutes))


def create_refresh_token(user: User, db: Session) -> str:
    raw_token = create_token({'sub': user.id, 'type': 'refresh'}, timedelta(days=settings.refresh_token_days))
    token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
    db.add(
        RefreshToken(
            user_id=user.id,
            token_hash=token_hash,
            expires_at=_now() + timedelta(days=settings.refresh_token_days),
        )
    )
    db.commit()
    return raw_token


def verify_refresh_token(raw_token: str, db: Session) -> User:
    token_hash = hashlib.sha256(raw_token.encode('utf-8')).hexdigest()
    claims = decode_token(raw_token, expected_type='refresh')
    token_row = db.scalar(select(RefreshToken).where(RefreshToken.token_hash == token_hash))
    if not token_row or token_row.expires_at < _now():
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Refresh token expired')

    user = db.get(User, claims['sub'])
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='User not found')
    return user


def decode_token(token: str, expected_type: str) -> dict[str, Any]:
    try:
      claims = jwt.decode(token, settings.jwt_secret, algorithms=['HS256'])
    except JWTError as exc:
      raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid token') from exc

    if claims.get('type') != expected_type:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Unexpected token type')

    return claims


async def verify_google_identity_token(id_token: str) -> dict[str, Any]:
    keys = await _fetch_jwks('https://www.googleapis.com/oauth2/v3/certs')
    last_error: Exception | None = None
    for audience in settings.google_client_id_list:
        try:
            return _decode_external_jwt(
                token=id_token,
                keys=keys,
                audience=audience,
                issuer='https://accounts.google.com',
            )
        except Exception as exc:  # noqa: BLE001
            last_error = exc

    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=f'Invalid Google token: {last_error}')


async def verify_apple_identity_token(identity_token: str) -> dict[str, Any]:
    keys = await _fetch_jwks('https://appleid.apple.com/auth/keys')
    return _decode_external_jwt(
        token=identity_token,
        keys=keys,
        audience=settings.apple_bundle_id,
        issuer='https://appleid.apple.com',
    )


def _decode_external_jwt(token: str, keys: list[dict[str, Any]], audience: str, issuer: str) -> dict[str, Any]:
    header = jwt.get_unverified_header(token)
    key = next((item for item in keys if item.get('kid') == header.get('kid')), None)
    if not key:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Matching signing key not found')
    return jwt.decode(token, key, algorithms=[header.get('alg', 'RS256')], audience=audience, issuer=issuer)


async def _fetch_jwks(url: str) -> list[dict[str, Any]]:
    async with httpx.AsyncClient(timeout=10) as client:
        response = await client.get(url)
        response.raise_for_status()
        return response.json()['keys']


def normalize_email(email: str) -> str:
    value = email.strip().lower()
    if '@' not in value:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='Valid email is required')
    return value


def hash_password(password: str) -> str:
    return password_context.hash(password)


def verify_password(password: str, password_hash: str) -> bool:
    return password_context.verify(password, password_hash)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(security_scheme),
    db: Session = Depends(get_db),
) -> User:
    if not credentials:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Authentication required')
    claims = decode_token(credentials.credentials, expected_type='access')
    user = db.get(User, claims['sub'])
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='User not found')
    return user


def upsert_identity(db: Session, provider: str, subject: str, email: str | None, first_name: str | None) -> User:
    identity = db.scalar(
        select(AuthIdentity).where(AuthIdentity.provider == provider, AuthIdentity.subject == subject)
    )

    if identity:
        user = db.get(User, identity.user_id)
        if user:
            return user

    normalized_email = normalize_email(email) if email else None
    user = db.scalar(select(User).where(User.email == normalized_email)) if normalized_email else None
    if not user:
        user = User(email=normalized_email, first_name=first_name or 'Friend')
        db.add(user)
        db.flush()
    elif first_name and user.first_name == 'Friend':
        user.first_name = first_name

    db.add(AuthIdentity(user_id=user.id, provider=provider, subject=subject, email=normalized_email))
    db.commit()
    db.refresh(user)
    return user


def register_password_user(db: Session, email: str, password: str, first_name: str) -> User:
    normalized_email = normalize_email(email)
    existing_identity = db.scalar(
        select(AuthIdentity).where(AuthIdentity.provider == 'password', AuthIdentity.subject == normalized_email)
    )
    if existing_identity:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail='Account already exists')

    user = db.scalar(select(User).where(User.email == normalized_email))
    if not user:
        user = User(email=normalized_email, first_name=first_name.strip() or 'Friend')
        db.add(user)
        db.flush()
    elif first_name.strip() and user.first_name == 'Friend':
        user.first_name = first_name.strip()

    db.add(
        AuthIdentity(
            user_id=user.id,
            provider='password',
            subject=normalized_email,
            email=normalized_email,
            password_hash=hash_password(password),
        )
    )
    db.commit()
    db.refresh(user)
    return user


def authenticate_password_user(db: Session, email: str, password: str) -> User:
    normalized_email = normalize_email(email)
    identity = db.scalar(
        select(AuthIdentity).where(AuthIdentity.provider == 'password', AuthIdentity.subject == normalized_email)
    )
    if not identity or not identity.password_hash or not verify_password(password, identity.password_hash):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='Invalid email or password')

    user = db.get(User, identity.user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail='User not found')
    return user
