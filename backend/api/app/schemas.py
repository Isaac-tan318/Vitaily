from datetime import datetime

from pydantic import BaseModel, Field


class AuthTokenRequest(BaseModel):
    identity_token: str | None = Field(default=None, alias='identityToken')
    authorization_code: str | None = Field(default=None, alias='authorizationCode')
    id_token: str | None = Field(default=None, alias='idToken')


class PasswordRegisterRequest(BaseModel):
    first_name: str = Field(alias='firstName', min_length=1, max_length=120)
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class PasswordLoginRequest(BaseModel):
    email: str = Field(min_length=3, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class RefreshRequest(BaseModel):
    refresh_token: str = Field(alias='refreshToken')


class PreferenceRequest(BaseModel):
    motivation: str
    priority_metrics: list[str] = Field(alias='priorityMetrics')
    desired_outcome: str = Field(alias='desiredOutcome')


class CreateCheckInResponse(BaseModel):
    check_in_id: str = Field(alias='checkInId')
    video_upload_url: str = Field(alias='videoUploadUrl')
    voice_upload_url: str = Field(alias='voiceUploadUrl')
    video_blob_path: str = Field(alias='videoBlobPath')
    voice_blob_path: str = Field(alias='voiceBlobPath')


class SubmitCheckInRequest(BaseModel):
    sleep_score: int = Field(alias='sleepScore')
    stress_level: int = Field(alias='stressLevel')
    symptom_flags: list[str] = Field(alias='symptomFlags')
    motivation: str | None = None
    video_blob_path: str = Field(alias='videoBlobPath')
    voice_blob_path: str = Field(alias='voiceBlobPath')


class AnalyticsEventRequest(BaseModel):
    name: str
    properties: dict = Field(default_factory=dict)


class MetricReadingResponse(BaseModel):
    key: str
    label: str
    unit: str
    value: float
    confidence: float
    delta_from_baseline: float = Field(alias='deltaFromBaseline')
    trend_slope: float = Field(alias='trendSlope')
    quality_flags: list[str] = Field(alias='qualityFlags')


class AlertResponse(BaseModel):
    id: str
    title: str
    body: str
    severity: str
    created_at: datetime = Field(alias='createdAt')


class AdvisoryResponse(BaseModel):
    headline: str
    primary_advisory: str = Field(alias='primaryAdvisory')
    secondary_advisories: list[str] = Field(alias='secondaryAdvisories')
    follow_up_recommendation: str | None = Field(alias='followUpRecommendation', default=None)
    why_today: str = Field(alias='whyToday')
    safety_notice: str = Field(alias='safetyNotice')
    escalation_suggestion: str | None = Field(alias='escalationSuggestion', default=None)
    generated_at: datetime = Field(alias='generatedAt')
    model: str


class CheckInResponse(BaseModel):
    id: str
    status: str
    created_at: datetime = Field(alias='createdAt')
    processing_stage: str | None = Field(alias='processingStage', default=None)
    summary: str | None = None
    metrics: list[MetricReadingResponse]
    advisory: AdvisoryResponse | None = None
    alerts: list[AlertResponse]


class TrendPointResponse(BaseModel):
    date: str
    heart_rate: float = Field(alias='heartRate')
    breathing_rate: float = Field(alias='breathingRate')
    fatigue: float
    stress: float
    confidence: float


class DashboardResponse(BaseModel):
    user: dict
    latest_check_in: CheckInResponse | None = Field(alias='latestCheckIn', default=None)
    latest_advisory: AdvisoryResponse | None = Field(alias='latestAdvisory', default=None)
    alerts: list[AlertResponse]
    trends: list[TrendPointResponse]
    stats: dict


class AuthResponse(BaseModel):
    access_token: str = Field(alias='accessToken')
    refresh_token: str = Field(alias='refreshToken')
    provider: str
    user: dict
