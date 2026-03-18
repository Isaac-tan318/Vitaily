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
  const shape =
    metric.key === 'heartRate'
      ? theme.shapes.cardA
      : metric.key === 'breathingRate'
        ? theme.shapes.cardB
        : metric.key === 'fatigue'
          ? theme.shapes.cardC
          : theme.shapes.cardD;

  return (
    <View
      style={[
        styles.card,
        shape,
        {
          backgroundColor: theme.colors.surfaceStrong,
          borderColor: theme.colors.surfaceBorder,
          shadowColor: tone,
        },
      ]}>
      <View style={[styles.toneBar, { backgroundColor: tone }]} />
      <Text style={[styles.label, { color: theme.colors.textMuted, fontFamily: theme.fonts.body }]}>
        {metric.label}
      </Text>
      <Text style={[styles.value, { color: theme.colors.text }]}>
        {metric.value.toFixed(metric.key === 'stress' || metric.key === 'fatigue' ? 1 : 0)} {metric.unit}
      </Text>
      <Text style={[styles.meta, { color: theme.colors.textSoft, fontFamily: theme.fonts.body }]}>
        {`${Math.round(metric.confidence * 100)}% confidence · ${metric.deltaFromBaseline > 0 ? '+' : ''}${metric.deltaFromBaseline.toFixed(1)} vs baseline`}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    gap: 8,
    minWidth: '48%',
    padding: 18,
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.14,
    shadowRadius: 26,
  },
  toneBar: {
    borderRadius: 999,
    height: 8,
    width: 54,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
    marginTop: 2,
  },
  meta: {
    fontSize: 12,
    lineHeight: 18,
  },
});
