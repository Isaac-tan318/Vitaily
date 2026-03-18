import * as AppleAuthentication from 'expo-apple-authentication';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import type { AuthStackParamList } from '../navigation/types';
import { useSession } from '../providers/SessionProvider';
import { createTheme } from '../theme/tokens';

const heroWords = ['Restore', 'Reflect', 'Recover'];

type Props = NativeStackScreenProps<AuthStackParamList, 'Onboarding'>;

export default function OnboardingScreen({ navigation }: Props) {
  const theme = createTheme(useColorScheme());
  const { googlePromptAsync, isAuthenticating, signInWithApple, signInWithDemo } = useSession();
  const [heroIndex, setHeroIndex] = useState(0);
  const fade = useRef(new Animated.Value(1)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const interval = setInterval(() => {
      Animated.sequence([
        Animated.timing(fade, {
          duration: 240,
          toValue: 0,
          useNativeDriver: true,
        }),
        Animated.timing(fade, {
          duration: 280,
          toValue: 1,
          useNativeDriver: true,
        }),
      ]).start();

      setHeroIndex((current) => (current + 1) % heroWords.length);
    }, 2200);

    return () => clearInterval(interval);
  }, [fade]);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(float, {
          duration: 3200,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(float, {
          duration: 3200,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [float]);

  const heroTranslate = fade.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });
  const cardFloatUp = float.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -8],
  });
  const cardFloatDown = float.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 10],
  });

  return (
    <GradientBackdrop>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.heroWrap}>
            <Text style={[styles.brand, { color: theme.colors.textSoft }]}>Vitaily</Text>
            <Animated.Text
              style={[
                styles.heroWord,
                {
                  color: theme.colors.text,
                  opacity: fade,
                  transform: [{ translateY: heroTranslate }],
                },
              ]}>
              {heroWords[heroIndex]}
            </Animated.Text>
            <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
              One minute a day to capture wellness signals, spot trends, and receive supportive AI
              guidance with privacy-first controls.
            </Text>
          </View>

          <GlassPanel style={styles.heroCard}>
            <View style={styles.metricPreview}>
              <Animated.View
                style={[
                  styles.statCard,
                  { backgroundColor: theme.colors.surfaceStrong, transform: [{ translateY: cardFloatUp }] },
                ]}>
                <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>Today</Text>
                <Text style={[styles.statValue, { color: theme.colors.text }]}>81%</Text>
                <Text style={[styles.statMeta, { color: theme.colors.textSoft }]}>signal confidence</Text>
              </Animated.View>
              <Animated.View
                style={[
                  styles.statCard,
                  { backgroundColor: theme.colors.surfaceStrong, transform: [{ translateY: cardFloatDown }] },
                ]}>
                <Text style={[styles.statLabel, { color: theme.colors.textMuted }]}>7-day</Text>
                <Text style={[styles.statValue, { color: theme.colors.text }]}>Stable</Text>
                <Text style={[styles.statMeta, { color: theme.colors.textSoft }]}>stress trend</Text>
              </Animated.View>
            </View>

            <Text style={[styles.cardTitle, { color: theme.colors.text }]}>Wellness, captured beautifully.</Text>
            <Text style={[styles.cardBody, { color: theme.colors.textMuted }]}>
              Guided selfie video, short voice sample, trend analytics, and premium daily check-ins
              built for phones and demo-ready for judges.
            </Text>

            {Platform.OS === 'ios' ? (
              <AppleAuthentication.AppleAuthenticationButton
                buttonStyle={
                  theme.isDark
                    ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                    : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                }
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.CONTINUE}
                cornerRadius={28}
                onPress={signInWithApple}
                style={styles.appleButton}
              />
            ) : (
              <GlowButton
                label="Continue with Google"
                loading={isAuthenticating}
                onPress={googlePromptAsync}
                style={styles.button}
              />
            )}

            {Platform.OS === 'ios' ? (
              <GlowButton
                label="Continue with Google"
                loading={isAuthenticating}
                onPress={googlePromptAsync}
                style={styles.button}
                variant="secondary"
              />
            ) : (
              <GlowButton
                label="Use Demo Account"
                loading={isAuthenticating}
                onPress={signInWithDemo}
                style={styles.button}
                variant="secondary"
              />
            )}

            <Pressable
              onPress={() =>
                Alert.alert(
                  'Recover account',
                  'Use the same Apple or Google account you used previously to recover your synced check-in history.',
                )
              }>
              <Text style={[styles.recover, { color: theme.colors.textMuted }]}>Recover account</Text>
            </Pressable>

            <Pressable onPress={() => navigation.navigate('Consent')}>
              <Text style={[styles.privacyLink, { color: theme.colors.textSoft }]}>Privacy & safety</Text>
            </Pressable>
          </GlassPanel>
        </ScrollView>
      </SafeAreaView>
    </GradientBackdrop>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'space-between',
    padding: 20,
    paddingBottom: 28,
  },
  heroWrap: {
    paddingTop: 40,
  },
  brand: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 3,
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  heroWord: {
    fontSize: 56,
    fontWeight: '800',
    letterSpacing: -2.2,
  },
  subtitle: {
    fontSize: 17,
    lineHeight: 25,
    marginTop: 18,
    maxWidth: 320,
  },
  heroCard: {
    marginTop: 24,
  },
  metricPreview: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  statCard: {
    borderRadius: 22,
    flex: 1,
    padding: 16,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '700',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 26,
    fontWeight: '800',
  },
  statMeta: {
    fontSize: 12,
    marginTop: 6,
  },
  cardTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1.1,
    lineHeight: 34,
  },
  cardBody: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 20,
    marginTop: 12,
  },
  appleButton: {
    height: 56,
    marginBottom: 12,
  },
  button: {
    marginBottom: 12,
  },
  recover: {
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
  },
  privacyLink: {
    fontSize: 13,
    marginTop: 10,
    textAlign: 'center',
  },
});
