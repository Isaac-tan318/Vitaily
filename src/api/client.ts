import {
  AnalyticsEventPayload,
  AuthResponse,
  CheckInResult,
  CreateCheckInResponse,
  DashboardResponse,
  SubmitCheckInPayload,
  SurveyPreferences,
} from './types';
import { env } from '../config/env';

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

class ApiClient {
  private authToken: string | null = null;

  setAuthToken(token: string | null) {
    this.authToken = token;
  }

  private async request<T>(path: string, method: HttpMethod = 'GET', body?: unknown): Promise<T> {
    const response = await fetch(`${env.requireApiUrl()}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(this.authToken ? { Authorization: `Bearer ${this.authToken}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const message = await response.text();
      throw new Error(message || `Request failed with status ${response.status}`);
    }

    return (await response.json()) as T;
  }

  signInWithApple(identityToken: string, authorizationCode?: string | null) {
    return this.request<AuthResponse>('/v1/auth/apple', 'POST', {
      identityToken,
      authorizationCode,
    });
  }

  signInWithGoogle(idToken: string) {
    return this.request<AuthResponse>('/v1/auth/google', 'POST', { idToken });
  }

  registerWithPassword(firstName: string, email: string, password: string) {
    return this.request<AuthResponse>('/v1/auth/register', 'POST', {
      firstName,
      email,
      password,
    });
  }

  signInWithPassword(email: string, password: string) {
    return this.request<AuthResponse>('/v1/auth/login', 'POST', {
      email,
      password,
    });
  }

  refresh(refreshToken: string) {
    return this.request<AuthResponse>('/v1/auth/refresh', 'POST', { refreshToken });
  }

  updatePreferences(preferences: SurveyPreferences) {
    return this.request<DashboardResponse['user']>('/v1/preferences', 'PUT', preferences);
  }

  getDashboard() {
    return this.request<DashboardResponse>('/v1/dashboard');
  }

  createCheckIn() {
    return this.request<CreateCheckInResponse>('/v1/check-ins', 'POST');
  }

  submitCheckIn(checkInId: string, payload: SubmitCheckInPayload) {
    return this.request<{ queued: true }>(`/v1/check-ins/${checkInId}/submit`, 'POST', payload);
  }

  getCheckIn(checkInId: string) {
    return this.request<CheckInResult>(`/v1/check-ins/${checkInId}`);
  }

  trackEvent(payload: AnalyticsEventPayload) {
    return this.request<{ ok: true }>('/v1/analytics/events', 'POST', payload);
  }
}

export const apiClient = new ApiClient();
