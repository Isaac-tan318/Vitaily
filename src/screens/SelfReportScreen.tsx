import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import ScoreSelector from '../components/ScoreSelector';
import type { CheckInStackParamList } from '../navigation/types';
import { palette } from '../theme/palette';

export default function SelfReportScreen({
  navigation,
}: NativeStackScreenProps<CheckInStackParamList, 'SelfReport'>) {
  const [sleepScore, setSleepScore] = useState(7);
  const [stressLevel, setStressLevel] = useState(4);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.headerCard}>
        <Text style={styles.title}>Add some context</Text>
        <Text style={styles.body}>
          Pairing quick self-report signals with video and audio patterns makes the daily trend
          check-in feel more grounded and personal.
        </Text>
      </View>

      <ScoreSelector
        helperText="1 means very poor sleep and 10 means deeply restorative sleep."
        label="How did you sleep?"
        onChange={setSleepScore}
        value={sleepScore}
      />

      <ScoreSelector
        helperText="1 means calm and settled, while 10 means highly stressed or overloaded."
        label="Current Stress Level"
        onChange={setStressLevel}
        value={stressLevel}
      />

      <PrimaryButton
        title="Submit Check-In"
        onPress={() =>
          navigation.navigate('Results', {
            sleepScore,
            stressLevel,
          })
        }
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: palette.background,
    flex: 1,
  },
  content: {
    gap: 18,
    padding: 20,
    paddingBottom: 36,
  },
  headerCard: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 12,
    padding: 20,
  },
  title: {
    color: palette.text,
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  body: {
    color: palette.mutedText,
    fontSize: 15,
    lineHeight: 22,
  },
});
