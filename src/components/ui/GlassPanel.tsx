import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo } from 'react';
import { StyleProp, StyleSheet, View, ViewStyle, useColorScheme } from 'react-native';

import { createTheme } from '../../theme/tokens';

type GlassPanelProps = React.PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  intensity?: number;
}>;

export default function GlassPanel({ children, style }: GlassPanelProps) {
  const theme = createTheme(useColorScheme());
  const flecks = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        id: index,
        left: 18 + ((index * 19) % 250),
        top: 10 + ((index * 17) % 130),
        size: (index % 2) + 1,
      })),
    [],
  );

  return (
    <View
      style={[
        styles.outer,
        theme.shapes.shell,
        {
          backgroundColor: theme.colors.surfaceStrong,
          borderColor: theme.colors.surfaceBorder,
          shadowColor: theme.colors.shadow,
        },
        style,
      ]}>
      <LinearGradient
        colors={[
          theme.isDark ? 'rgba(255,249,238,0.08)' : 'rgba(255,255,255,0.72)',
          theme.isDark ? 'rgba(255,249,238,0.02)' : 'rgba(255,252,247,0.28)',
          'transparent',
        ]}
        end={{ x: 0.96, y: 1 }}
        pointerEvents="none"
        start={{ x: 0.02, y: 0 }}
        style={styles.topLight}
      />
      <View
        pointerEvents="none"
        style={[
          styles.ring,
          {
            borderColor: theme.colors.line,
          },
        ]}
      />
      {flecks.map((fleck) => (
        <View
          key={fleck.id}
          pointerEvents="none"
          style={[
            styles.fleck,
            {
              backgroundColor: theme.colors.grain,
              height: fleck.size,
              left: fleck.left,
              opacity: 0.18,
              top: fleck.top,
              width: fleck.size,
            },
          ]}
        />
      ))}
      <View style={styles.inner}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderWidth: 1,
    overflow: 'hidden',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.15,
    shadowRadius: 24,
  },
  inner: {
    padding: 20,
  },
  topLight: {
    ...StyleSheet.absoluteFillObject,
  },
  ring: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 40,
    borderWidth: 1,
    margin: 8,
    opacity: 0.55,
  },
  fleck: {
    borderRadius: 999,
    position: 'absolute',
  },
});
