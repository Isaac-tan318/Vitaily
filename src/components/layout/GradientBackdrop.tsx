import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, StyleSheet, View, useColorScheme } from 'react-native';

import { createTheme } from '../../theme/tokens';

type GradientBackdropProps = React.PropsWithChildren<{
  withParticles?: boolean;
}>;

export default function GradientBackdrop({
  children,
  withParticles = true,
}: GradientBackdropProps) {
  const theme = createTheme(useColorScheme());
  const drift = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(drift, {
          duration: 8000,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          duration: 8000,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          duration: 9000,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          duration: 9000,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [breathe, drift]);

  const particles = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        id: index,
        left: 18 + ((index * 31) % 300),
        top: 40 + ((index * 59) % 620),
        size: 3 + (index % 3) * 2,
      })),
    [],
  );

  const translateY = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-10, 14],
  });

  const translateX = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 10],
  });
  const primaryScale = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1.08],
  });
  const accentScale = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [1.06, 0.9],
  });
  const sweepX = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-180, 220],
  });
  const sweepOpacity = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [0.12, 0.22],
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={theme.gradients.screen} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={[
          theme.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.55)',
          'transparent',
          'transparent',
        ]}
        end={{ x: 0.78, y: 0.9 }}
        start={{ x: 0.1, y: 0.02 }}
        style={StyleSheet.absoluteFill}
      />

      <Animated.View
        style={[
          styles.orb,
          styles.orbPrimary,
          {
            backgroundColor: theme.colors.primary,
            opacity: theme.isDark ? 0.25 : 0.14,
            transform: [{ translateX }, { translateY }, { scale: primaryScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.orb,
          styles.orbAccent,
          {
            backgroundColor: theme.colors.accent,
            opacity: theme.isDark ? 0.18 : 0.12,
            transform: [
              { translateX: Animated.multiply(translateX, -0.7) },
              { translateY },
              { scale: accentScale },
            ],
          },
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.lightSweep,
          {
            opacity: sweepOpacity,
            transform: [{ translateX: sweepX }, { rotate: '18deg' }],
          },
        ]}>
        <LinearGradient
          colors={[
            'rgba(255,255,255,0)',
            theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.32)',
            'rgba(255,255,255,0)',
          ]}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <BlurView experimentalBlurMethod="dimezisBlurView" intensity={28} style={StyleSheet.absoluteFill} />

      {withParticles &&
        particles.map((particle) => (
          <View
            key={particle.id}
            style={[
              styles.particle,
              {
                backgroundColor: theme.isDark ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.42)',
                height: particle.size,
                left: particle.left,
                top: particle.top,
                width: particle.size,
              },
            ]}
          />
        ))}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  orb: {
    borderRadius: 999,
    height: 280,
    position: 'absolute',
    width: 280,
  },
  orbPrimary: {
    left: -70,
    top: 90,
  },
  orbAccent: {
    bottom: 80,
    right: -50,
  },
  lightSweep: {
    height: '135%',
    left: -220,
    position: 'absolute',
    top: -140,
    width: 180,
  },
  particle: {
    borderRadius: 999,
    position: 'absolute',
  },
});
