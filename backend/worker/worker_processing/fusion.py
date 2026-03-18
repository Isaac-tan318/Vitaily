from __future__ import annotations

from dataclasses import dataclass

import numpy as np

from worker_processing.audio import AudioSignals
from worker_processing.video import VideoSignals


@dataclass
class FusedMetric:
    key: str
    label: str
    unit: str
    value: float
    confidence: float
    quality_flags: list[str]


def _clip(value: float, low: float, high: float) -> float:
    return float(np.clip(value, low, high))


def fuse_metrics(
    *,
    video: VideoSignals,
    audio: AudioSignals,
    sleep_score: int,
    stress_level: int,
    symptom_flags: list[str],
) -> tuple[list[FusedMetric], str]:
    fatigue_value = _clip(
        video.visual_fatigue * 0.45 + audio.audio_fatigue * 0.2 + (10 - sleep_score) * 0.35,
        0,
        10,
    )
    stress_value = _clip(
        video.visual_stress * 0.25 + audio.audio_stress * 0.4 + stress_level * 0.35,
        0,
        10,
    )
    if symptom_flags:
        fatigue_value = _clip(fatigue_value + 0.25 * len(symptom_flags), 0, 10)
        stress_value = _clip(stress_value + 0.15 * len(symptom_flags), 0, 10)

    metrics = [
        FusedMetric(
            key='heartRate',
            label='Heart Rate',
            unit='bpm',
            value=video.heart_rate,
            confidence=video.heart_confidence,
            quality_flags=video.quality_flags,
        ),
        FusedMetric(
            key='breathingRate',
            label='Breathing Rate',
            unit='br/min',
            value=video.breathing_rate,
            confidence=video.breathing_confidence,
            quality_flags=video.quality_flags,
        ),
        FusedMetric(
            key='fatigue',
            label='Fatigue',
            unit='score',
            value=round(fatigue_value, 2),
            confidence=round(_clip((video.visual_confidence * 0.55) + (audio.confidence * 0.25) + 0.2, 0, 0.98), 4),
            quality_flags=list({*video.quality_flags, *audio.quality_flags}),
        ),
        FusedMetric(
            key='stress',
            label='Stress',
            unit='score',
            value=round(stress_value, 2),
            confidence=round(_clip((video.visual_confidence * 0.35) + (audio.confidence * 0.35) + 0.3, 0, 0.98), 4),
            quality_flags=list({*video.quality_flags, *audio.quality_flags}),
        ),
    ]

    summary = (
        f"Heart rate estimated at {video.heart_rate:.0f} bpm and breathing at {video.breathing_rate:.0f} br/min. "
        f"Fatigue scored {fatigue_value:.1f}/10 and stress scored {stress_value:.1f}/10."
    )
    return metrics, summary


def should_raise_alert(metric_history: dict[str, list[float]], current_values: dict[str, float]) -> bool:
    worsening = 0
    thresholds = {
        'heartRate': 8,
        'breathingRate': 2,
        'fatigue': 2,
        'stress': 2,
    }
    for key, history in metric_history.items():
        if len(history) < 3:
            continue
        baseline = float(np.mean(history))
        if current_values[key] - baseline >= thresholds[key]:
            worsening += 1
    return worsening >= 2
