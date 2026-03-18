import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import type { CheckInStackParamList } from '../navigation/types';
import { palette } from '../theme/palette';

export default function DisclaimerSafetyScreen({
  navigation,
}: NativeStackScreenProps<CheckInStackParamList, 'Disclaimer'>) {
  return (
    <View style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.iconWrap}>
          <Ionicons name="shield-checkmark-outline" size={34} color={palette.primary} />
        </View>

        <Text style={styles.title}>Before today&apos;s check-in</Text>
        <Text style={styles.statement}>
          This is a wellness monitoring tool, not a diagnostic medical system.
        </Text>
        <Text style={styles.body}>
          Vitaily helps you notice trends over time using video, audio, and self-reported signals.
          It does not diagnose conditions or replace professional medical advice.
        </Text>
        <Text style={styles.helper}>
          If you feel unwell or have urgent concerns, please contact a qualified clinician.
        </Text>

        <PrimaryButton title="I Understand" onPress={() => navigation.navigate('Capture')} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    alignItems: 'center',
    backgroundColor: palette.background,
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 16,
    maxWidth: 520,
    padding: 24,
    width: '100%',
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: palette.primarySoft,
    borderRadius: 20,
    height: 68,
    justifyContent: 'center',
    width: 68,
  },
  title: {
    color: palette.text,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  statement: {
    color: palette.primaryDeep,
    fontSize: 20,
    fontWeight: '800',
    lineHeight: 30,
  },
  body: {
    color: palette.mutedText,
    fontSize: 16,
    lineHeight: 24,
  },
  helper: {
    color: palette.mutedText,
    fontSize: 14,
    lineHeight: 21,
  },
});
