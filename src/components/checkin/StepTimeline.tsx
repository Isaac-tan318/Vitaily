import React from 'react';
import { StyleSheet, Text, View, useColorScheme } from 'react-native';

import { createTheme } from '../../theme/tokens';

type StepTimelineProps = {
  steps: string[];
};

export default function StepTimeline({ steps }: StepTimelineProps) {
  const theme = createTheme(useColorScheme());

  return (
    <View style={styles.container}>
      {steps.map((step, index) => (
        <View key={step} style={styles.row}>
          <View style={styles.left}>
            <View style={[styles.dot, { backgroundColor: index === 0 ? theme.colors.accent : theme.colors.surfaceBorder }]} />
            {index < steps.length - 1 ? (
              <View style={[styles.line, { backgroundColor: theme.colors.surfaceBorder }]} />
            ) : null}
          </View>
          <Text style={[styles.step, { color: theme.colors.textMuted }]}>{step}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 14,
  },
  left: {
    alignItems: 'center',
  },
  dot: {
    borderRadius: 999,
    height: 12,
    width: 12,
  },
  line: {
    marginTop: 8,
    minHeight: 24,
    width: 2,
  },
  step: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
  },
});
