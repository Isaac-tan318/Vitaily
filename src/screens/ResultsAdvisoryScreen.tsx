import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import type { CheckInStackParamList, RootTabParamList } from '../navigation/types';
import { palette } from '../theme/palette';

type ResultsScreenProps = NativeStackScreenProps<CheckInStackParamList, 'Results'>;

function buildAdvisory(sleepScore: number, stressLevel: number) {
  const stressMessage =
    stressLevel >= 7
      ? 'Slightly elevated stress today.'
      : stressLevel >= 5
        ? 'Stress appears modestly above your recent baseline.'
        : 'Stress is tracking close to your usual baseline.';

  const recoveryMessage =
    sleepScore <= 4
      ? 'A gentler evening routine and an earlier wind-down may support recovery tonight.'
      : sleepScore <= 6
        ? 'A short hydration and breathing break could help steady your energy this afternoon.'
        : "Your sleep score looks supportive, so focus on keeping today's routine consistent.";

  return `${stressMessage} Consider a 5-minute hydration and breathing break. ${recoveryMessage}`;
}

function formatDelta(delta: number, unit: string) {
  const prefix = delta > 0 ? '+' : '';
  return `${prefix}${delta} ${unit}`;
}

export default function ResultsAdvisoryScreen({ navigation, route }: ResultsScreenProps) {
  const { sleepScore, stressLevel } = route.params;
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const timeout = setTimeout(() => setIsProcessing(false), 1800);
    return () => clearTimeout(timeout);
  }, []);

  const baseline = {
    heartRate: 72,
    breathingRate: 15,
    stress: 4,
  };

  const today = {
    heartRate: baseline.heartRate + (stressLevel >= 7 ? 6 : stressLevel >= 5 ? 3 : 1),
    breathingRate: baseline.breathingRate + (stressLevel >= 7 ? 3 : stressLevel >= 5 ? 2 : 1),
    stress: stressLevel,
  };

  const summaryCards = [
    {
      label: 'Heart Rate',
      value: `${today.heartRate} bpm`,
      delta: formatDelta(today.heartRate - baseline.heartRate, 'bpm'),
      color: palette.heartRate,
    },
    {
      label: 'Breathing Rate',
      value: `${today.breathingRate} br/min`,
      delta: formatDelta(today.breathingRate - baseline.breathingRate, 'br/min'),
      color: palette.breathingRate,
    },
    {
      label: 'Stress',
      value: `${today.stress}/10`,
      delta: formatDelta(today.stress - baseline.stress, 'pts'),
      color: palette.stress,
    },
  ];

  const handleDone = () => {
    navigation.popToTop();
    navigation.getParent<BottomTabNavigationProp<RootTabParamList>>()?.navigate('Home');
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {isProcessing ? (
        <View style={styles.processingCard}>
          <ActivityIndicator color={palette.primary} size="large" />
          <Text style={styles.processingTitle}>Processing today&apos;s wellness signals</Text>
          <Text style={styles.processingBody}>
            Comparing your mock capture and self-report to your 7-day baseline.
          </Text>
        </View>
      ) : (
        <>
          <View style={styles.headerCard}>
            <View style={styles.headerBadge}>
              <Ionicons name="analytics-outline" size={18} color={palette.primary} />
              <Text style={styles.headerBadgeText}>Results ready</Text>
            </View>

            <Text style={styles.title}>Today compared with your 7-day baseline</Text>
            <Text style={styles.body}>
              These mock readings summarize how today&apos;s session compares to your recent average
              and are designed for wellness reflection, not diagnosis.
            </Text>
          </View>

          <View style={styles.summaryGrid}>
            {summaryCards.map((item) => (
              <View key={item.label} style={styles.summaryCard}>
                <View style={[styles.summaryDot, { backgroundColor: item.color }]} />
                <Text style={styles.summaryLabel}>{item.label}</Text>
                <Text style={styles.summaryValue}>{item.value}</Text>
                <Text style={styles.summaryDelta}>{item.delta} vs baseline</Text>
              </View>
            ))}
          </View>

          <View style={styles.contextCard}>
            <Text style={styles.contextTitle}>Check-in context</Text>
            <View style={styles.contextRow}>
              <View style={styles.contextPill}>
                <Text style={styles.contextPillLabel}>Sleep</Text>
                <Text style={styles.contextPillValue}>{sleepScore}/10</Text>
              </View>
              <View style={styles.contextPill}>
                <Text style={styles.contextPillLabel}>Stress</Text>
                <Text style={styles.contextPillValue}>{stressLevel}/10</Text>
              </View>
            </View>
          </View>

          <View style={styles.advisoryCard}>
            <Text style={styles.advisoryLabel}>AI-Generated Personalized Advisory</Text>
            <Text style={styles.advisoryText}>{buildAdvisory(sleepScore, stressLevel)}</Text>
          </View>

          <PrimaryButton title="Done" onPress={handleDone} />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: palette.background,
    flex: 1,
  },
  content: {
    gap: 18,
    padding: 20,
    paddingBottom: 36,
  },
  processingCard: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 16,
    justifyContent: 'center',
    minHeight: 300,
    padding: 24,
  },
  processingTitle: {
    color: palette.text,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
  },
  processingBody: {
    color: palette.mutedText,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  headerCard: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 14,
    padding: 20,
  },
  headerBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: palette.primarySoft,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  headerBadgeText: {
    color: palette.primaryDeep,
    fontSize: 13,
    fontWeight: '700',
  },
  title: {
    color: palette.text,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  body: {
    color: palette.mutedText,
    fontSize: 15,
    lineHeight: 22,
  },
  summaryGrid: {
    gap: 14,
  },
  summaryCard: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
    padding: 18,
  },
  summaryDot: {
    borderRadius: 999,
    height: 12,
    width: 12,
  },
  summaryLabel: {
    color: palette.mutedText,
    fontSize: 13,
    fontWeight: '700',
  },
  summaryValue: {
    color: palette.text,
    fontSize: 24,
    fontWeight: '800',
  },
  summaryDelta: {
    color: palette.primaryDeep,
    fontSize: 14,
    fontWeight: '600',
  },
  contextCard: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
    padding: 18,
  },
  contextTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
  },
  contextRow: {
    flexDirection: 'row',
    gap: 12,
  },
  contextPill: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: 18,
    flex: 1,
    gap: 8,
    padding: 14,
  },
  contextPillLabel: {
    color: palette.mutedText,
    fontSize: 13,
    fontWeight: '600',
  },
  contextPillValue: {
    color: palette.primaryDeep,
    fontSize: 22,
    fontWeight: '800',
  },
  advisoryCard: {
    backgroundColor: palette.accentSoft,
    borderRadius: 28,
    gap: 12,
    padding: 20,
  },
  advisoryLabel: {
    color: palette.primaryDeep,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  advisoryText: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 28,
  },
});
