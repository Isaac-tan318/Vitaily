from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache

import librosa
import numpy as np


@dataclass
class AudioSignals:
    audio_stress: float
    audio_fatigue: float
    confidence: float
    speech_rate: float
    emotion_label: str
    quality_flags: list[str]


@lru_cache(maxsize=1)
def _load_emotion_classifier():
    try:
        from speechbrain.inference.interfaces import foreign_class

        return foreign_class(
            source='speechbrain/emotion-recognition-wav2vec2-IEMOCAP',
            pymodule_file='custom_interface.py',
            classname='CustomEncoderWav2vec2Classifier',
        )
    except Exception:  # noqa: BLE001
        return None


def _energy_voice_segments(rms: np.ndarray) -> float:
    active = rms > max(np.mean(rms) * 0.65, 0.005)
    return float(np.mean(active)) if len(active) else 0


def analyze_audio(audio_path: str) -> AudioSignals:
    samples, sample_rate = librosa.load(audio_path, sr=16000, mono=True)
    if len(samples) == 0:
        return AudioSignals(5.0, 5.0, 0.1, 0.0, 'unknown', ['empty_audio'])

    rms = librosa.feature.rms(y=samples)[0]
    pitch = librosa.yin(samples, fmin=60, fmax=280)
    tempo, _ = librosa.beat.beat_track(y=samples, sr=sample_rate)
    voiced_ratio = _energy_voice_segments(rms)
    pitch_spread = float(np.nanstd(pitch))
    mean_rms = float(np.mean(rms))

    quality_flags: list[str] = []
    if mean_rms < 0.01:
        quality_flags.append('quiet_audio')
    if voiced_ratio < 0.35:
        quality_flags.append('limited_speech')

    speech_rate = float(tempo / 60)
    confidence = float(np.clip((voiced_ratio * 0.6) + min(mean_rms * 8, 0.25) + 0.15, 0, 0.95))

    emotion_label = 'neutral'
    emotion_intensity = 0.45
    classifier = _load_emotion_classifier()
    if classifier:
        try:
            _, score, _, text_lab = classifier.classify_file(audio_path)
            label = text_lab[0] if isinstance(text_lab, (list, tuple)) else str(text_lab)
            emotion_label = label.lower()
            score_value = score[0].item() if hasattr(score[0], 'item') else float(score[0])
            emotion_intensity = float(np.clip(score_value, 0, 1))
        except Exception:  # noqa: BLE001
            pass

    audio_stress = 3.5 + pitch_spread * 0.015 + speech_rate * 1.25
    if emotion_label in {'angry', 'frustrated', 'sad'}:
        audio_stress += emotion_intensity * 2.2
    audio_fatigue = 3.8 + max(0, 0.018 - mean_rms) * 110 + max(0, 1.4 - speech_rate) * 1.6
    if emotion_label == 'sad':
        audio_fatigue += emotion_intensity * 1.7

    return AudioSignals(
        audio_stress=float(np.clip(audio_stress, 0, 10)),
        audio_fatigue=float(np.clip(audio_fatigue, 0, 10)),
        confidence=round(confidence, 4),
        speech_rate=round(speech_rate, 4),
        emotion_label=emotion_label,
        quality_flags=quality_flags,
    )
