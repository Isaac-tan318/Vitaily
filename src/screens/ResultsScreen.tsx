import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiClient } from '../api/client';
import type { CheckInResult } from '../api/types';
import TrendChart from '../components/charts/TrendChart';
import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import MetricCard from '../components/ui/MetricCard';
import { useCheckInDraft } from '../providers/CheckInProvider';
import { useSession } from '../providers/SessionProvider';
import type { CheckInStackParamList } from '../navigation/types';
import { createTheme } from '../theme/tokens';

type Props = NativeStackScreenProps<CheckInStackParamList, 'Results'>;

export default function ResultsScreen({ navigation, route }: Props) {
  const theme = createTheme(useColorScheme());
  const { dashboard, refreshDashboard } = useSession();
  const { resetDraft } = useCheckInDraft();
  const [result, setResult] = useState<CheckInResult | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const next = await apiClient.getCheckIn(route.params.checkInId);
        setResult(next);
        await refreshDashboard();
      } catch (error) {
        Alert.alert('Unable to load results', error instanceof Error ? error.message : 'Unknown error');
      }
    }

    load();
  }, [refreshDashboard, route.params.checkInId]);

  return (
    <GradientBackdrop>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <GlassPanel>
            <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>Today’s advisory</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>
              {result?.advisory?.headline ?? 'Your structured advisory is ready.'}
            </Text>
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              {result?.advisory?.primaryAdvisory ?? 'Metrics and advisory text will appear here once processing completes.'}
            </Text>
            {result?.advisory?.secondaryAdvisories?.map((item) => (
              <Text key={item} style={[styles.secondaryAdvice, { color: theme.colors.textSoft }]}>
                {`\u2022 ${item}`}
              </Text>
            ))}
          </GlassPanel>

          <View style={styles.metricGrid}>
            {result?.metrics.map((metric) => <MetricCard key={metric.key} metric={metric} />)}
          </View>

          {dashboard?.trends?.length ? <TrendChart data={dashboard.trends} /> : null}

          {result?.alerts?.length ? (
            <GlassPanel>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Follow-up recommendation</Text>
              <Text style={[styles.alertTitle, { color: theme.colors.text }]}>
                {result.alerts[0].title}
              </Text>
              <Text style={[styles.body, { color: theme.colors.textMuted }]}>{result.alerts[0].body}</Text>
            </GlassPanel>
          ) : null}

          {result?.advisory ? (
            <GlassPanel>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Why this advice</Text>
              <Text style={[styles.body, { color: theme.colors.textMuted }]}>{result.advisory.whyToday}</Text>
              <Text style={[styles.safety, { color: theme.colors.textSoft }]}>{result.advisory.safetyNotice}</Text>
            </GlassPanel>
          ) : null}

          <GlowButton
            label="Back to dashboard"
            onPress={() => {
              resetDraft();
              navigation.popToTop();
              navigation.getParent()?.navigate('Home');
            }}
          />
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
    gap: 16,
    padding: 20,
    paddingBottom: 36,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1,
    lineHeight: 34,
    marginTop: 16,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    marginTop: 12,
  },
  secondaryAdvice: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
    marginTop: 10,
  },
  safety: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 12,
  },
});
