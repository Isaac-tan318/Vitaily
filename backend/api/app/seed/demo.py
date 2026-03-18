from datetime import UTC, datetime, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Advisory, Alert, AuthIdentity, CheckIn, MetricReading, User, UserPreference
from app.services.stats import refresh_daily_stats


def ensure_demo_user(db: Session, access_code: str) -> User:
    identity = db.scalar(select(AuthIdentity).where(AuthIdentity.provider == 'demo', AuthIdentity.subject == access_code))
    if identity:
        user = db.get(User, identity.user_id)
        if user:
            return user

    user = User(first_name='Demo', email='demo@vitaily.app', onboarding_complete=True, streak_days=5)
    db.add(user)
    db.flush()
    db.add(AuthIdentity(user_id=user.id, provider='demo', subject=access_code, email=user.email))
    db.add(
        UserPreference(
            user_id=user.id,
            motivation='Insights',
            priority_metrics=['Heart rate', 'Stress level'],
            desired_outcome='Better awareness',
        )
    )

    for index in range(7):
        created_at = datetime.now(UTC) - timedelta(days=6 - index)
        check_in = CheckIn(
            user_id=user.id,
            status='completed',
            processing_stage='completed',
            summary='Seeded demo check-in',
            sleep_score=7 - (index % 2),
            stress_level=4 + (index % 3),
            symptom_flags=['Low energy'] if index in {3, 4, 5} else [],
            created_at=created_at,
        )
        db.add(check_in)
        db.flush()

        values = {
            'heartRate': 72 + index,
            'breathingRate': 15 + (index % 3),
            'fatigue': 3.8 + index * 0.28,
            'stress': 4.1 + index * 0.24,
        }
        labels = {
            'heartRate': ('Heart Rate', 'bpm'),
            'breathingRate': ('Breathing Rate', 'br/min'),
            'fatigue': ('Fatigue', 'score'),
            'stress': ('Stress', 'score'),
        }
        for key, value in values.items():
            label, unit = labels[key]
            db.add(
                MetricReading(
                    user_id=user.id,
                    check_in_id=check_in.id,
                    key=key,
                    label=label,
                    unit=unit,
                    value=value,
                    confidence=0.78 + (index * 0.015),
                    delta_from_baseline=0.8 if key in {'fatigue', 'stress'} else 2,
                    trend_slope=0.2,
                    quality_flags=[] if index < 5 else ['high_motion'],
                    created_at=created_at,
                )
            )

        db.add(
            Advisory(
                check_in_id=check_in.id,
                headline='Steady routines help steady signals.',
                primary_advisory='Keep hydration high and favor a lighter evening reset while your stress trend normalizes.',
                secondary_advisories=[
                    'A short walk can help reset afternoon fatigue.',
                    'Try tomorrow’s check-in in softer front lighting for a stronger signal.',
                ],
                follow_up_recommendation='Repeat the check-in at the same time tomorrow if today felt unusually stressful.',
                why_today='Stress and fatigue are drifting above your weekly baseline while confidence stays acceptable.',
                safety_notice='Vitaily is a wellness tool and does not diagnose medical conditions.',
                escalation_suggestion='If symptoms persist or worsen, consult a qualified clinician.',
                model='seeded-demo',
                generated_at=created_at,
            )
        )

    latest_check_in = db.scalar(select(CheckIn).where(CheckIn.user_id == user.id).order_by(CheckIn.created_at.desc()))
    if latest_check_in:
        db.add(
            Alert(
                user_id=user.id,
                check_in_id=latest_check_in.id,
                title='Stress and fatigue have risen for 3 consecutive days',
                body='Consider a lighter schedule, extra hydration, and a repeat check-in tomorrow at the same time.',
                severity='warning',
            )
        )

    db.commit()
    refresh_daily_stats(db, user)
    return user
