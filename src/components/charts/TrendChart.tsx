import React from 'react';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';
import Svg, { Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import type { TrendPoint } from '../../api/types';
import { createTheme } from '../../theme/tokens';

type TrendChartProps = {
  data: TrendPoint[];
};

const metricMap = [
  { key: 'heartRate', label: 'HR', colorKey: 'heartRate' },
  { key: 'breathingRate', label: 'RR', colorKey: 'breathingRate' },
  { key: 'fatigue', label: 'Fatigue', colorKey: 'fatigue' },
  { key: 'stress', label: 'Stress', colorKey: 'stress' },
] as const;

function buildPath(values: number[], width: number, height: number) {
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const range = Math.max(max - min, 1);

  return values
    .map((value, index) => {
      const x = (index / Math.max(values.length - 1, 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    })
    .join(' ');
}

export default function TrendChart({ data }: TrendChartProps) {
  const theme = createTheme(useColorScheme());
  const width = 288;
  const height = 132;

  return (
    <View
      style={[
        styles.shell,
        theme.shapes.cardA,
        { backgroundColor: theme.colors.surfaceStrong, borderColor: theme.colors.surfaceBorder, shadowColor: theme.colors.shadow },
      ]}>
      <View style={styles.legend}>
        {metricMap.map((series) => (
          <View key={series.key} style={styles.legendItem}>
            <View style={[styles.legendSwatch, { backgroundColor: theme.colors[series.colorKey] }]} />
            <Text style={[styles.legendLabel, { color: theme.colors.textMuted, fontFamily: theme.fonts.body }]}>
              {series.label}
            </Text>
          </View>
        ))}
      </View>

      <Svg height={height + 24} viewBox={`0 0 ${width} ${height + 24}`} width="100%">
        <Defs>
          <LinearGradient id="grid" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0%" stopColor={theme.isDark ? 'rgba(255,245,227,0.12)' : 'rgba(93,112,82,0.14)'} />
            <Stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </LinearGradient>
        </Defs>
        {[0, 1, 2, 3].map((lineIndex) => (
          <Line
            key={lineIndex}
            stroke="url(#grid)"
            strokeDasharray="4 8"
            strokeWidth={1}
            x1="0"
            x2={width}
            y1={lineIndex * (height / 3)}
            y2={lineIndex * (height / 3)}
          />
        ))}

        {metricMap.map((series) => (
          <Path
            key={series.key}
            d={buildPath(data.map((point) => point[series.key]), width, height)}
            fill="none"
            stroke={theme.colors[series.colorKey]}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
          />
        ))}
      </Svg>

      <View style={styles.labels}>
        {data.map((point) => (
          <Text key={point.date} style={[styles.dateLabel, { color: theme.colors.textSoft, fontFamily: theme.fonts.body }]}>
            {new Date(point.date).toLocaleDateString(undefined, { weekday: 'short' })}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    borderWidth: 1,
    gap: 18,
    padding: 18,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.12,
    shadowRadius: 24,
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
    borderRadius: 999,
    height: 10,
    width: 10,
  },
  legendLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
  labels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  dateLabel: {
    fontSize: 11,
    fontWeight: '600',
  },
});
