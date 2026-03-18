import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { apiClient } from '../api/client';
import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import ChipSelector from '../components/ui/ChipSelector';
import { useCheckInDraft } from '../providers/CheckInProvider';
import type { CheckInStackParamList } from '../navigation/types';
import { uploadFileToSignedUrl } from '../services/upload';
import { createTheme } from '../theme/tokens';

type Props = NativeStackScreenProps<CheckInStackParamList, 'SelfReport'>;

const scoreOptions = Array.from({ length: 10 }, (_, index) => `${index + 1}`);
const symptomOptions = ['Headache', 'Low energy', 'Poor focus', 'Restless sleep', 'Overwhelm'];

export default function SelfReportScreen({ navigation }: Props) {
  const theme = createTheme(useColorScheme());
  const { draft, setDraft } = useCheckInDraft();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateScore = (field: 'sleepScore' | 'stressLevel', value: string) => {
    setDraft((current) => ({
      ...current,
      [field]: Number(value),
    }));
  };

  const toggleSymptom = (value: string) => {
    setDraft((current) => ({
      ...current,
      symptomFlags: current.symptomFlags.includes(value)
        ? current.symptomFlags.filter((item) => item !== value)
        : [...current.symptomFlags, value],
    }));
  };

  const submit = async () => {
    if (!draft.videoUri || !draft.voiceUri) {
      Alert.alert('Capture incomplete', 'Please finish both the selfie video and voice sample.');
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await apiClient.createCheckIn();
      await uploadFileToSignedUrl(draft.videoUri, created.videoUploadUrl, 'video/mp4');
      await uploadFileToSignedUrl(draft.voiceUri, created.voiceUploadUrl, 'audio/x-m4a');

      await apiClient.submitCheckIn(created.checkInId, {
        sleepScore: draft.sleepScore,
        stressLevel: draft.stressLevel,
        symptomFlags: draft.symptomFlags,
        videoBlobPath: created.videoBlobPath,
        voiceBlobPath: created.voiceBlobPath,
      });

      navigation.replace('Processing', { checkInId: created.checkInId });
    } catch (error) {
      Alert.alert('Unable to submit check-in', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <GradientBackdrop>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <GlassPanel>
            <Text style={[styles.title, { color: theme.colors.text }]}>Add today’s context.</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
              Combining self-report with video and voice lets the advisory explain whether a change
              looks like stress, fatigue, or a temporary low-quality capture.
            </Text>
          </GlassPanel>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>How did you sleep?</Text>
            <ChipSelector
              onToggle={(value) => updateScore('sleepScore', value)}
              options={scoreOptions}
              values={[String(draft.sleepScore)]}
            />
          </GlassPanel>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Current stress level</Text>
            <ChipSelector
              onToggle={(value) => updateScore('stressLevel', value)}
              options={scoreOptions}
              values={[String(draft.stressLevel)]}
            />
          </GlassPanel>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Symptoms today</Text>
            <ChipSelector
              onToggle={toggleSymptom}
              options={symptomOptions}
              values={draft.symptomFlags}
            />
          </GlassPanel>

          <GlowButton label="Upload and analyze" loading={isSubmitting} onPress={submit} />
        </ScrollView>
      </SafeAreaView>
    </GradientBackdrop>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  content: {
    gap: 16,
    padding: 20,
    paddingBottom: 36,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1.1,
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
  },
});
