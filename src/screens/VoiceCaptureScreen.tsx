import { Audio } from 'expo-av';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import { useCheckInDraft } from '../providers/CheckInProvider';
import type { CheckInStackParamList } from '../navigation/types';
import { createTheme } from '../theme/tokens';

type Props = NativeStackScreenProps<CheckInStackParamList, 'VoiceCapture'>;

const CAPTURE_MS = 10_000;

export default function VoiceCaptureScreen({ navigation }: Props) {
  const theme = createTheme(useColorScheme());
  const recordingRef = useRef<Audio.Recording | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [isRecording, setIsRecording] = useState(false);
  const [metering, setMetering] = useState(-40);
  const { setDraft } = useCheckInDraft();

  useEffect(() => {
    return () => {
      recordingRef.current?.stopAndUnloadAsync().catch(() => undefined);
    };
  }, []);

  const bars = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => {
        const normalized = Math.max(0.08, Math.min(1, (metering + 60) / 60));
        return normalized * (0.55 + ((index % 4) + 1) / 6);
      }),
    [metering],
  );

  const startRecording = async () => {
    const permission = await Audio.requestPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Microphone access required', 'Vitaily needs the microphone to capture your voice sample.');
      return;
    }

    await Audio.setAudioModeAsync({
      allowsRecordingIOS: true,
      playsInSilentModeIOS: true,
    });

    const recording = new Audio.Recording();
    recordingRef.current = recording;
    setSecondsLeft(10);
    setIsRecording(true);

    recording.setOnRecordingStatusUpdate((status) => {
      const durationMillis = status.durationMillis ?? 0;
      setMetering(('metering' in status ? status.metering : null) ?? -36);
      setSecondsLeft(Math.max(0, Math.ceil((CAPTURE_MS - durationMillis) / 1000)));
    });
    recording.setProgressUpdateInterval(160);

    try {
      await recording.prepareToRecordAsync({
        ...Audio.RecordingOptionsPresets.HIGH_QUALITY,
        isMeteringEnabled: true,
      });
      await recording.startAsync();

      setTimeout(async () => {
        if (!recordingRef.current) {
          return;
        }

        await finishRecording();
      }, CAPTURE_MS);
    } catch (error) {
      setIsRecording(false);
      Alert.alert('Unable to record voice sample', error instanceof Error ? error.message : 'Unknown error');
    }
  };

  const finishRecording = async () => {
    try {
      const active = recordingRef.current;
      if (!active) {
        return;
      }

      await active.stopAndUnloadAsync();
      const uri = active.getURI();
      if (!uri) {
        throw new Error('No audio file returned');
      }

      setDraft((current) => ({
        ...current,
        voiceUri: uri,
        voiceDurationMs: CAPTURE_MS,
      }));
      navigation.navigate('SelfReport');
    } catch (error) {
      Alert.alert('Unable to finish recording', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsRecording(false);
      recordingRef.current = null;
    }
  };

  return (
    <GradientBackdrop>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <GlassPanel style={styles.heroCard}>
            <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>Voice sample</Text>
            <Text style={[styles.title, { color: theme.colors.text }]}>Read a calm sentence out loud.</Text>
            <Text style={[styles.subtitle, { color: theme.colors.textMuted }]}>
              “Today I am taking one minute to check in with myself and reset with intention.”
            </Text>

            <View style={styles.waveRow}>
              {bars.map((height, index) => (
                <View
                  key={`${index}-${height}`}
                  style={[
                    styles.waveBar,
                    {
                      backgroundColor: theme.colors.accent,
                      height: 18 + height * 64,
                    },
                  ]}
                />
              ))}
            </View>

            <Text style={[styles.timer, { color: theme.colors.text }]}>
              {secondsLeft.toString().padStart(2, '0')}s
            </Text>
          </GlassPanel>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Live audio feedback</Text>
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              Speak clearly at a natural pace. The meter responds to live signal energy so you can
              avoid clips that are too quiet or overly distorted.
            </Text>
            <GlowButton
              label={isRecording ? 'Finishing sample…' : 'Record voice sample'}
              onPress={isRecording ? () => undefined : startRecording}
              disabled={isRecording}
            />
          </GlassPanel>
        </View>
      </SafeAreaView>
    </GradientBackdrop>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    gap: 16,
    padding: 20,
    paddingTop: 96,
  },
  heroCard: {
    gap: 14,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -1.1,
    lineHeight: 34,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
  },
  waveRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    marginVertical: 18,
  },
  waveBar: {
    borderRadius: 999,
    width: 10,
  },
  timer: {
    fontSize: 40,
    fontWeight: '800',
    letterSpacing: -1.3,
    textAlign: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 10,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 18,
  },
});
