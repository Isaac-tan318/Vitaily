import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle, useColorScheme } from 'react-native';

import { createTheme } from '../../theme/tokens';

type GlassPanelProps = React.PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}>;

export default function GlassPanel({ children, intensity = 42, style }: GlassPanelProps) {
  const theme = createTheme(useColorScheme());

  return (
    <View
      style={[
        styles.outer,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.surfaceBorder,
          shadowColor: theme.colors.shadow,
        },
        style,
      ]}>
      <BlurView experimentalBlurMethod="dimezisBlurView" intensity={intensity} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={[
          theme.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.66)',
          theme.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.16)',
          'rgba(255,255,255,0)',
        ]}
        end={{ x: 0.88, y: 1 }}
        pointerEvents="none"
        start={{ x: 0.04, y: 0 }}
        style={styles.refraction}
      />
      <View
        pointerEvents="none"
        style={[
          styles.edgeGlow,
          {
            backgroundColor: theme.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.35)',
          },
        ]}
      />
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: 30,
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: {
      width: 0,
      height: 20,
    },
    shadowOpacity: 0.16,
    shadowRadius: 32,
  },
  inner: {
    padding: 20,
  },
  refraction: {
    ...StyleSheet.absoluteFillObject,
  },
  edgeGlow: {
    borderRadius: 999,
    height: 120,
    left: 20,
    opacity: 0.5,
    position: 'absolute',
    right: 20,
    top: -86,
  },
});
