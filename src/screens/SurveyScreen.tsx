import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import ChipSelector from '../components/ui/ChipSelector';
import { useSession } from '../providers/SessionProvider';
import { createTheme } from '../theme/tokens';

const motivationOptions = ['Insights', 'Reminders', 'Rewards', 'Personal progress'];
const metricOptions = ['Heart rate', 'Stress level', 'Sleep quality', 'Mood', 'Physical activity'];
const outcomeOptions = ['Better awareness', 'Stress management', 'Habit building', 'Early warning signs'];

export default function SurveyScreen() {
  const theme = createTheme(useColorScheme());
  const { completeSurvey } = useSession();
  const [motivation, setMotivation] = useState<string[]>(['Insights']);
  const [priorityMetrics, setPriorityMetrics] = useState<string[]>(['Heart rate', 'Stress level']);
  const [desiredOutcome, setDesiredOutcome] = useState<string[]>(['Better awareness']);
  const [isSaving, setIsSaving] = useState(false);

  const toggleSingle = (state: string[], value: string, setter: (next: string[]) => void) => {
    setter(state.includes(value) ? state : [value]);
  };

  const toggleMulti = (state: string[], value: string, setter: (next: string[]) => void) => {
    setter(state.includes(value) ? state.filter((item) => item !== value) : [...state, value]);
  };

  const handleContinue = async () => {
    setIsSaving(true);
    try {
      await completeSurvey({
        motivation: motivation[0],
        priorityMetrics,
        desiredOutcome: desiredOutcome[0],
      });
    } catch (error) {
      Alert.alert('Unable to save preferences', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <GradientBackdrop>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View>
            <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>Personalize</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Tune Vitaily to what matters most.</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
              These answers shape your dashboard, advisory focus, and trend explanations for the demo.
            </Text>
          </View>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              What would motivate you to check in daily?
            </Text>
            <ChipSelector
              onToggle={(value) => toggleSingle(motivation, value, setMotivation)}
              options={motivationOptions}
              values={motivation}
            />
          </GlassPanel>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Which metrics matter most?</Text>
            <ChipSelector
              onToggle={(value) => toggleMulti(priorityMetrics, value, setPriorityMetrics)}
              options={metricOptions}
              values={priorityMetrics}
            />
          </GlassPanel>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>What do you want to gain?</Text>
            <ChipSelector
              onToggle={(value) => toggleSingle(desiredOutcome, value, setDesiredOutcome)}
              options={outcomeOptions}
              values={desiredOutcome}
            />
          </GlassPanel>

          <GlowButton label="Finish setup" loading={isSaving} onPress={handleContinue} />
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
    paddingBottom: 28,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -1.3,
    lineHeight: 40,
    marginTop: 14,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 23,
    marginTop: 14,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 14,
  },
});
