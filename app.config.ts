import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'Vitaily',
  slug: 'vitaily',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'vitaily',
  userInterfaceStyle: 'automatic',
  newArchEnabled: true,
  splash: {
    image: './assets/images/splash-icon.png',
    resizeMode: 'contain',
    backgroundColor: '#ffffff',
    dark: {
      backgroundColor: '#120611',
    },
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: process.env.EXPO_PUBLIC_BUNDLE_ID ?? 'com.vitaily.app',
    usesAppleSignIn: true,
    infoPlist: {
      NSCameraUsageDescription:
        'Vitaily uses the camera to capture a short selfie video for your daily wellness check-in.',
      NSMicrophoneUsageDescription:
        'Vitaily uses the microphone to record a short voice sample for wellness signal analysis.',
    },
  },
  android: {
    package: process.env.EXPO_PUBLIC_ANDROID_PACKAGE ?? 'com.vitaily.app',
    adaptiveIcon: {
      backgroundColor: '#F7EDF5',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    edgeToEdgeEnabled: true,
    predictiveBackGestureEnabled: false,
    permissions: ['CAMERA', 'RECORD_AUDIO'],
  },
  web: {
    output: 'static',
    favicon: './assets/images/favicon.png',
  },
  experiments: {
    reactCompiler: true,
  },
  extra: {
    apiUrl: process.env.EXPO_PUBLIC_API_URL,
    googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    googleAndroidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    demoAccessCode: process.env.EXPO_PUBLIC_DEMO_ACCESS_CODE,
    eas: {
      projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID,
    },
  },
  plugins: [
    'expo-apple-authentication',
    [
      'expo-camera',
      {
        cameraPermission:
          'Vitaily uses the camera to capture a short selfie video for your daily wellness check-in.',
        microphonePermission:
          'Vitaily uses the microphone to capture voice signals during your daily check-in.',
        recordAudioAndroid: true,
      },
    ],
    [
      'expo-secure-store',
      {
        faceIDPermission:
          'Allow Vitaily to access secure sign-in credentials for a smoother and safer experience.',
      },
    ],
  ],
};

export default config;
