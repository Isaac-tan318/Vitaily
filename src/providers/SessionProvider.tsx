import * as AppleAuthentication from 'expo-apple-authentication';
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
  signInWithApple: () => Promise<void>;
  signInWithDemo: () => Promise<void>;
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

  const [, googleResponse, googlePromptAsync] = Google.useIdTokenAuthRequest(
    {
      iosClientId: env.googleIosClientId || undefined,
      androidClientId: env.googleAndroidClientId || undefined,
      webClientId: env.googleWebClientId || undefined,
      redirectUri: makeRedirectUri({
        native: 'vitaily://oauthredirect',
      }),
      scopes: ['openid', 'profile', 'email'],
    },
  );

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

  const signInWithApple = useCallback(async () => {
    if (Platform.OS !== 'ios') {
      return;
    }

    setIsAuthenticating(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });

      if (!credential.identityToken) {
        throw new Error('Missing Apple identity token.');
      }

      const auth = await apiClient.signInWithApple(
        credential.identityToken,
        credential.authorizationCode,
      );
      await applyAuth(auth);
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  const signInWithDemo = useCallback(async () => {
    setIsAuthenticating(true);
    try {
      const auth = await apiClient.signInWithDemo(env.demoAccessCode);
      await applyAuth(auth);
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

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
      googlePromptAsync: async () => {
        await googlePromptAsync();
      },
      signInWithApple,
      signInWithDemo,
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
      signInWithApple,
      signInWithDemo,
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
