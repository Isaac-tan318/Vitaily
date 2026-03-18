from __future__ import annotations

from datetime import date, datetime, timezone
from uuid import uuid4

from sqlalchemy import Boolean, Date, DateTime, Float, ForeignKey, Integer, JSON, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.database import Base


def utcnow() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = 'users'

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    email: Mapped[str | None] = mapped_column(String(255), nullable=True, unique=True)
    first_name: Mapped[str] = mapped_column(String(120), default='Friend')
    onboarding_complete: Mapped[bool] = mapped_column(Boolean, default=False)
    streak_days: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    identities: Mapped[list[AuthIdentity]] = relationship(back_populates='user')
    preferences: Mapped[UserPreference | None] = relationship(back_populates='user', uselist=False)


class AuthIdentity(Base):
    __tablename__ = 'auth_identities'
    __table_args__ = (UniqueConstraint('provider', 'subject', name='uq_provider_subject'),)

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'))
    provider: Mapped[str] = mapped_column(String(32))
    subject: Mapped[str] = mapped_column(String(255))
    email: Mapped[str | None] = mapped_column(String(255), nullable=True)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)

    user: Mapped[User] = relationship(back_populates='identities')


class RefreshToken(Base):
    __tablename__ = 'refresh_tokens'

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'))
    token_hash: Mapped[str] = mapped_column(String(128), unique=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class UserPreference(Base):
    __tablename__ = 'user_preferences'

    user_id: Mapped[str] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'), primary_key=True)
    motivation: Mapped[str] = mapped_column(String(120))
    priority_metrics: Mapped[list[str]] = mapped_column(JSON, default=list)
    desired_outcome: Mapped[str] = mapped_column(String(120))

    user: Mapped[User] = relationship(back_populates='preferences')


class CheckIn(Base):
    __tablename__ = 'check_ins'

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'))
    status: Mapped[str] = mapped_column(String(32), default='created')
    processing_stage: Mapped[str | None] = mapped_column(String(120), nullable=True)
    summary: Mapped[str | None] = mapped_column(Text, nullable=True)
    sleep_score: Mapped[int | None] = mapped_column(Integer, nullable=True)
    stress_level: Mapped[int | None] = mapped_column(Integer, nullable=True)
    symptom_flags: Mapped[list[str]] = mapped_column(JSON, default=list)
    video_blob_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    voice_blob_path: Mapped[str | None] = mapped_column(String(500), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class MetricReading(Base):
    __tablename__ = 'metric_readings'

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'))
    check_in_id: Mapped[str] = mapped_column(ForeignKey('check_ins.id', ondelete='CASCADE'))
    key: Mapped[str] = mapped_column(String(32))
    label: Mapped[str] = mapped_column(String(120))
    unit: Mapped[str] = mapped_column(String(24))
    value: Mapped[float] = mapped_column(Float)
    confidence: Mapped[float] = mapped_column(Float)
    delta_from_baseline: Mapped[float] = mapped_column(Float, default=0)
    trend_slope: Mapped[float] = mapped_column(Float, default=0)
    quality_flags: Mapped[list[str]] = mapped_column(JSON, default=list)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Advisory(Base):
    __tablename__ = 'advisories'

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    check_in_id: Mapped[str] = mapped_column(ForeignKey('check_ins.id', ondelete='CASCADE'), unique=True)
    headline: Mapped[str] = mapped_column(String(255))
    primary_advisory: Mapped[str] = mapped_column(Text)
    secondary_advisories: Mapped[list[str]] = mapped_column(JSON, default=list)
    follow_up_recommendation: Mapped[str | None] = mapped_column(Text, nullable=True)
    why_today: Mapped[str] = mapped_column(Text)
    safety_notice: Mapped[str] = mapped_column(Text)
    escalation_suggestion: Mapped[str | None] = mapped_column(Text, nullable=True)
    model: Mapped[str] = mapped_column(String(120))
    generated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class Alert(Base):
    __tablename__ = 'alerts'

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'))
    check_in_id: Mapped[str | None] = mapped_column(ForeignKey('check_ins.id', ondelete='CASCADE'), nullable=True)
    title: Mapped[str] = mapped_column(String(255))
    body: Mapped[str] = mapped_column(Text)
    severity: Mapped[str] = mapped_column(String(24), default='info')
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class AnalyticsEvent(Base):
    __tablename__ = 'analytics_events'

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str | None] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'), nullable=True)
    name: Mapped[str] = mapped_column(String(120))
    properties: Mapped[dict] = mapped_column(JSON, default=dict)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class DailyUserStat(Base):
    __tablename__ = 'daily_user_stats'
    __table_args__ = (UniqueConstraint('user_id', 'recorded_date', name='uq_user_date'),)

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey('users.id', ondelete='CASCADE'))
    recorded_date: Mapped[date] = mapped_column(Date)
    weekly_check_ins: Mapped[int] = mapped_column(Integer, default=0)
    average_confidence: Mapped[float] = mapped_column(Float, default=0)
    low_confidence_rate: Mapped[float] = mapped_column(Float, default=0)
    baseline_stress: Mapped[float] = mapped_column(Float, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)


class MediaObject(Base):
    __tablename__ = 'media_objects'

    id: Mapped[str] = mapped_column(String, primary_key=True, default=lambda: str(uuid4()))
    check_in_id: Mapped[str] = mapped_column(ForeignKey('check_ins.id', ondelete='CASCADE'))
    kind: Mapped[str] = mapped_column(String(32))
    blob_path: Mapped[str] = mapped_column(String(500))
    status: Mapped[str] = mapped_column(String(32), default='pending')
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=utcnow)
