import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { LinearGradient } from 'expo-linear-gradient';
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
import { useSession } from '../providers/SessionProvider';
import { createTheme } from '../theme/tokens';
import type { RootTabParamList } from '../navigation/types';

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

  const parallaxTranslate = scrollY.interpolate({
    inputRange: [0, 160],
    outputRange: [0, -22],
    extrapolate: 'clamp',
  });
  const reflectionTranslate = scrollY.interpolate({
    inputRange: [0, 220],
    outputRange: [-28, 20],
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
          refreshControl={<RefreshControl refreshing={false} onRefresh={refreshDashboard} tintColor={theme.colors.accent} />}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}>
          <Animated.View style={{ transform: [{ translateY: parallaxTranslate }] }}>
            <GlassPanel style={styles.heroCard}>
              <Animated.View
                pointerEvents="none"
                style={[styles.heroReflection, { transform: [{ translateY: reflectionTranslate }] }]}>
                <LinearGradient
                  colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.26)', 'rgba(255,255,255,0)']}
                  end={{ x: 1, y: 1 }}
                  start={{ x: 0, y: 0 }}
                  style={StyleSheet.absoluteFill}
                />
              </Animated.View>
              <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>Daily Vital Check-In</Text>
              <Text style={[styles.greeting, { color: theme.colors.text }]}>
                Welcome back, {dashboard?.user.firstName ?? 'there'}.
              </Text>
              <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
                {dashboard?.latestAdvisory?.headline ??
                  'Capture one minute of video, voice, and self-report data to refresh your trends and advisory.'}
              </Text>

              <View style={styles.heroStats}>
                <View style={[styles.heroStat, { backgroundColor: theme.colors.surfaceStrong }]}>
                  <Text style={[styles.heroStatValue, { color: theme.colors.text }]}>
                    {dashboard?.user.streakDays ?? 0}
                  </Text>
                  <Text style={[styles.heroStatLabel, { color: theme.colors.textSoft }]}>day streak</Text>
                </View>
                <View style={[styles.heroStat, { backgroundColor: theme.colors.surfaceStrong }]}>
                  <Text style={[styles.heroStatValue, { color: theme.colors.text }]}>
                    {Math.round((dashboard?.stats.averageConfidence ?? 0.76) * 100)}%
                  </Text>
                  <Text style={[styles.heroStatLabel, { color: theme.colors.textSoft }]}>avg confidence</Text>
                </View>
              </View>

              <GlowButton
                label="Start today's check-in"
                onPress={() => navigation.navigate('CheckIn', { screen: 'CheckInIntro' })}
              />
            </GlassPanel>
          </Animated.View>

          {dashboard?.alerts?.length ? (
            <GlassPanel>
              <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Trend alert</Text>
              <Text style={[styles.alertTitle, { color: theme.colors.text }]}>
                {dashboard.alerts[0].title}
              </Text>
              <Text style={[styles.alertBody, { color: theme.colors.textMuted }]}>
                {dashboard.alerts[0].body}
              </Text>
            </GlassPanel>
          ) : null}

          <TrendChart data={dashboard?.trends ?? []} />

          {latestMetrics.length ? (
            <View style={styles.metricGrid}>
              {latestMetrics.map((metric) => (
                <MetricCard key={metric.key} metric={metric} />
              ))}
            </View>
          ) : null}

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Latest advisory</Text>
            <Text style={[styles.advisoryHeadline, { color: theme.colors.text }]}>
              {dashboard?.latestAdvisory?.headline ?? 'No advisory yet'}
            </Text>
            <Text style={[styles.advisoryBody, { color: theme.colors.textMuted }]}>
              {dashboard?.latestAdvisory?.primaryAdvisory ??
                'Complete your first check-in to generate a personalized advisory from the latest structured signals.'}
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
  heroCard: {
    marginTop: 10,
    overflow: 'hidden',
  },
  heroReflection: {
    height: 140,
    left: -40,
    position: 'absolute',
    top: -84,
    width: '145%',
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  greeting: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1.2,
    lineHeight: 40,
    marginTop: 18,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    marginBottom: 20,
    marginTop: 14,
  },
  heroStats: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 18,
  },
  heroStat: {
    borderRadius: 20,
    flex: 1,
    padding: 16,
  },
  heroStatValue: {
    fontSize: 24,
    fontWeight: '800',
  },
  heroStatLabel: {
    fontSize: 12,
    marginTop: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 10,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 22,
  },
  alertBody: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
  },
  metricGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between',
  },
  advisoryHeadline: {
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
  },
  advisoryBody: {
    fontSize: 15,
    lineHeight: 23,
    marginTop: 10,
  },
});
