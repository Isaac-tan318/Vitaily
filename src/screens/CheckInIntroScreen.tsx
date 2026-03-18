import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import GradientBackdrop from '../components/layout/GradientBackdrop';
import StepTimeline from '../components/checkin/StepTimeline';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import type { CheckInStackParamList } from '../navigation/types';
import { createTheme } from '../theme/tokens';

type Props = NativeStackScreenProps<CheckInStackParamList, 'CheckInIntro'>;

export default function CheckInIntroScreen({ navigation }: Props) {
  const theme = createTheme(useColorScheme());

  return (
    <GradientBackdrop>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <GlassPanel style={styles.heroCard}>
            <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>1-minute flow</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Capture today’s wellness signals.</Text>
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              You’ll record a short selfie video, a short voice sample, and answer a few quick
              questions. Vitaily then computes the signal metrics, updates your trends, and
              generates a daily advisory.
            </Text>

            <StepTimeline
              steps={[
                '30-second selfie video with guided framing and calm breathing cues',
                '10-second voice sample with live audio-level feedback',
                'Sleep, stress, and symptoms to ground today’s advisory',
              ]}
            />

            <View style={styles.metaRow}>
              <View style={[styles.metaPill, { backgroundColor: theme.colors.surfaceStrong }]}>
                <Text style={[styles.metaLabel, { color: theme.colors.textMuted }]}>Retention</Text>
                <Text style={[styles.metaValue, { color: theme.colors.text }]}>Process then purge</Text>
              </View>
              <View style={[styles.metaPill, { backgroundColor: theme.colors.surfaceStrong }]}>
                <Text style={[styles.metaLabel, { color: theme.colors.textMuted }]}>Outputs</Text>
                <Text style={[styles.metaValue, { color: theme.colors.text }]}>HR · RR · Fatigue · Stress</Text>
              </View>
            </View>
          </GlassPanel>

          <GlowButton label="Begin check-in" onPress={() => navigation.navigate('VideoCapture')} />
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
    gap: 18,
    padding: 20,
    paddingBottom: 40,
  },
  heroCard: {
    marginTop: 72,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1.2,
    lineHeight: 38,
    marginTop: 16,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 22,
    marginTop: 14,
  },
  metaRow: {
    gap: 10,
    marginTop: 24,
  },
  metaPill: {
    borderRadius: 22,
    padding: 14,
  },
  metaLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 6,
  },
});
