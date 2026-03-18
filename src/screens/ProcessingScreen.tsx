import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiClient } from '../api/client';
import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import type { CheckInStackParamList } from '../navigation/types';
import { createTheme } from '../theme/tokens';

type Props = NativeStackScreenProps<CheckInStackParamList, 'Processing'>;

export default function ProcessingScreen({ navigation, route }: Props) {
  const theme = createTheme(useColorScheme());
  const [stage, setStage] = useState('Uploading to the wellness pipeline');

  useEffect(() => {
    let mounted = true;
    const poll = setInterval(async () => {
      try {
        const result = await apiClient.getCheckIn(route.params.checkInId);
        if (!mounted) {
          return;
        }

        setStage(result.processingStage ?? 'Processing multimodal signals');
        if (result.status === 'completed') {
          clearInterval(poll);
          navigation.replace('Results', { checkInId: route.params.checkInId });
        }
      } catch {
        if (mounted) {
          setStage('Retrying status sync');
        }
      }
    }, 2000);

    return () => {
      mounted = false;
      clearInterval(poll);
    };
  }, [navigation, route.params.checkInId]);

  return (
    <GradientBackdrop withParticles={false}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <GlassPanel style={styles.card}>
            <ActivityIndicator color={theme.colors.accent} size="large" />
            <Text style={[styles.title, { color: theme.colors.text }]}>Processing today’s check-in</Text>
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              {stage}. We’re extracting video and audio features, updating your 7-day statistics, and
              generating a structured advisory.
            </Text>
          </GlassPanel>
        </View>
      </SafeAreaView>
    </GradientBackdrop>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    alignItems: 'center',
    gap: 14,
    paddingVertical: 34,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -1,
    textAlign: 'center',
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    textAlign: 'center',
  },
});
