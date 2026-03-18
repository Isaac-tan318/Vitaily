import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { palette } from '../theme/palette';

export type TrendDataPoint = {
  label: string;
  heartRate: number;
  breathingRate: number;
  stress: number;
};

type TrendChartProps = {
  data: TrendDataPoint[];
};

const SERIES = [
  { key: 'heartRate', label: 'Heart Rate', color: palette.heartRate },
  { key: 'breathingRate', label: 'Breathing Rate', color: palette.breathingRate },
  { key: 'stress', label: 'Stress', color: palette.stress },
] as const;

export default function TrendChart({ data }: TrendChartProps) {
  const maxima = {
    heartRate: Math.max(...data.map((item) => item.heartRate), 1),
    breathingRate: Math.max(...data.map((item) => item.breathingRate), 1),
    stress: Math.max(...data.map((item) => item.stress), 1),
  };

  return (
    <View style={styles.container}>
      <View style={styles.legend}>
        {SERIES.map((series) => (
          <View key={series.key} style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: series.color }]} />
            <Text style={styles.legendText}>{series.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.chart}>
        {data.map((item) => (
          <View key={item.label} style={styles.dayColumn}>
            <View style={styles.barGroup}>
              {SERIES.map((series) => {
                const metricValue = item[series.key];
                const metricMax = maxima[series.key];
                const heightPercent = Math.max((metricValue / metricMax) * 100, 12);

                return (
                  <View key={series.key} style={styles.track}>
                    <View
                      style={[
                        styles.bar,
                        {
                          backgroundColor: series.color,
                          height: `${heightPercent}%`,
                        },
                      ]}
                    />
                  </View>
                );
              })}
            </View>
            <Text style={styles.dayLabel}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 18,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  legendItem: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  legendSwatch: {
    borderRadius: 99,
    height: 10,
    width: 10,
  },
  legendText: {
    color: palette.mutedText,
    fontSize: 12,
    fontWeight: '600',
  },
  chart: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
  },
  dayColumn: {
    alignItems: 'center',
    flex: 1,
    gap: 10,
  },
  barGroup: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 5,
    height: 140,
  },
  track: {
    backgroundColor: palette.surfaceMuted,
    borderRadius: 99,
    height: '100%',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    width: 9,
  },
  bar: {
    borderRadius: 99,
    width: '100%',
  },
  dayLabel: {
    color: palette.mutedText,
    fontSize: 12,
    fontWeight: '600',
  },
});
