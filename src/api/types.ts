export type MetricKey = 'heartRate' | 'breathingRate' | 'fatigue' | 'stress';

export type AuthProvider = 'apple' | 'google' | 'password';

export type MetricReading = {
  key: MetricKey;
  label: string;
  unit: string;
  value: number;
  confidence: number;
  deltaFromBaseline: number;
  trendSlope: number;
  qualityFlags: string[];
};

export type TrendPoint = {
  date: string;
  heartRate: number;
  breathingRate: number;
  fatigue: number;
  stress: number;
  confidence: number;
};

export type Advisory = {
  headline: string;
  primaryAdvisory: string;
  secondaryAdvisories: string[];
  followUpRecommendation?: string | null;
  whyToday: string;
  safetyNotice: string;
  escalationSuggestion?: string | null;
  generatedAt: string;
  model: string;
};

export type Alert = {
  id: string;
  title: string;
  body: string;
  severity: 'info' | 'warning';
  createdAt: string;
};

export type CheckInResult = {
  id: string;
  status: 'created' | 'uploading' | 'queued' | 'processing' | 'completed' | 'failed';
  createdAt: string;
  processingStage?: string | null;
  summary?: string | null;
  metrics: MetricReading[];
  advisory?: Advisory | null;
  alerts: Alert[];
};

export type DashboardResponse = {
  user: {
    id: string;
    firstName: string;
    streakDays: number;
    completionRate: number;
    onboardingComplete: boolean;
  };
  latestCheckIn?: CheckInResult | null;
  latestAdvisory?: Advisory | null;
  alerts: Alert[];
  trends: TrendPoint[];
  stats: {
    averageConfidence: number;
    lowConfidenceRate: number;
    weeklyCheckIns: number;
    baselineStress: number;
  };
};

export type AuthResponse = {
  accessToken: string;
  refreshToken: string;
  provider: AuthProvider;
  user: DashboardResponse['user'];
};

export type SurveyPreferences = {
  motivation: string;
  priorityMetrics: string[];
  desiredOutcome: string;
};

export type CreateCheckInResponse = {
  checkInId: string;
  videoUploadUrl: string;
  voiceUploadUrl: string;
  videoBlobPath: string;
  voiceBlobPath: string;
};

export type SubmitCheckInPayload = {
  sleepScore: number;
  stressLevel: number;
  symptomFlags: string[];
  motivation?: string;
  videoBlobPath: string;
  voiceBlobPath: string;
};

export type AnalyticsEventPayload = {
  name: string;
  properties?: Record<string, string | number | boolean | null>;
};

export type CheckInDraft = {
  videoUri?: string;
  videoDurationMs?: number;
  voiceUri?: string;
  voiceDurationMs?: number;
  sleepScore: number;
  stressLevel: number;
  symptomFlags: string[];
};
