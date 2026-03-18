from __future__ import annotations

from dataclasses import dataclass

import cv2
import mediapipe as mp
import numpy as np
from scipy.signal import butter, filtfilt


@dataclass
class VideoSignals:
    heart_rate: float
    breathing_rate: float
    visual_fatigue: float
    visual_stress: float
    heart_confidence: float
    breathing_confidence: float
    visual_confidence: float
    quality_flags: list[str]


FACE_EYE_LEFT = [33, 160, 158, 133, 153, 144]
FACE_EYE_RIGHT = [362, 385, 387, 263, 373, 380]
FACE_MOUTH = [78, 13, 308, 14]


def _bandpass(signal: np.ndarray, fps: float, low: float, high: float) -> np.ndarray:
    if len(signal) < 24:
        return signal
    nyquist = 0.5 * fps
    b, a = butter(2, [low / nyquist, high / nyquist], btype='band')
    return filtfilt(b, a, signal)


def _ear(points: np.ndarray) -> float:
    return float(
        (np.linalg.norm(points[1] - points[5]) + np.linalg.norm(points[2] - points[4]))
        / max(2.0 * np.linalg.norm(points[0] - points[3]), 1e-6)
    )


def _mar(points: np.ndarray) -> float:
    return float(np.linalg.norm(points[1] - points[3]) / max(np.linalg.norm(points[0] - points[2]), 1e-6))


def _chrom_ppg(rgb_values: np.ndarray, fps: float) -> tuple[float, float]:
    if len(rgb_values) < max(int(fps * 8), 32):
        return 72.0, 0.2

    normalized = rgb_values / np.maximum(rgb_values.mean(axis=0, keepdims=True), 1e-6)
    x_signal = 3 * normalized[:, 0] - 2 * normalized[:, 1]
    y_signal = 1.5 * normalized[:, 0] + normalized[:, 1] - 1.5 * normalized[:, 2]
    alpha = np.std(x_signal) / max(np.std(y_signal), 1e-6)
    signal = _bandpass(x_signal - alpha * y_signal, fps, 0.7, 4.0)
    freqs = np.fft.rfftfreq(len(signal), d=1 / fps)
    spectrum = np.abs(np.fft.rfft(signal))
    mask = (freqs >= 0.7) & (freqs <= 3.5)
    if not mask.any():
        return 72.0, 0.2
    freq = freqs[mask][int(np.argmax(spectrum[mask]))]
    confidence = float(np.max(spectrum[mask]) / max(np.mean(spectrum[mask]), 1e-6))
    return float(freq * 60), float(min(0.98, confidence / 6))


