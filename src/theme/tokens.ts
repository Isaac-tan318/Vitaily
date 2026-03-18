import type { ColorSchemeName } from 'react-native';

export const palette = {
  crimsonViolet: {
    50: '#fde8f5',
    100: '#f7d6ea',
    200: '#efb8d6',
    300: '#dc8fbe',
    400: '#c65b9e',
    500: '#a8377c',
    600: '#84245f',
    700: '#651748',
    800: '#430b30',
    900: '#210316',
  },
  royalPlum: {
    50: '#fee7f8',
    100: '#fad2ef',
    200: '#f2abd6',
    300: '#e17ab4',
    400: '#cc4f91',
    500: '#a92c6f',
    600: '#7f1a51',
    700: '#5a0f39',
    800: '#390824',
    900: '#22011a',
  },
  blushPop: {
    50: '#f9ebf4',
    100: '#f0d9e7',
    200: '#e6bdd3',
    300: '#d893b3',
    400: '#c86690',
    500: '#a84570',
    600: '#7d2d52',
    700: '#571d39',
    800: '#361124',
    900: '#1c0814',
  },
  powderPetal: ['#F5E8E0', '#EFDAD8', '#E5C7C6'],
  almondCream: {
    200: '#ffe2c4',
    300: '#ffd4ae',
    400: '#ffc790',
    500: '#ffb56b',
  },
};

const spacing = {
  xs: 6,
  sm: 10,
  md: 16,
  lg: 20,
  xl: 28,
  xxl: 36,
};

const radius = {
  md: 18,
  lg: 24,
  xl: 30,
  pill: 999,
};

export type VitailyTheme = {
  isDark: boolean;
  colors: {
    background: string;
    backgroundSecondary: string;
    text: string;
    textMuted: string;
    textSoft: string;
    surface: string;
    surfaceStrong: string;
    surfaceBorder: string;
    line: string;
    primary: string;
    primaryStrong: string;
    accent: string;
    accentSoft: string;
    success: string;
    warning: string;
    heartRate: string;
    breathingRate: string;
    fatigue: string;
    stress: string;
    shadow: string;
  };
  gradients: {
    screen: readonly [string, string, ...string[]];
    hero: readonly [string, string, ...string[]];
    button: readonly [string, string, ...string[]];
    chartGlow: readonly [string, string, ...string[]];
  };
  spacing: typeof spacing;
  radius: typeof radius;
};

export function createTheme(colorScheme: ColorSchemeName): VitailyTheme {
  const isDark = colorScheme === 'dark';

  return {
    isDark,
    colors: {
      background: isDark ? '#120611' : '#fcf6fb',
      backgroundSecondary: isDark ? '#210316' : '#f6e7f4',
      text: isDark ? '#fff7fb' : '#1f0c18',
      textMuted: isDark ? '#cfb7c9' : '#5a4052',
      textSoft: isDark ? '#a98da0' : '#826777',
      surface: isDark ? 'rgba(55, 16, 42, 0.55)' : 'rgba(255, 255, 255, 0.55)',
      surfaceStrong: isDark ? 'rgba(75, 22, 58, 0.76)' : 'rgba(255, 255, 255, 0.82)',
      surfaceBorder: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(86, 24, 63, 0.11)',
      line: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(58, 13, 40, 0.08)',
      primary: palette.royalPlum[500],
      primaryStrong: palette.royalPlum[600],
      accent: palette.almondCream[500],
      accentSoft: palette.almondCream[300],
      success: '#79d5b0',
      warning: '#ffb86e',
      heartRate: '#ff8c8c',
      breathingRate: '#8fd9ff',
      fatigue: '#ffcc8f',
      stress: '#ff9ac5',
      shadow: isDark ? '#000000' : '#6b2e59',
    },
    gradients: {
      screen: isDark
        ? (['#120611', '#210316', '#2d0820', '#1a061a'] as const)
        : (['#fff7fb', '#fde8f5', '#f7d6ea', '#f5edf3'] as const),
      hero: isDark
        ? (['rgba(169,44,111,0.95)', 'rgba(127,26,81,0.85)', 'rgba(34,1,26,0.95)'] as const)
        : (['rgba(255,214,236,0.85)', 'rgba(255,199,144,0.55)', 'rgba(220,143,190,0.6)'] as const),
      button: [palette.royalPlum[500], palette.royalPlum[600]] as const,
      chartGlow: ['rgba(255,181,107,0.28)', 'rgba(169,44,111,0.12)'] as const,
    },
    spacing,
    radius,
  };
}
