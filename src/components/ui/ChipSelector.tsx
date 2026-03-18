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
              active ? theme.shapes.cardD : theme.shapes.cardB,
              {
                backgroundColor: active ? theme.colors.primary : theme.colors.surfaceStrong,
                borderColor: active ? 'rgba(93,112,82,0.08)' : theme.colors.surfaceBorder,
                shadowColor: active ? theme.colors.primary : theme.colors.shadow,
              },
            ]}>
            <Text
              style={[
                styles.label,
                {
                  color: active ? '#F3F4F1' : theme.colors.textMuted,
                  fontFamily: theme.fonts.body,
                },
              ]}>
              {option}
            </Text>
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
    borderWidth: 1,
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.1,
    shadowRadius: 18,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
  },
});
