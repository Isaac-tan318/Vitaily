from __future__ import annotations

import asyncio
import json
import os
import sys
import tempfile
from pathlib import Path

from azure.storage.blob import BlobServiceClient
from sqlalchemy import desc, select

API_PATH = Path(__file__).resolve().parents[1] / 'api'
if str(API_PATH) not in sys.path:
    sys.path.insert(0, str(API_PATH))

from app.core.config import settings  # noqa: E402
from app.db.database import SessionLocal  # noqa: E402
from app.models import Advisory, Alert, CheckIn, MediaObject, MetricReading, User  # noqa: E402
from app.services.advisory import generate_advisory  # noqa: E402
from app.services.stats import refresh_daily_stats  # noqa: E402
from app.services.storage import blob_service, queue_client  # noqa: E402
from worker_processing.audio import analyze_audio
from worker_processing.fusion import fuse_metrics, should_raise_alert
from worker_processing.video import analyze_video


def _download_blob(blob_path: str) -> str:
    container = blob_service.get_container_client(settings.storage_container)
    blob = container.get_blob_client(blob_path)
    suffix = '.mp4' if blob_path.endswith('.mp4') else '.m4a'
    handle = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    handle.write(blob.download_blob().readall())
    handle.close()
    return handle.name


def _delete_blob(blob_path: str) -> None:
    container = blob_service.get_container_client(settings.storage_container)
    try:
        container.delete_blob(blob_path)
    except Exception:  # noqa: BLE001
        pass


async def process_check_in(check_in_id: str) -> None:
    db = SessionLocal()
    try:
        check_in = db.get(CheckIn, check_in_id)
        if not check_in:
            return

        user = db.get(User, check_in.user_id)
        if not user:
            return

        check_in.status = 'processing'
        check_in.processing_stage = 'extracting_video_signals'
        db.commit()

        video_path = _download_blob(check_in.video_blob_path)
        voice_path = _download_blob(check_in.voice_blob_path)

        video = analyze_video(video_path)
        check_in.processing_stage = 'extracting_audio_signals'
        db.commit()
        audio = analyze_audio(voice_path)

        metrics, summary = fuse_metrics(
            video=video,
            audio=audio,
            sleep_score=check_in.sleep_score or 5,
            stress_level=check_in.stress_level or 5,
            symptom_flags=check_in.symptom_flags or [],
        )

        history_rows = db.scalars(
            select(MetricReading)
            .where(MetricReading.user_id == user.id)
            .order_by(desc(MetricReading.created_at))
            .limit(28)
        ).all()
        history_by_key: dict[str, list[float]] = {}
        for row in history_rows:
            history_by_key.setdefault(row.key, []).append(row.value)

        current_values = {metric.key: metric.value for metric in metrics}

        db.query(MetricReading).filter(MetricReading.check_in_id == check_in.id).delete()
        for metric in metrics:
            history = history_by_key.get(metric.key, [])[:7]
            baseline = sum(history) / len(history) if history else metric.value
            slope = ((metric.value - history[-1]) / max(len(history), 1)) if history else 0
            db.add(
                MetricReading(
                    user_id=user.id,
                    check_in_id=check_in.id,
                    key=metric.key,
                    label=metric.label,
                    unit=metric.unit,
                    value=metric.value,
                    confidence=metric.confidence,
                    delta_from_baseline=round(metric.value - baseline, 2),
                    trend_slope=round(slope, 4),
                    quality_flags=metric.quality_flags,
                )
            )

        if should_raise_alert(history_by_key, current_values):
            db.add(
                Alert(
                    user_id=user.id,
                    check_in_id=check_in.id,
                    title='Sustained negative trend detected',
                    body='At least two metrics are drifting above your recent baseline across multiple days. Consider a lighter schedule and repeat the check-in tomorrow.',
                    severity='warning',
                )
            )

        check_in.processing_stage = 'generating_advisory'
        db.commit()

        advisory_payload = {
            'metrics': current_values,
            'confidence': {metric.key: metric.confidence for metric in metrics},
            'trendSummary': {
                key: {
                    'baseline': round(sum(values[:7]) / len(values[:7]), 2) if values[:7] else None,
                    'recentValues': values[:3],
                }
                for key, values in history_by_key.items()
            },
            'sleepScore': check_in.sleep_score,
            'stressLevel': check_in.stress_level,
            'symptomFlags': check_in.symptom_flags,
            'qualityFlags': list({flag for metric in metrics for flag in metric.quality_flags}),
            'summary': summary,
        }
        advisory = await generate_advisory(advisory_payload)

        db.query(Advisory).filter(Advisory.check_in_id == check_in.id).delete()
        db.add(
            Advisory(
                check_in_id=check_in.id,
                headline=advisory['headline'],
                primary_advisory=advisory['primaryAdvisory'],
                secondary_advisories=advisory['secondaryAdvisories'],
                follow_up_recommendation=advisory.get('followUpRecommendation'),
                why_today=advisory['whyToday'],
                safety_notice=advisory['safetyNotice'],
                escalation_suggestion=advisory.get('escalationSuggestion'),
                model=advisory['model'],
            )
        )

        check_in.status = 'completed'
        check_in.processing_stage = 'completed'
        check_in.summary = summary

        media_rows = db.scalars(select(MediaObject).where(MediaObject.check_in_id == check_in.id)).all()
        for row in media_rows:
            row.status = 'purged'

        refresh_daily_stats(db, user)
        db.commit()

        _delete_blob(check_in.video_blob_path)
        _delete_blob(check_in.voice_blob_path)
        try:
            os.unlink(video_path)
            os.unlink(voice_path)
        except OSError:
            pass
    except Exception as exc:  # noqa: BLE001
        db.rollback()
        failed_check_in = db.get(CheckIn, check_in_id)
        if failed_check_in:
            failed_check_in.status = 'failed'
            failed_check_in.processing_stage = f'failed: {exc}'
            db.commit()
    finally:
        db.close()


async def main() -> None:
    while True:
        processed = False
        messages = queue_client.receive_messages(messages_per_page=1, visibility_timeout=180)
        for message_batch in messages.by_page():
            for message in message_batch:
                processed = True
                payload = json.loads(message.content)
                await process_check_in(payload['check_in_id'])
                queue_client.delete_message(message)
        if not processed:
            await asyncio.sleep(3)


if __name__ == '__main__':
    asyncio.run(main())
