import { Ionicons } from '@expo/vector-icons';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import TrendChart, { type TrendDataPoint } from '../components/TrendChart';
import type { RootTabParamList } from '../navigation/types';
import { palette } from '../theme/palette';

const trendData: TrendDataPoint[] = [
  { label: 'Mon', heartRate: 71, breathingRate: 15, stress: 4 },
  { label: 'Tue', heartRate: 73, breathingRate: 16, stress: 5 },
  { label: 'Wed', heartRate: 70, breathingRate: 14, stress: 4 },
  { label: 'Thu', heartRate: 74, breathingRate: 16, stress: 6 },
  { label: 'Fri', heartRate: 72, breathingRate: 15, stress: 5 },
  { label: 'Sat', heartRate: 69, breathingRate: 14, stress: 3 },
  { label: 'Sun', heartRate: 75, breathingRate: 17, stress: 6 },
];

export default function HomeDashboardScreen({
  navigation,
}: BottomTabScreenProps<RootTabParamList, 'Home'>) {
  const handleStartCheckIn = () => {
    navigation.navigate('CheckIn', {
      screen: 'Disclaimer',
    });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.heroCard}>
        <View style={styles.heroBadge}>
          <Ionicons name="leaf-outline" size={18} color={palette.primary} />
          <Text style={styles.heroBadgeText}>Daily wellness summary</Text>
        </View>

        <Text style={styles.greeting}>Welcome back to Vitaily</Text>
        <Text style={styles.subtitle}>
          Track trends over time with a quick multimodal check-in that combines camera, audio,
          and self-reported context.
        </Text>

        <PrimaryButton title="Start Daily Check-In" onPress={handleStartCheckIn} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>7-Day Trend Snapshot</Text>
        <Text style={styles.sectionBody}>
          Mock trend data across heart rate, breathing rate, and stress so you can preview how the
          dashboard feels.
        </Text>
        <TrendChart data={trendData} />
      </View>

      <View style={styles.card}>
        <View style={styles.advisoryHeader}>
          <Ionicons name="sparkles-outline" size={20} color={palette.accent} />
          <Text style={styles.sectionTitle}>Latest Advisory</Text>
        </View>

        <Text style={styles.advisoryTitle}>Steady habits support steadier signals.</Text>
        <Text style={styles.sectionBody}>
          A short walk, a glass of water, and two slower breathing cycles can be a helpful reset if
          your afternoon stress trend starts to climb.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: palette.background,
    flex: 1,
  },
  content: {
    gap: 20,
    padding: 20,
    paddingBottom: 36,
  },
  heroCard: {
    backgroundColor: palette.primaryDeep,
    borderRadius: 28,
    gap: 16,
    padding: 22,
  },
  heroBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: palette.white,
    borderRadius: 999,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  heroBadgeText: {
    color: palette.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  greeting: {
    color: palette.white,
    fontSize: 30,
    fontWeight: '800',
    lineHeight: 36,
  },
  subtitle: {
    color: '#D6E8EA',
    fontSize: 15,
    lineHeight: 23,
  },
  card: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 14,
    padding: 20,
  },
  sectionTitle: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '800',
  },
  sectionBody: {
    color: palette.mutedText,
    fontSize: 15,
    lineHeight: 22,
  },
  advisoryHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  advisoryTitle: {
    color: palette.text,
    fontSize: 18,
    fontWeight: '700',
    lineHeight: 24,
  },
});
