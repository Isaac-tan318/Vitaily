import React from 'react';
import { ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import { createTheme } from '../theme/tokens';

export default function ConsentScreen({ navigation }: { navigation: { goBack: () => void } }) {
  const theme = createTheme(useColorScheme());

  return (
    <GradientBackdrop withParticles={false}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.content}>
          <GlassPanel>
            <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>Privacy + Safety</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Built for wellness, not diagnosis.</Text>
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              Vitaily uses short video, voice, and self-report signals to estimate daily wellness
              indicators and trends. Readings are confidence-aware and designed for reflection and
              supportive guidance, not medical decision-making.
            </Text>

            <View style={styles.list}>
              {[
                'Raw media is uploaded only for processing and deleted after successful analysis.',
                'LLM advisories use structured metrics and trends, not raw audio or video.',
                'If your confidence is low, Vitaily prioritizes recapture guidance over wellness claims.',
              ].map((item) => (
                <View key={item} style={styles.bulletRow}>
                  <View style={[styles.bullet, { backgroundColor: theme.colors.accent }]} />
                  <Text style={[styles.bulletText, { color: theme.colors.textMuted }]}>{item}</Text>
                </View>
              ))}
            </View>

            <GlowButton label="Back to sign in" onPress={navigation.goBack} />
          </GlassPanel>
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
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1.2,
    lineHeight: 40,
    marginTop: 16,
  },
  body: {
    fontSize: 15,
    lineHeight: 23,
    marginTop: 16,
  },
  list: {
    gap: 14,
    marginVertical: 22,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: 10,
  },
  bullet: {
    borderRadius: 999,
    height: 10,
    marginTop: 7,
    width: 10,
  },
  bulletText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 21,
  },
});
