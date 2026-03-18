import { Platform } from 'react-native';
import type { ColorSchemeName, ViewStyle } from 'react-native';

export const palette = {
  background: '#FDFCF8',
  foreground: '#2C2C24',
  primary: '#5D7052',
  primaryForeground: '#F3F4F1',
  secondary: '#C18C5D',
  secondaryForeground: '#FFFFFF',
  accent: '#E6DCCD',
  accentForeground: '#4A4A40',
  muted: '#F0EBE5',
  mutedForeground: '#78786C',
  border: '#DED8CF',
  destructive: '#A85448',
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
  blob: 44,
  pill: 999,
};

const fonts = {
  heading: Platform.select({ ios: 'Georgia', android: 'serif', default: 'serif' }),
  body: Platform.select({ ios: 'Avenir Next', android: 'sans-serif', default: 'sans-serif' }),
};

type OrganicShapeSet = {
  shell: ViewStyle;
  cardA: ViewStyle;
  cardB: ViewStyle;
  cardC: ViewStyle;
  cardD: ViewStyle;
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
    grain: string;
  };
  gradients: {
    screen: readonly [string, string, ...string[]];
    hero: readonly [string, string, ...string[]];
    button: readonly [string, string, ...string[]];
    chartGlow: readonly [string, string, ...string[]];
  };
  spacing: typeof spacing;
  radius: typeof radius;
  fonts: typeof fonts;
  shapes: OrganicShapeSet;
};

export function createTheme(colorScheme: ColorSchemeName): VitailyTheme {
  const isDark = colorScheme === 'dark';

  return {
    isDark,
    colors: {
      background: isDark ? '#171813' : palette.background,
      backgroundSecondary: isDark ? '#201F1A' : palette.muted,
      text: isDark ? '#F2EFE6' : palette.foreground,
      textMuted: isDark ? '#C5BDAF' : palette.mutedForeground,
      textSoft: isDark ? '#979080' : '#938A7D',
      surface: isDark ? 'rgba(42, 43, 35, 0.78)' : 'rgba(255, 252, 247, 0.78)',
      surfaceStrong: isDark ? 'rgba(31, 33, 26, 0.94)' : '#FEFEFA',
      surfaceBorder: isDark ? 'rgba(130, 124, 110, 0.38)' : 'rgba(222, 216, 207, 0.92)',
      line: isDark ? 'rgba(255, 245, 227, 0.08)' : 'rgba(120, 114, 98, 0.12)',
      primary: isDark ? '#839476' : palette.primary,
      primaryStrong: isDark ? '#6D7F61' : '#4E6147',
      accent: palette.secondary,
      accentSoft: isDark ? '#6C5948' : palette.accent,
      success: isDark ? '#9AB994' : '#6D8A67',
      warning: isDark ? '#D3A06F' : palette.secondary,
      heartRate: isDark ? '#C38275' : palette.destructive,
      breathingRate: isDark ? '#A1BC98' : '#7C9570',
      fatigue: isDark ? '#D7BC83' : '#C7A96B',
      stress: isDark ? '#CE9A8E' : '#B67B6B',
      shadow: isDark ? '#090908' : '#6F665C',
      grain: isDark ? 'rgba(255, 249, 238, 0.08)' : 'rgba(92, 84, 69, 0.08)',
    },
    gradients: {
      screen: isDark
        ? (['#171813', '#1F201A', '#23261F'] as const)
        : (['#FDFCF8', '#F4EFE7', '#EDE4D7'] as const),
      hero: isDark
        ? (['rgba(131,148,118,0.2)', 'rgba(193,140,93,0.15)', 'rgba(255,249,238,0.04)'] as const)
        : (['rgba(93,112,82,0.18)', 'rgba(193,140,93,0.16)', 'rgba(230,220,205,0.4)'] as const),
      button: isDark
        ? (['#748668', '#839476'] as const)
        : (['#4E6147', '#5D7052'] as const),
      chartGlow: isDark
        ? (['rgba(193,140,93,0.2)', 'rgba(131,148,118,0.08)'] as const)
        : (['rgba(193,140,93,0.18)', 'rgba(93,112,82,0.08)'] as const),
    },
    spacing,
    radius,
    fonts,
    shapes: {
      shell: {
        borderTopLeftRadius: 38,
        borderTopRightRadius: 54,
        borderBottomLeftRadius: 28,
        borderBottomRightRadius: 44,
      },
      cardA: {
        borderTopLeftRadius: 42,
        borderTopRightRadius: 28,
        borderBottomLeftRadius: 34,
        borderBottomRightRadius: 50,
      },
      cardB: {
        borderTopLeftRadius: 28,
        borderTopRightRadius: 46,
        borderBottomLeftRadius: 50,
        borderBottomRightRadius: 24,
      },
      cardC: {
        borderTopLeftRadius: 50,
        borderTopRightRadius: 30,
        borderBottomLeftRadius: 26,
        borderBottomRightRadius: 42,
      },
      cardD: {
        borderTopLeftRadius: 32,
        borderTopRightRadius: 52,
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 28,
      },
    },
  };
}
