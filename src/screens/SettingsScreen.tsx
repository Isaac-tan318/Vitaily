import React from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import { useSession } from '../providers/SessionProvider';
import { createTheme } from '../theme/tokens';

export default function SettingsScreen() {
  const theme = createTheme(useColorScheme());
  const { session, signOut } = useSession();

  return (
    <GradientBackdrop>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Account</Text>
            <View style={styles.row}>
              <Text style={[styles.label, { color: theme.colors.textMuted }]}>Provider</Text>
              <Text style={[styles.value, { color: theme.colors.text }]}>
                {session?.provider ?? 'unknown'}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={[styles.label, { color: theme.colors.textMuted }]}>Retention</Text>
              <Text style={[styles.value, { color: theme.colors.text }]}>Process then purge</Text>
            </View>
            <View style={styles.row}>
              <Text style={[styles.label, { color: theme.colors.textMuted }]}>Advisory engine</Text>
              <Text style={[styles.value, { color: theme.colors.text }]}>OpenRouter structured output</Text>
            </View>
          </GlassPanel>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Wellness-only guardrails</Text>
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              Vitaily is not a diagnostic or emergency-response system. When confidence drops, the
              app downgrades claims and recommends recapture instead of stronger wellness guidance.
            </Text>
          </GlassPanel>

          <GlowButton label="Sign out" onPress={signOut} variant="secondary" />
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
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
  },
  value: {
    fontSize: 14,
    fontWeight: '700',
    maxWidth: '58%',
    textAlign: 'right',
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
  },
});
