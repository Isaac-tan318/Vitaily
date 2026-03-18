import { Ionicons } from '@expo/vector-icons';
import { DefaultTheme, NavigationContainer, Theme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { ActivityIndicator, StyleSheet, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useSession } from '../providers/SessionProvider';
import CheckInIntroScreen from '../screens/CheckInIntroScreen';
import ConsentScreen from '../screens/ConsentScreen';
import HomeDashboardScreen from '../screens/HomeDashboardScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import ProcessingScreen from '../screens/ProcessingScreen';
import ResultsScreen from '../screens/ResultsScreen';
import SelfReportScreen from '../screens/SelfReportScreen';
import SettingsScreen from '../screens/SettingsScreen';
import SurveyScreen from '../screens/SurveyScreen';
import VideoCaptureScreen from '../screens/VideoCaptureScreen';
import VoiceCaptureScreen from '../screens/VoiceCaptureScreen';
import { createTheme } from '../theme/tokens';
import type {
  AuthStackParamList,
  CheckInStackParamList,
  RootTabParamList,
} from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const CheckInStack = createNativeStackNavigator<CheckInStackParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator
      screenOptions={{
        animation: 'fade_from_bottom',
        headerShown: false,
      }}>
      <AuthStack.Screen component={OnboardingScreen} name="Onboarding" />
      <AuthStack.Screen component={ConsentScreen} name="Consent" />
    </AuthStack.Navigator>
  );
}

function SurveyNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen component={SurveyScreen} name="Survey" />
    </AuthStack.Navigator>
  );
}

function CheckInNavigator() {
  const theme = createTheme(useColorScheme());

  return (
    <CheckInStack.Navigator
      screenOptions={{
        animation: 'slide_from_right',
        headerShadowVisible: false,
        headerTransparent: true,
        headerTintColor: theme.colors.text,
        headerTitleStyle: {
          color: theme.colors.text,
          fontWeight: '700',
        },
      }}>
      <CheckInStack.Screen
        component={CheckInIntroScreen}
        name="CheckInIntro"
        options={{ title: 'Daily Check-In' }}
      />
      <CheckInStack.Screen
        component={VideoCaptureScreen}
        name="VideoCapture"
        options={{ title: 'Selfie Video' }}
      />
      <CheckInStack.Screen
        component={VoiceCaptureScreen}
        name="VoiceCapture"
        options={{ title: 'Voice Sample' }}
      />
      <CheckInStack.Screen
        component={SelfReportScreen}
        name="SelfReport"
        options={{ title: 'Context' }}
      />
      <CheckInStack.Screen
        component={ProcessingScreen}
        name="Processing"
        options={{ title: 'Processing' }}
      />
      <CheckInStack.Screen component={ResultsScreen} name="Results" options={{ title: 'Results' }} />
    </CheckInStack.Navigator>
  );
}

function AppTabs() {
  const theme = createTheme(useColorScheme());

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.textSoft,
        tabBarLabelStyle: {
          fontFamily: theme.fonts.body,
          fontSize: 11,
          fontWeight: '700',
        },
        tabBarStyle: {
          backgroundColor: theme.colors.surfaceStrong,
          borderTopColor: 'transparent',
          borderRadius: 36,
          bottom: 18,
          height: 78,
          left: 18,
          marginHorizontal: 0,
          paddingBottom: 12,
          paddingTop: 10,
          position: 'absolute',
          right: 18,
          shadowColor: theme.colors.shadow,
          shadowOffset: {
            width: 0,
            height: 10,
          },
          shadowOpacity: 0.14,
          shadowRadius: 24,
        },
        tabBarBackground: () => (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: theme.colors.surfaceStrong,
                borderColor: theme.colors.surfaceBorder,
                borderRadius: 36,
                borderWidth: 1,
              },
            ]}
          />
        ),
        tabBarIcon: ({ color, size }) => {
          const iconName =
            route.name === 'Home'
              ? 'sparkles-outline'
              : route.name === 'CheckIn'
                ? 'pulse-outline'
                : 'settings-outline';
          return <Ionicons color={color} name={iconName} size={size} />;
        },
      })}>
      <Tab.Screen component={HomeDashboardScreen} name="Home" />
      <Tab.Screen component={CheckInNavigator} name="CheckIn" options={{ title: 'Check-In' }} />
      <Tab.Screen component={SettingsScreen} name="Settings" />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const colorScheme = useColorScheme();
  const theme = createTheme(colorScheme);
  const { dashboard, isBootstrapping, session } = useSession();

  const navigationTheme: Theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      primary: theme.colors.primary,
      background: theme.colors.background,
      card: theme.colors.surfaceStrong,
      text: theme.colors.text,
      border: theme.colors.surfaceBorder,
      notification: theme.colors.accent,
    },
  };

  if (isBootstrapping) {
    return (
      <SafeAreaView style={[styles.loadingScreen, { backgroundColor: theme.colors.background }]}>
        <ActivityIndicator color={theme.colors.primary} size="large" />
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      {!session ? <AuthNavigator /> : !dashboard?.user.onboardingComplete ? <SurveyNavigator /> : <AppTabs />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});
