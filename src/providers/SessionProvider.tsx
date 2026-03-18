import * as Google from 'expo-auth-session/providers/google';
import * as SecureStore from 'expo-secure-store';
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Platform } from 'react-native';

import { apiClient } from '../api/client';
import type { AuthResponse, DashboardResponse } from '../api/types';
import { env } from '../config/env';

WebBrowser.maybeCompleteAuthSession();

const STORAGE_KEY = 'vitaily.session';

type PersistedSession = Pick<AuthResponse, 'accessToken' | 'refreshToken' | 'provider' | 'user'>;

type SessionContextValue = {
  session: PersistedSession | null;
  isBootstrapping: boolean;
  isAuthenticating: boolean;
  dashboard: DashboardResponse | null;
  googlePromptAsync: () => Promise<void>;
  signInWithPassword: (payload: { email: string; password: string }) => Promise<void>;
  registerWithPassword: (payload: {
    firstName: string;
    email: string;
    password: string;
  }) => Promise<void>;
  refreshDashboard: () => Promise<void>;
  completeSurvey: (payload: {
    motivation: string;
    priorityMetrics: string[];
    desiredOutcome: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

async function persistSession(session: PersistedSession | null) {
  if (!session) {
    await SecureStore.deleteItemAsync(STORAGE_KEY);
    return;
  }

  await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(session));
}

export function SessionProvider({ children }: React.PropsWithChildren) {
  const [session, setSession] = useState<PersistedSession | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  const redirectUri =
    Platform.OS === 'web'
      ? undefined
      : makeRedirectUri({
          native: 'vitaily://oauthredirect',
          scheme: 'vitaily',
          path: 'oauthredirect',
        });

  const [, googleResponse, promptGoogleAsync] = Google.useIdTokenAuthRequest({
    iosClientId: env.googleIosClientId || undefined,
    androidClientId: env.googleAndroidClientId || undefined,
    webClientId: Platform.OS === 'web' ? env.googleWebClientId || undefined : undefined,
    redirectUri,
    scopes: ['openid', 'profile', 'email'],
  });

  useEffect(() => {
    async function bootstrap() {
      try {
        const stored = await SecureStore.getItemAsync(STORAGE_KEY);
        if (!stored) {
          return;
        }

        const parsed = JSON.parse(stored) as PersistedSession;
        setSession(parsed);
        apiClient.setAuthToken(parsed.accessToken);
        const latestDashboard = await apiClient.getDashboard();
        setDashboard(latestDashboard);
      } catch {
        await persistSession(null);
      } finally {
        setIsBootstrapping(false);
      }
    }

    bootstrap();
  }, []);

  useEffect(() => {
    async function handleGoogleResponse() {
      if (googleResponse?.type !== 'success') {
        return;
      }

      const idToken = googleResponse.authentication?.idToken;
      if (!idToken) {
        return;
      }

      setIsAuthenticating(true);
      try {
        const auth = await apiClient.signInWithGoogle(idToken);
        await applyAuth(auth);
      } finally {
        setIsAuthenticating(false);
      }
    }

    handleGoogleResponse();
  }, [googleResponse]);

  async function applyAuth(auth: AuthResponse) {
    const nextSession: PersistedSession = {
      accessToken: auth.accessToken,
      refreshToken: auth.refreshToken,
      provider: auth.provider,
      user: auth.user,
    };

    setSession(nextSession);
    apiClient.setAuthToken(auth.accessToken);
    await persistSession(nextSession);
    const latestDashboard = await apiClient.getDashboard();
    setDashboard(latestDashboard);
  }

  const signInWithPassword = useCallback(async (payload: { email: string; password: string }) => {
    setIsAuthenticating(true);
    try {
      const auth = await apiClient.signInWithPassword(payload.email, payload.password);
      await applyAuth(auth);
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const registerWithPassword = useCallback(
    async (payload: { firstName: string; email: string; password: string }) => {
      setIsAuthenticating(true);
      try {
        const auth = await apiClient.registerWithPassword(
          payload.firstName,
          payload.email,
          payload.password,
        );
        await applyAuth(auth);
      } finally {
        setIsAuthenticating(false);
      }
    },
    [],
  );

  const googlePromptAsync = useCallback(async () => {
    if (Platform.OS === 'web') {
      throw new Error('Google sign-in is only enabled in the iOS or Android app build.');
    }

    await promptGoogleAsync();
  }, [promptGoogleAsync]);

  const refreshDashboard = useCallback(async () => {
    if (!session) {
      return;
    }

    apiClient.setAuthToken(session.accessToken);
    const latestDashboard = await apiClient.getDashboard();
    setDashboard(latestDashboard);
  }, [session]);

  const completeSurvey = useCallback(
    async (payload: {
      motivation: string;
      priorityMetrics: string[];
      desiredOutcome: string;
    }) => {
      await apiClient.updatePreferences(payload);
      await refreshDashboard();
    },
    [refreshDashboard],
  );

  const signOut = useCallback(async () => {
    setDashboard(null);
    setSession(null);
    apiClient.setAuthToken(null);
    await persistSession(null);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      session,
      isBootstrapping,
      isAuthenticating,
      dashboard,
      googlePromptAsync,
      signInWithPassword,
      registerWithPassword,
      refreshDashboard,
      completeSurvey,
      signOut,
    }),
    [
      dashboard,
      googlePromptAsync,
      isAuthenticating,
      isBootstrapping,
      session,
      completeSurvey,
      refreshDashboard,
      signInWithPassword,
      registerWithPassword,
      signOut,
    ],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const context = useContext(SessionContext);

  if (!context) {
    throw new Error('useSession must be used within SessionProvider');
  }

  return context;
}
