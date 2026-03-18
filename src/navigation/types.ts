import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Onboarding: undefined;
  Consent: undefined;
  Survey: undefined;
};

export type CheckInStackParamList = {
  CheckInIntro: undefined;
  VideoCapture: undefined;
  VoiceCapture: undefined;
  SelfReport: undefined;
  Processing: {
    checkInId: string;
  };
  Results: {
    checkInId: string;
  };
};

export type RootTabParamList = {
  Home: undefined;
  CheckIn: NavigatorScreenParams<CheckInStackParamList> | undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<RootTabParamList>;
};
