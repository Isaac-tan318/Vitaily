from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import (
    create_access_token,
    create_refresh_token,
    upsert_identity,
    verify_apple_identity_token,
    verify_google_identity_token,
    verify_refresh_token,
)
from app.db.database import get_db
from app.schemas import AuthResponse, AuthTokenRequest, DemoAuthRequest, RefreshRequest
from app.seed.demo import ensure_demo_user
from app.services.stats import compute_dashboard

router = APIRouter(prefix='/v1/auth', tags=['auth'])


@router.post('/demo', response_model=AuthResponse)
def sign_in_demo(payload: DemoAuthRequest, db: Session = Depends(get_db)):
    if payload.access_code != settings.demo_access_code:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail='Invalid demo access code')
    user = ensure_demo_user(db, payload.access_code)
    return {
        'accessToken': create_access_token(user),
        'refreshToken': create_refresh_token(user, db),
        'provider': 'demo',
        'user': compute_dashboard(db, user)['user'],
    }


@router.post('/google', response_model=AuthResponse)
async def sign_in_google(payload: AuthTokenRequest, db: Session = Depends(get_db)):
    if not payload.id_token:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='idToken required')
    claims = await verify_google_identity_token(payload.id_token)
    user = upsert_identity(
        db=db,
        provider='google',
        subject=claims['sub'],
        email=claims.get('email'),
        first_name=claims.get('given_name'),
    )
    return {
        'accessToken': create_access_token(user),
        'refreshToken': create_refresh_token(user, db),
        'provider': 'google',
        'user': compute_dashboard(db, user)['user'],
    }


@router.post('/apple', response_model=AuthResponse)
async def sign_in_apple(payload: AuthTokenRequest, db: Session = Depends(get_db)):
    if not payload.identity_token:
        raise HTTPException(status_code=status.HTTP_422_UNPROCESSABLE_ENTITY, detail='identityToken required')
    claims = await verify_apple_identity_token(payload.identity_token)
    user = upsert_identity(
        db=db,
        provider='apple',
        subject=claims['sub'],
        email=claims.get('email'),
        first_name='Apple user',
    )
    return {
        'accessToken': create_access_token(user),
        'refreshToken': create_refresh_token(user, db),
        'provider': 'apple',
        'user': compute_dashboard(db, user)['user'],
    }


@router.post('/refresh', response_model=AuthResponse)
def refresh(payload: RefreshRequest, db: Session = Depends(get_db)):
    user = verify_refresh_token(payload.refresh_token, db)
    return {
        'accessToken': create_access_token(user),
        'refreshToken': create_refresh_token(user, db),
        'provider': user.identities[0].provider if user.identities else 'demo',
        'user': compute_dashboard(db, user)['user'],
    }
