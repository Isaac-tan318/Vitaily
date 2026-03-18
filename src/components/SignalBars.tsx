import React from 'react';
import { StyleSheet, View } from 'react-native';

import { palette } from '../theme/palette';

type SignalBarsProps = {
  levels: number[];
};

export default function SignalBars({ levels }: SignalBarsProps) {
  return (
    <View style={styles.container}>
      {levels.map((level, index) => (
        <View
          key={`${index}-${level}`}
          style={[
            styles.bar,
            {
              height: 12 + level * 56,
              opacity: 0.45 + level * 0.55,
            },
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 6,
    height: 72,
  },
  bar: {
    backgroundColor: palette.accent,
    borderRadius: 999,
    width: 12,
  },
});
