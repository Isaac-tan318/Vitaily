import { Ionicons } from '@expo/vector-icons';
import {
  DefaultTheme,
  NavigationContainer,
  type Theme,
} from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';

import CaptureScreen from '../screens/CaptureScreen';
import DisclaimerSafetyScreen from '../screens/DisclaimerSafetyScreen';
import HomeDashboardScreen from '../screens/HomeDashboardScreen';
import ResultsAdvisoryScreen from '../screens/ResultsAdvisoryScreen';
import SelfReportScreen from '../screens/SelfReportScreen';
import { palette } from '../theme/palette';
import type { CheckInStackParamList, RootTabParamList } from './types';

const Tab = createBottomTabNavigator<RootTabParamList>();
const CheckInStack = createNativeStackNavigator<CheckInStackParamList>();

const navigationTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: palette.background,
    border: palette.border,
    card: palette.surface,
    primary: palette.primary,
    text: palette.text,
  },
};

function CheckInNavigator() {
  return (
    <CheckInStack.Navigator
      initialRouteName="Disclaimer"
      screenOptions={{
        animation: 'slide_from_right',
        contentStyle: {
          backgroundColor: palette.background,
        },
        headerShadowVisible: false,
        headerStyle: {
          backgroundColor: palette.background,
        },
        headerTintColor: palette.primaryDeep,
        headerTitleStyle: {
          color: palette.text,
          fontWeight: '700',
        },
      }}>
      <CheckInStack.Screen
        component={DisclaimerSafetyScreen}
        name="Disclaimer"
        options={{ title: 'Disclaimer & Safety' }}
      />
      <CheckInStack.Screen component={CaptureScreen} name="Capture" options={{ title: 'Capture' }} />
      <CheckInStack.Screen
        component={SelfReportScreen}
        name="SelfReport"
        options={{ title: 'Self-Report' }}
      />
      <CheckInStack.Screen
        component={ResultsAdvisoryScreen}
        name="Results"
        options={{ title: 'Results & Advisory' }}
      />
    </CheckInStack.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer theme={navigationTheme}>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: false,
          tabBarActiveTintColor: palette.primary,
          tabBarInactiveTintColor: '#6F8187',
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '700',
          },
          tabBarStyle: {
            backgroundColor: palette.surface,
            borderTopColor: palette.border,
            height: 74,
            paddingBottom: 10,
            paddingTop: 10,
          },
          tabBarIcon: ({ color, size }) => {
            const iconName = route.name === 'Home' ? 'home-outline' : 'pulse-outline';
            return <Ionicons color={color} name={iconName} size={size} />;
          },
        })}>
        <Tab.Screen component={HomeDashboardScreen} name="Home" />
        <Tab.Screen
          component={CheckInNavigator}
          name="CheckIn"
          options={{ title: 'Check-In' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
