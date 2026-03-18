import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useMemo, useRef } from 'react';
import {
  Animated,
  RefreshControl,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { MetricReading } from '../api/types';
import TrendChart from '../components/charts/TrendChart';
import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import MetricCard from '../components/ui/MetricCard';
import type { RootTabParamList } from '../navigation/types';
import { useSession } from '../providers/SessionProvider';
import { createTheme } from '../theme/tokens';

type Props = BottomTabScreenProps<RootTabParamList, 'Home'>;

export default function HomeDashboardScreen({ navigation }: Props) {
  const { dashboard, refreshDashboard } = useSession();
  const theme = createTheme(useColorScheme());
  const scrollY = useRef(new Animated.Value(0)).current;

  useFocusEffect(
    useCallback(() => {
      refreshDashboard().catch(() => undefined);
    }, [refreshDashboard]),
  );

  const latestMetrics = useMemo<MetricReading[]>(
    () => dashboard?.latestCheckIn?.metrics?.slice(0, 4) ?? [],
    [dashboard],
  );

  const titleOffset = scrollY.interpolate({
    inputRange: [0, 120],
    outputRange: [0, -10],
    extrapolate: 'clamp',
  });

  return (
    <GradientBackdrop>
      <SafeAreaView style={styles.safeArea}>
        <Animated.ScrollView
          contentContainerStyle={styles.content}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
            useNativeDriver: true,
          })}
          refreshControl={
            <RefreshControl
              refreshing={false}
              onRefresh={refreshDashboard}
              tintColor={theme.colors.primary}
            />
          }
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}>
          <Animated.View style={{ transform: [{ translateY: titleOffset }] }}>
            <View style={styles.header}>
              <View style={[styles.kickerPill, { backgroundColor: theme.colors.surfaceStrong, borderColor: theme.colors.surfaceBorder }]}>
                <Text style={[styles.kickerLabel, { color: theme.colors.primary, fontFamily: theme.fonts.body }]}>
                  Daily rhythm
                </Text>
              </View>
              <Text style={[styles.greeting, { color: theme.colors.text, fontFamily: theme.fonts.heading }]}>
                Hello, {dashboard?.user.firstName ?? 'friend'}.
              </Text>
              <Text style={[styles.subtitle, { color: theme.colors.textMuted, fontFamily: theme.fonts.body }]}>
                A softer read of how your body has been moving through the week.
              </Text>
            </View>
          </Animated.View>

          <GlassPanel style={styles.heroCard}>
            <Text style={[styles.heroEyebrow, { color: theme.colors.accent, fontFamily: theme.fonts.body }]}>
              Today’s pulse
            </Text>
            <Text style={[styles.heroHeadline, { color: theme.colors.text, fontFamily: theme.fonts.heading }]}>
              {dashboard?.latestAdvisory?.headline ?? 'Your next check-in is waiting.'}
            </Text>
            <Text style={[styles.heroBody, { color: theme.colors.textMuted, fontFamily: theme.fonts.body }]}>
              {dashboard?.latestAdvisory?.primaryAdvisory ??
                'Record a minute of video, voice, and self-report to refresh today’s wellness view.'}
            </Text>

            <View style={styles.statRow}>
              <View style={[styles.statChip, theme.shapes.cardB, { backgroundColor: theme.colors.accentSoft }]}>
                <Text style={[styles.statValue, { color: theme.colors.text, fontFamily: theme.fonts.heading }]}>
                  {dashboard?.user.streakDays ?? 0}
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSoft, fontFamily: theme.fonts.body }]}>
                  day streak
                </Text>
              </View>
              <View style={[styles.statChip, theme.shapes.cardC, { backgroundColor: theme.colors.surface }]}>
                <Text style={[styles.statValue, { color: theme.colors.text, fontFamily: theme.fonts.heading }]}>
                  {Math.round((dashboard?.stats.averageConfidence ?? 0.76) * 100)}%
                </Text>
                <Text style={[styles.statLabel, { color: theme.colors.textSoft, fontFamily: theme.fonts.body }]}>
                  average confidence
                </Text>
              </View>
            </View>

            <GlowButton
              label="Start today’s check-in"
              onPress={() => navigation.navigate('CheckIn', { screen: 'CheckInIntro' })}
            />
          </GlassPanel>

          {dashboard?.alerts?.length ? (
            <GlassPanel style={styles.alertCard}>
              <Text style={[styles.sectionEyebrow, { color: theme.colors.accent, fontFamily: theme.fonts.body }]}>
                Watch gently
              </Text>
              <Text style={[styles.sectionTitle, { color: theme.colors.text, fontFamily: theme.fonts.heading }]}>
                {dashboard.alerts[0].title}
              </Text>
              <Text style={[styles.sectionBody, { color: theme.colors.textMuted, fontFamily: theme.fonts.body }]}>
                {dashboard.alerts[0].body}
              </Text>
            </GlassPanel>
          ) : null}

          <GlassPanel style={styles.chartCard}>
            <Text style={[styles.sectionEyebrow, { color: theme.colors.primary, fontFamily: theme.fonts.body }]}>
              Weekly terrain
            </Text>
            <Text style={[styles.sectionTitle, { color: theme.colors.text, fontFamily: theme.fonts.heading }]}>
              Trend lines over the last 7 days
            </Text>
            <TrendChart data={dashboard?.trends ?? []} />
          </GlassPanel>

          {latestMetrics.length ? (
            <View style={styles.metricGrid}>
              {latestMetrics.map((metric) => (
                <MetricCard key={metric.key} metric={metric} />
              ))}
            </View>
          ) : null}

          <GlassPanel style={styles.advisoryCard}>
            <Text style={[styles.sectionEyebrow, { color: theme.colors.primary, fontFamily: theme.fonts.body }]}>
              Why today
            </Text>
            <Text style={[styles.sectionTitle, { color: theme.colors.text, fontFamily: theme.fonts.heading }]}>
              {dashboard?.latestAdvisory?.headline ?? 'No advisory yet'}
            </Text>
            <Text style={[styles.sectionBody, { color: theme.colors.textMuted, fontFamily: theme.fonts.body }]}>
              {dashboard?.latestAdvisory?.whyToday ??
                'Once you complete a check-in, this section will explain the patterns behind the guidance.'}
            </Text>
          </GlassPanel>
        </Animated.ScrollView>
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
    paddingBottom: 120,
  },
  header: {
    marginTop: 8,
  },
  kickerPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  kickerLabel: {
    fontSize: 13,
    fontWeight: '800',
  },
  greeting: {
    fontSize: 38,
    fontWeight: '700',
    letterSpacing: -1.4,
    lineHeight: 42,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 24,
    marginTop: 12,
    maxWidth: 320,
  },
  heroCard: {
    marginTop: 6,
  },
  heroEyebrow: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
  },
  heroHeadline: {
    fontSize: 31,
    fontWeight: '700',
    letterSpacing: -1.1,
    lineHeight: 36,
  },
  heroBody: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 18,
    marginTop: 14,
  },
  statRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  statChip: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  statLabel: {
    fontSize: 12,
    lineHeight: 18,
    marginTop: 4,
  },
  alertCard: {
    paddingTop: 2,
  },
  chartCard: {
    gap: 12,
  },
  advisoryCard: {
    paddingTop: 2,
  },
  sectionEyebrow: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.9,
    lineHeight: 31,
  },
  sectionBody: {
    fontSize: 15,
    lineHeight: 24,
    marginTop: 12,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
});