def analyze_video(video_path: str) -> VideoSignals:
    capture = cv2.VideoCapture(video_path)
    fps = capture.get(cv2.CAP_PROP_FPS) or 30.0
    face_mesh = mp.solutions.face_mesh.FaceMesh(
        max_num_faces=1,
        refine_landmarks=True,
        min_detection_confidence=0.5,
        min_tracking_confidence=0.5,
    )
    pose = mp.solutions.pose.Pose(min_detection_confidence=0.5, min_tracking_confidence=0.5)

    rgb_trace: list[list[float]] = []
    chest_trace: list[float] = []
    ear_trace: list[float] = []
    mar_trace: list[float] = []
    brightness_values: list[float] = []
    face_detected = 0
    motion_values: list[float] = []
    previous_face_center = None

    while capture.isOpened():
        ok, frame = capture.read()
        if not ok:
            break

        rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        brightness_values.append(float(frame.mean()))
        face_result = face_mesh.process(rgb)
        pose_result = pose.process(rgb)

        if face_result.multi_face_landmarks:
            face_detected += 1
            landmarks = face_result.multi_face_landmarks[0].landmark
            frame_h, frame_w = frame.shape[:2]
            coords = np.array([(point.x * frame_w, point.y * frame_h) for point in landmarks])
            x1, y1 = coords.min(axis=0).astype(int)
            x2, y2 = coords.max(axis=0).astype(int)
            forehead_y2 = int(y1 + (y2 - y1) * 0.35)
            center_x = int((x1 + x2) / 2)
            roi = frame[max(y1, 0):max(forehead_y2, 1), max(center_x - 40, 0):min(center_x + 40, frame_w)]
            if roi.size:
                rgb_trace.append(cv2.mean(roi)[:3][::-1])

            left_eye = coords[FACE_EYE_LEFT]
            right_eye = coords[FACE_EYE_RIGHT]
            mouth = coords[FACE_MOUTH]
            ear_trace.append((_ear(left_eye) + _ear(right_eye)) / 2)
            mar_trace.append(_mar(mouth))

            face_center = coords.mean(axis=0)
            if previous_face_center is not None:
                motion_values.append(float(np.linalg.norm(face_center - previous_face_center)))
            previous_face_center = face_center

        if pose_result.pose_landmarks:
            pose_landmarks = pose_result.pose_landmarks.landmark
            shoulders = [pose_landmarks[11], pose_landmarks[12]]
            chest_trace.append(float(np.mean([point.y for point in shoulders])))

    capture.release()
    face_mesh.close()
    pose.close()

    heart_rate, heart_confidence = _chrom_ppg(np.array(rgb_trace, dtype=np.float32), fps)

    if len(chest_trace) >= max(int(fps * 8), 32):
        respiration_signal = _bandpass(np.array(chest_trace, dtype=np.float32), fps, 0.1, 0.6)
        freqs = np.fft.rfftfreq(len(respiration_signal), d=1 / fps)
        spectrum = np.abs(np.fft.rfft(respiration_signal))
        mask = (freqs >= 0.1) & (freqs <= 0.6)
        respiration_rate = float(freqs[mask][int(np.argmax(spectrum[mask]))] * 60) if mask.any() else 15.0
        breathing_confidence = float(min(0.96, np.max(spectrum[mask]) / max(np.mean(spectrum[mask]), 1e-6) / 4)) if mask.any() else 0.25
    else:
        respiration_rate = 15.0
        breathing_confidence = 0.25

    ear_array = np.array(ear_trace or [0.26], dtype=np.float32)
    mar_array = np.array(mar_trace or [0.38], dtype=np.float32)
    blink_events = np.sum((ear_array[:-1] >= 0.22) & (ear_array[1:] < 0.22)) if len(ear_array) > 1 else 0
    yawn_events = np.sum(mar_array > 0.62)
    visual_fatigue = float(np.clip(3.2 + blink_events * 0.18 + yawn_events * 0.05 + max(0, 0.24 - ear_array.mean()) * 18, 0, 10))

    motion_score = float(np.mean(motion_values)) if motion_values else 0
    visual_stress = float(np.clip(2.4 + motion_score * 0.18 + np.std(ear_array) * 12, 0, 10))

    quality_flags: list[str] = []
    face_ratio = face_detected / max(len(brightness_values), 1)
    if face_ratio < 0.65:
        quality_flags.append('low_face_tracking')
    if brightness_values and np.mean(brightness_values) < 55:
        quality_flags.append('low_light')
    if motion_score > 18:
        quality_flags.append('high_motion')

    visual_confidence = float(np.clip((face_ratio * 0.6) + (1 - min(motion_score / 25, 1)) * 0.25 + (0.15 if np.mean(brightness_values or [70]) > 60 else 0.05), 0, 0.98))

    return VideoSignals(
        heart_rate=round(heart_rate, 2),
        breathing_rate=round(respiration_rate, 2),
        visual_fatigue=round(visual_fatigue, 2),
        visual_stress=round(visual_stress, 2),
        heart_confidence=round(min(heart_confidence, visual_confidence), 4),
        breathing_confidence=round(min(breathing_confidence, visual_confidence), 4),
        visual_confidence=round(visual_confidence, 4),
        quality_flags=quality_flags,
    )
