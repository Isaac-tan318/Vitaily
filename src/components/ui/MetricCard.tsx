import React from 'react';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';

import type { MetricReading } from '../../api/types';
import { createTheme } from '../../theme/tokens';

type MetricCardProps = {
  metric: MetricReading;
};

const metricColorMap = {
  heartRate: 'heartRate',
  breathingRate: 'breathingRate',
  fatigue: 'fatigue',
  stress: 'stress',
} as const;

export default function MetricCard({ metric }: MetricCardProps) {
  const theme = createTheme(useColorScheme());
  const tone = theme.colors[metricColorMap[metric.key]];

  return (
    <View style={[styles.card, { backgroundColor: theme.colors.surfaceStrong, borderColor: theme.colors.surfaceBorder }]}>
      <View style={[styles.dot, { backgroundColor: tone }]} />
      <Text style={[styles.label, { color: theme.colors.textMuted }]}>{metric.label}</Text>
      <Text style={[styles.value, { color: theme.colors.text }]}>
        {metric.value.toFixed(metric.key === 'stress' || metric.key === 'fatigue' ? 1 : 0)} {metric.unit}
      </Text>
      <Text style={[styles.meta, { color: theme.colors.textSoft }]}>
        {`${Math.round(metric.confidence * 100)}% confidence · ${metric.deltaFromBaseline > 0 ? '+' : ''}${metric.deltaFromBaseline.toFixed(1)} vs baseline`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    gap: 8,
    minWidth: '48%',
    padding: 18,
  },
  dot: {
    borderRadius: 999,
    height: 12,
    width: 12,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
  },
  meta: {
    fontSize: 12,
    lineHeight: 18,
  },
});
