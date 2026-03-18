from __future__ import annotations

from collections import defaultdict
from datetime import UTC, date, timedelta

from sqlalchemy import desc, select
from sqlalchemy.orm import Session

from app.models import Advisory, Alert, CheckIn, DailyUserStat, MetricReading, User


def _serialize_metrics(rows: list[MetricReading]) -> list[dict]:
    return [
        {
            'key': row.key,
            'label': row.label,
            'unit': row.unit,
            'value': row.value,
            'confidence': row.confidence,
            'deltaFromBaseline': row.delta_from_baseline,
            'trendSlope': row.trend_slope,
            'qualityFlags': row.quality_flags,
        }
        for row in rows
    ]


def _serialize_alerts(rows: list[Alert]) -> list[dict]:
    return [
        {
            'id': row.id,
            'title': row.title,
            'body': row.body,
            'severity': row.severity,
            'createdAt': row.created_at,
        }
        for row in rows
    ]


def _serialize_advisory(row: Advisory | None) -> dict | None:
    if not row:
        return None
    return {
        'headline': row.headline,
        'primaryAdvisory': row.primary_advisory,
        'secondaryAdvisories': row.secondary_advisories,
        'followUpRecommendation': row.follow_up_recommendation,
        'whyToday': row.why_today,
        'safetyNotice': row.safety_notice,
        'escalationSuggestion': row.escalation_suggestion,
        'generatedAt': row.generated_at,
        'model': row.model,
    }


def check_in_to_response(db: Session, check_in: CheckIn) -> dict:
    metrics = db.scalars(
        select(MetricReading).where(MetricReading.check_in_id == check_in.id).order_by(MetricReading.key)
    ).all()
    advisory = db.scalar(select(Advisory).where(Advisory.check_in_id == check_in.id))
    alerts = db.scalars(select(Alert).where(Alert.check_in_id == check_in.id).order_by(desc(Alert.created_at))).all()

    return {
        'id': check_in.id,
        'status': check_in.status,
        'createdAt': check_in.created_at,
        'processingStage': check_in.processing_stage,
        'summary': check_in.summary,
        'metrics': _serialize_metrics(metrics),
        'advisory': _serialize_advisory(advisory),
        'alerts': _serialize_alerts(alerts),
    }


def refresh_daily_stats(db: Session, user: User) -> DailyUserStat:
    seven_days_ago = date.today() - timedelta(days=6)
    recent_check_ins = db.scalars(
        select(CheckIn)
        .where(CheckIn.user_id == user.id, CheckIn.status == 'completed')
        .where(CheckIn.created_at >= seven_days_ago)
        .order_by(CheckIn.created_at)
    ).all()

    check_in_ids = [item.id for item in recent_check_ins]
    metrics = (
        db.scalars(select(MetricReading).where(MetricReading.check_in_id.in_(check_in_ids))).all()
        if check_in_ids
        else []
    )
    confidence_values = [metric.confidence for metric in metrics]
    stress_values = [metric.value for metric in metrics if metric.key == 'stress']

    stat = db.scalar(
        select(DailyUserStat).where(DailyUserStat.user_id == user.id, DailyUserStat.recorded_date == date.today())
    )
    if not stat:
        stat = DailyUserStat(user_id=user.id, recorded_date=date.today())
        db.add(stat)

    stat.weekly_check_ins = len(recent_check_ins)
    stat.average_confidence = round(sum(confidence_values) / len(confidence_values), 4) if confidence_values else 0
    low_conf = len([value for value in confidence_values if value < 0.65])
    stat.low_confidence_rate = round(low_conf / len(confidence_values), 4) if confidence_values else 0
    stat.baseline_stress = round(sum(stress_values) / len(stress_values), 4) if stress_values else 0
    db.commit()
    db.refresh(stat)
    return stat


def compute_dashboard(db: Session, user: User) -> dict:
    refresh_daily_stats(db, user)

    recent_completed = db.scalars(
        select(CheckIn)
        .where(CheckIn.user_id == user.id, CheckIn.status == 'completed')
        .order_by(desc(CheckIn.created_at))
        .limit(7)
    ).all()
    latest_check_in = recent_completed[0] if recent_completed else None
    latest_alerts = db.scalars(
        select(Alert).where(Alert.user_id == user.id).order_by(desc(Alert.created_at)).limit(3)
    ).all()

    trend_points = defaultdict(dict)
    metric_rows = (
        db.scalars(select(MetricReading).where(MetricReading.check_in_id.in_([item.id for item in recent_completed]))).all()
        if recent_completed
        else []
    )
    for row in metric_rows:
        day_key = next(item.created_at.date().isoformat() for item in recent_completed if item.id == row.check_in_id)
        trend_points[day_key][row.key] = row.value
        trend_points[day_key].setdefault('confidence_values', []).append(row.confidence)

    trends = []
    for check_in in reversed(recent_completed):
        day = check_in.created_at.date().isoformat()
        entry = trend_points.get(day, {})
        confidence_values = entry.get('confidence_values', [0])
        trends.append(
            {
                'date': day,
                'heartRate': round(entry.get('heartRate', 0), 2),
                'breathingRate': round(entry.get('breathingRate', 0), 2),
                'fatigue': round(entry.get('fatigue', 0), 2),
                'stress': round(entry.get('stress', 0), 2),
                'confidence': round(sum(confidence_values) / len(confidence_values), 4),
            }
        )

    latest_advisory = (
        db.scalar(select(Advisory).where(Advisory.check_in_id == latest_check_in.id))
        if latest_check_in
        else None
    )
    latest_stat = db.scalar(
        select(DailyUserStat).where(DailyUserStat.user_id == user.id).order_by(desc(DailyUserStat.recorded_date))
    )
    latest_metrics = check_in_to_response(db, latest_check_in) if latest_check_in else None

    return {
        'user': {
            'id': user.id,
            'firstName': user.first_name,
            'streakDays': user.streak_days,
            'completionRate': round(min(1, (latest_stat.weekly_check_ins / 7) if latest_stat else 0), 2),
            'onboardingComplete': user.onboarding_complete,
        },
        'latestCheckIn': latest_metrics,
        'latestAdvisory': _serialize_advisory(latest_advisory),
        'alerts': _serialize_alerts(latest_alerts),
        'trends': trends,
        'stats': {
            'averageConfidence': latest_stat.average_confidence if latest_stat else 0,
            'lowConfidenceRate': latest_stat.low_confidence_rate if latest_stat else 0,
            'weeklyCheckIns': latest_stat.weekly_check_ins if latest_stat else 0,
            'baselineStress': latest_stat.baseline_stress if latest_stat else 0,
        },
    }
