from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

import httpx

from app.core.config import settings

SAFE_FALLBACK = {
    'headline': 'Stay steady with a lighter reset today.',
    'primaryAdvisory': 'Your recent signals suggest a gentle reset would help: hydrate, take a short walk, and keep tonight’s wind-down simple.',
    'secondaryAdvisories': [
        'If your environment was noisy or dim, retake tomorrow’s check-in in softer, steadier light.',
        'Keep activity light if fatigue continues to trend upward for several days.',
    ],
    'followUpRecommendation': 'If the same pattern continues for several days, repeat the check-in at the same time tomorrow to compare the trend more cleanly.',
    'whyToday': 'This advice is based on structured metric changes versus your recent baseline, combined with self-reported context and confidence.',
    'safetyNotice': 'Vitaily offers wellness guidance only and does not diagnose conditions or replace clinical care.',
    'escalationSuggestion': 'If you feel unwell or your symptoms are worsening, consult a qualified clinician.',
}

JSON_SCHEMA = {
    'name': 'vitaily_advisory',
    'strict': True,
    'schema': {
        'type': 'object',
        'properties': {
            'headline': {'type': 'string'},
            'primaryAdvisory': {'type': 'string'},
            'secondaryAdvisories': {'type': 'array', 'items': {'type': 'string'}},
            'followUpRecommendation': {'type': ['string', 'null']},
            'whyToday': {'type': 'string'},
            'safetyNotice': {'type': 'string'},
            'escalationSuggestion': {'type': ['string', 'null']},
        },
        'required': [
            'headline',
            'primaryAdvisory',
            'secondaryAdvisories',
            'followUpRecommendation',
            'whyToday',
            'safetyNotice',
            'escalationSuggestion',
        ],
        'additionalProperties': False,
    },
}


def moderate_advisory(payload: dict[str, Any]) -> dict[str, Any]:
    banned_terms = ['diagnosis', 'diagnose', 'prescription', 'medication', 'treatment', 'panic']
    combined = ' '.join(
        [
            str(payload.get('headline', '')),
            str(payload.get('primaryAdvisory', '')),
            ' '.join(payload.get('secondaryAdvisories', [])),
            str(payload.get('followUpRecommendation') or ''),
        ]
    ).lower()
    if any(term in combined for term in banned_terms):
        return SAFE_FALLBACK.copy()
    return payload


async def generate_advisory(structured_payload: dict[str, Any]) -> dict[str, Any]:
    if not settings.openrouter_api_key:
        fallback = SAFE_FALLBACK.copy()
        fallback['generatedAt'] = datetime.now(timezone.utc).isoformat()
        fallback['model'] = 'fallback'
        return fallback

    models = [settings.openrouter_model, settings.openrouter_fallback_model]
    system_message = (
        'You are generating wellness-only daily advisories for a non-diagnostic app. '
        'Never diagnose, prescribe, or claim certainty beyond the provided structured metrics.'
    )

    for model in models:
        try:
            async with httpx.AsyncClient(timeout=40) as client:
                response = await client.post(
                    'https://openrouter.ai/api/v1/chat/completions',
                    headers={
                        'Authorization': f'Bearer {settings.openrouter_api_key}',
                        'Content-Type': 'application/json',
                    },
                    json={
                        'model': model,
                        'messages': [
                            {'role': 'system', 'content': system_message},
                            {'role': 'user', 'content': structured_payload},
                        ],
                        'response_format': {'type': 'json_schema', 'json_schema': JSON_SCHEMA},
                    },
                )
                response.raise_for_status()
                payload = response.json()['choices'][0]['message']['content']
                if isinstance(payload, str):
                    import json

                    parsed = json.loads(payload)
                else:
                    parsed = payload
                moderated = moderate_advisory(parsed)
                moderated['generatedAt'] = datetime.now(timezone.utc).isoformat()
                moderated['model'] = model
                return moderated
        except Exception:  # noqa: BLE001
            continue

    fallback = SAFE_FALLBACK.copy()
    fallback['generatedAt'] = datetime.now(timezone.utc).isoformat()
    fallback['model'] = 'fallback'
    return fallback
