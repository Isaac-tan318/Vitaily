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
          duration: 9000,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(drift, {
          duration: 9000,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          duration: 11000,
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          duration: 11000,
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, [breathe, drift]);

  const specks = useMemo(
    () =>
      Array.from({ length: 84 }, (_, index) => ({
        id: index,
        left: 8 + ((index * 37) % 360),
        top: 18 + ((index * 53) % 760),
        size: (index % 3) + 1,
        opacity: 0.06 + (index % 4) * 0.01,
      })),
    [],
  );

  const translateY = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-12, 18],
  });
  const translateX = drift.interpolate({
    inputRange: [0, 1],
    outputRange: [-8, 12],
  });
  const primaryScale = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [0.94, 1.08],
  });
  const secondaryScale = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [1.06, 0.92],
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={theme.gradients.screen} style={StyleSheet.absoluteFill} />

      <Animated.View
        style={[
          styles.blob,
          styles.blobPrimary,
          theme.shapes.cardA,
          {
            backgroundColor: theme.isDark ? 'rgba(131,148,118,0.16)' : 'rgba(93,112,82,0.14)',
            transform: [{ translateX }, { translateY }, { scale: primaryScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.blob,
          styles.blobSecondary,
          theme.shapes.cardC,
          {
            backgroundColor: theme.isDark ? 'rgba(193,140,93,0.14)' : 'rgba(193,140,93,0.16)',
            transform: [
              { translateX: Animated.multiply(translateX, -0.6) },
              { translateY: Animated.multiply(translateY, 0.7) },
              { scale: secondaryScale },
            ],
          },
        ]}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.wash,
          {
            opacity: theme.isDark ? 0.16 : 0.24,
            transform: [{ translateX: Animated.multiply(translateX, 0.8) }, { rotate: '-14deg' }],
          },
        ]}>
        <LinearGradient colors={theme.gradients.hero} style={StyleSheet.absoluteFill} />
      </Animated.View>

      {withParticles
        ? specks.map((speck) => (
            <View
              key={speck.id}
              style={[
                styles.speck,
                {
                  backgroundColor: theme.colors.grain,
                  height: speck.size,
                  left: speck.left,
                  opacity: speck.opacity,
                  top: speck.top,
                  width: speck.size,
                },
              ]}
            />
          ))
        : null}

      <View
        pointerEvents="none"
        style={[
          styles.paperVeil,
          {
            backgroundColor: theme.isDark ? 'rgba(12, 13, 10, 0.12)' : 'rgba(255, 253, 247, 0.28)',
          },
        ]}
      />

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  blob: {
    position: 'absolute',
  },
  blobPrimary: {
    height: 260,
    left: -70,
    top: 76,
    width: 240,
  },
  blobSecondary: {
    bottom: 112,
    height: 300,
    right: -90,
    width: 250,
  },
  wash: {
    height: '120%',
    left: -90,
    position: 'absolute',
    top: 120,
    width: '130%',
  },
  speck: {
    borderRadius: 999,
    position: 'absolute',
  },
  paperVeil: {
    ...StyleSheet.absoluteFillObject,
  },
});
