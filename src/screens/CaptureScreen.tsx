import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import PrimaryButton from '../components/PrimaryButton';
import SignalBars from '../components/SignalBars';
import type { CheckInStackParamList } from '../navigation/types';
import { palette } from '../theme/palette';

const INITIAL_LEVELS = [0.35, 0.48, 0.62, 0.79, 0.58, 0.71, 0.5, 0.4];

function formatTime(secondsLeft: number) {
  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, '0');
  const seconds = (secondsLeft % 60).toString().padStart(2, '0');

  return `${minutes}:${seconds}`;
}

export default function CaptureScreen({
  navigation,
}: NativeStackScreenProps<CheckInStackParamList, 'Capture'>) {
  const [isRecording, setIsRecording] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(60);
  const [hasCapturedSample, setHasCapturedSample] = useState(false);
  const [signalLevels, setSignalLevels] = useState(INITIAL_LEVELS);
  const [heartRateEstimate, setHeartRateEstimate] = useState(74);
  const [fatigueSignal, setFatigueSignal] = useState(21);

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const countdown = setInterval(() => {
      setSecondsLeft((currentValue) => {
        if (currentValue <= 1) {
          clearInterval(countdown);
          setIsRecording(false);
          setHasCapturedSample(true);
          return 0;
        }

        return currentValue - 1;
      });
    }, 1000);

    return () => clearInterval(countdown);
  }, [isRecording]);

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const signalLoop = setInterval(() => {
      setSignalLevels(INITIAL_LEVELS.map(() => 0.25 + Math.random() * 0.75));
      setHeartRateEstimate(72 + Math.floor(Math.random() * 9));
      setFatigueSignal(18 + Math.floor(Math.random() * 10));
    }, 650);

    return () => clearInterval(signalLoop);
  }, [isRecording]);

  const handleRecordingPress = () => {
    if (isRecording) {
      setIsRecording(false);
      setHasCapturedSample(true);
      return;
    }

    if (secondsLeft === 0) {
      navigation.navigate('SelfReport');
      return;
    }

    setHasCapturedSample(true);
    setIsRecording(true);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.cameraCard}>
        <View style={styles.cameraView}>
          <Ionicons name="videocam-outline" size={54} color="#8FA3A8" />
          <Text style={styles.cameraTitle}>Mock camera preview</Text>
          <Text style={styles.cameraBody}>
            This placeholder stands in for live video and audio capture until a camera package is
            connected.
          </Text>

          <View style={styles.overlay}>
            <Text style={styles.overlayTitle}>Real-time Signal Extraction</Text>
            <SignalBars levels={signalLevels} />

            <View style={styles.overlayMetrics}>
              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>HR estimate</Text>
                <Text style={styles.metricValue}>{heartRateEstimate} bpm</Text>
              </View>

              <View style={styles.metricCard}>
                <Text style={styles.metricLabel}>Fatigue cue</Text>
                <Text style={styles.metricValue}>{fatigueSignal}%</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.controlsCard}>
        <Text style={styles.controlsTitle}>One-minute capture</Text>
        <Text style={styles.timer}>{formatTime(secondsLeft)}</Text>
        <Text style={styles.controlsBody}>
          {isRecording
            ? 'Collecting mock visual and audio signals. You can stop early whenever you are ready.'
            : 'Press the record control to simulate a quick wellness capture.'}
        </Text>

        <Pressable
          accessibilityLabel={isRecording ? 'Stop recording' : 'Start recording'}
          accessibilityRole="button"
          onPress={handleRecordingPress}
          style={({ pressed }) => [
            styles.recordButton,
            isRecording && styles.recordButtonActive,
            pressed && styles.recordButtonPressed,
          ]}>
          <View style={[styles.recordInner, isRecording && styles.recordInnerActive]} />
        </Pressable>

        <Text style={styles.recordLabel}>
          {isRecording
            ? 'Tap to stop and review your capture.'
            : hasCapturedSample
              ? 'Sample captured. Continue when you are ready.'
              : 'Ready to begin.'}
        </Text>

        <PrimaryButton
          title="Continue to Self-Report"
          onPress={() => navigation.navigate('SelfReport')}
          disabled={!hasCapturedSample || isRecording}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: palette.background,
    flex: 1,
  },
  content: {
    gap: 20,
    padding: 20,
    paddingBottom: 36,
  },
  cameraCard: {
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cameraView: {
    alignItems: 'center',
    backgroundColor: palette.overlay,
    gap: 12,
    justifyContent: 'center',
    minHeight: 420,
    padding: 20,
  },
  cameraTitle: {
    color: palette.white,
    fontSize: 24,
    fontWeight: '800',
  },
  cameraBody: {
    color: '#B7C7CB',
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 320,
    textAlign: 'center',
  },
  overlay: {
    backgroundColor: palette.overlaySoft,
    borderColor: '#35515A',
    borderRadius: 24,
    borderWidth: 1,
    bottom: 20,
    left: 20,
    padding: 16,
    position: 'absolute',
    right: 20,
  },
  overlayTitle: {
    color: palette.white,
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 12,
  },
  overlayMetrics: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 14,
  },
  metricCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 18,
    flex: 1,
    gap: 6,
    padding: 12,
  },
  metricLabel: {
    color: '#B8C8CB',
    fontSize: 12,
    fontWeight: '600',
  },
  metricValue: {
    color: palette.white,
    fontSize: 18,
    fontWeight: '800',
  },
  controlsCard: {
    alignItems: 'center',
    backgroundColor: palette.surface,
    borderColor: palette.border,
    borderRadius: 28,
    borderWidth: 1,
    gap: 12,
    padding: 24,
  },
  controlsTitle: {
    color: palette.text,
    fontSize: 22,
    fontWeight: '800',
  },
  timer: {
    color: palette.primaryDeep,
    fontSize: 42,
    fontWeight: '800',
    letterSpacing: 1,
  },
  controlsBody: {
    color: palette.mutedText,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  recordButton: {
    alignItems: 'center',
    backgroundColor: palette.surfaceMuted,
    borderRadius: 999,
    height: 104,
    justifyContent: 'center',
    marginTop: 8,
    width: 104,
  },
  recordButtonActive: {
    backgroundColor: '#FFE3DE',
  },
  recordButtonPressed: {
    opacity: 0.92,
  },
  recordInner: {
    backgroundColor: palette.heartRate,
    borderRadius: 999,
    height: 42,
    width: 42,
  },
  recordInnerActive: {
    borderRadius: 10,
    height: 34,
    width: 34,
  },
  recordLabel: {
    color: palette.mutedText,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
