import type { NavigatorScreenParams } from '@react-navigation/native';

export type CheckInStackParamList = {
  Disclaimer: undefined;
  Capture: undefined;
  SelfReport: undefined;
  Results: {
    sleepScore: number;
    stressLevel: number;
  };
};

export type RootTabParamList = {
  Home: undefined;
  CheckIn: NavigatorScreenParams<CheckInStackParamList> | undefined;
};
