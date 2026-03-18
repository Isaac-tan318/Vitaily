import { CameraView, useCameraPermissions } from 'expo-camera';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import GradientBackdrop from '../components/layout/GradientBackdrop';
import GlassPanel from '../components/ui/GlassPanel';
import GlowButton from '../components/ui/GlowButton';
import { useCheckInDraft } from '../providers/CheckInProvider';
import type { CheckInStackParamList } from '../navigation/types';
import { createTheme } from '../theme/tokens';

type Props = NativeStackScreenProps<CheckInStackParamList, 'VideoCapture'>;

const CAPTURE_SECONDS = 30;

export default function VideoCaptureScreen({ navigation }: Props) {
  const theme = createTheme(useColorScheme());
  const cameraRef = useRef<CameraView | null>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [secondsLeft, setSecondsLeft] = useState(CAPTURE_SECONDS);
  const [isRecording, setIsRecording] = useState(false);
  const { setDraft } = useCheckInDraft();

  useEffect(() => {
    if (!isRecording) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((value) => {
        if (value <= 1) {
          clearInterval(timer);
          return 0;
        }

        return value - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isRecording]);

  const ensurePermission = async () => {
    if (permission?.granted) {
      return true;
    }

    const result = await requestPermission();
    return result.granted;
  };

  const startRecording = async () => {
    const granted = await ensurePermission();
    if (!granted) {
      Alert.alert('Camera access required', 'Vitaily needs camera access to capture your selfie video.');
      return;
    }

    try {
      setSecondsLeft(CAPTURE_SECONDS);
      setIsRecording(true);
      const result = await cameraRef.current?.recordAsync({
        maxDuration: CAPTURE_SECONDS,
      });

      if (!result?.uri) {
        throw new Error('No video file returned');
      }

      setDraft((current) => ({
        ...current,
        videoUri: result.uri,
        videoDurationMs: CAPTURE_SECONDS * 1000,
      }));
      navigation.navigate('VoiceCapture');
    } catch (error) {
      Alert.alert('Unable to record video', error instanceof Error ? error.message : 'Unknown error');
    } finally {
      setIsRecording(false);
      setSecondsLeft(CAPTURE_SECONDS);
    }
  };

  const stopRecording = () => {
    cameraRef.current?.stopRecording();
    setIsRecording(false);
  };

  return (
    <GradientBackdrop withParticles={false}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <GlassPanel style={styles.cameraShell}>
            <CameraView ref={cameraRef} facing="front" mode="video" style={styles.camera} />
            <View style={styles.overlay}>
              <View style={[styles.timerPill, { backgroundColor: theme.colors.surfaceStrong }]}>
                <Text style={[styles.timerText, { color: theme.colors.text }]}>
                  {secondsLeft.toString().padStart(2, '0')}s
                </Text>
              </View>
              <Text style={[styles.overlayTitle, { color: '#fffafc' }]}>Keep your face centered</Text>
              <Text style={[styles.overlayBody, { color: 'rgba(255,250,252,0.78)' }]}>
                Front camera, shoulders visible, stable framing, soft light.
              </Text>
            </View>
          </GlassPanel>

          <GlassPanel>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Quality guidance</Text>
            <View style={styles.guidanceList}>
              {[
                'Look directly at the camera for the clearest rPPG signal.',
                'Hold the phone at eye level with minimal head motion.',
                'Keep your upper body visible to improve breathing analysis.',
              ].map((item) => (
                <Text key={item} style={[styles.guidanceText, { color: theme.colors.textMuted }]}>
                  {`\u2022 ${item}`}
                </Text>
              ))}
            </View>

            <GlowButton
              label={isRecording ? 'Stop video capture' : 'Record selfie video'}
              onPress={isRecording ? stopRecording : startRecording}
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
  cameraShell: {
    flex: 1,
    overflow: 'hidden',
    padding: 0,
  },
  camera: {
    flex: 1,
    minHeight: 420,
  },
  overlay: {
    bottom: 20,
    left: 20,
    position: 'absolute',
    right: 20,
  },
  timerPill: {
    alignSelf: 'flex-start',
    borderRadius: 999,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  timerText: {
    fontSize: 15,
    fontWeight: '800',
  },
  overlayTitle: {
    fontSize: 24,
    fontWeight: '800',
  },
  overlayBody: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 260,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 12,
  },
  guidanceList: {
    gap: 8,
    marginBottom: 18,
  },
  guidanceText: {
    fontSize: 14,
    lineHeight: 20,
  },
});
