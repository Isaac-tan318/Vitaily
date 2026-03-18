import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { palette } from '../theme/palette';

type ScoreSelectorProps = {
  label: string;
  helperText: string;
  value: number;
  onChange: (value: number) => void;
};

const SCORES = Array.from({ length: 10 }, (_, index) => index + 1);

export default function ScoreSelector({
  label,
  helperText,
  value,
  onChange,
}: ScoreSelectorProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.valueBadge}>
          <Text style={styles.valueText}>{value}/10</Text>
        </View>
      </View>

      <Text style={styles.helperText}>{helperText}</Text>

      <View style={styles.options}>
        {SCORES.map((score) => {
          const selected = score === value;

          return (
            <Pressable
              key={score}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(score)}
              style={({ pressed }) => [
                styles.option,
                selected && styles.selectedOption,
                pressed && styles.pressedOption,
              ]}>
              <Text style={[styles.optionText, selected && styles.selectedOptionText]}>{score}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 24,
    borderWidth: 1,
    gap: 14,
    padding: 18,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    color: palette.text,
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
    marginRight: 12,
  },
  valueBadge: {
    backgroundColor: palette.primarySoft,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  valueText: {
    color: palette.primaryDeep,
    fontSize: 13,
    fontWeight: '700',
  },
  helperText: {
    color: palette.mutedText,
    fontSize: 14,
    lineHeight: 20,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  option: {
    alignItems: 'center',
    backgroundColor: palette.surfaceMuted,
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  selectedOption: {
    backgroundColor: palette.primary,
  },
  pressedOption: {
    opacity: 0.9,
  },
  optionText: {
    color: palette.primaryDeep,
    fontSize: 15,
    fontWeight: '700',
  },
  selectedOptionText: {
    color: palette.white,
  },
});
