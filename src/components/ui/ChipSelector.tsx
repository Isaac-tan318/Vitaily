import React from 'react';
import { Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';

import { createTheme } from '../../theme/tokens';

type ChipSelectorProps = {
  options: string[];
  values: string[];
  onToggle: (value: string) => void;
};

export default function ChipSelector({ onToggle, options, values }: ChipSelectorProps) {
  const theme = createTheme(useColorScheme());

  return (
    <View style={styles.wrap}>
      {options.map((option) => {
        const active = values.includes(option);
        return (
          <Pressable
            key={option}
            accessibilityRole="button"
            onPress={() => onToggle(option)}
            style={[
              styles.chip,
              {
                backgroundColor: active ? theme.colors.primaryStrong : theme.colors.surfaceStrong,
                borderColor: active ? 'transparent' : theme.colors.surfaceBorder,
              },
            ]}>
            <Text style={[styles.label, { color: active ? '#fffafc' : theme.colors.textMuted }]}>{option}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
});
