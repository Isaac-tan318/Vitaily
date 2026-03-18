import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
  useColorScheme,
} from 'react-native';

import { createTheme } from '../../theme/tokens';

type GlowButtonProps = {
  label: string;
  onPress: () => void | Promise<void>;
  variant?: 'primary' | 'secondary' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function GlowButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: GlowButtonProps) {
  const theme = createTheme(useColorScheme());
  const scale = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const sheen = useRef(new Animated.Value(0)).current;

  const pressIn = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 0.98,
        useNativeDriver: true,
        speed: 30,
        bounciness: 8,
      }),
      Animated.timing(glow, {
        duration: 180,
        toValue: 1,
        useNativeDriver: true,
      }),
      Animated.timing(sheen, {
        duration: 420,
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const pressOut = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: true,
        speed: 24,
        bounciness: 10,
      }),
      Animated.timing(glow, {
        duration: 220,
        toValue: 0,
        useNativeDriver: true,
      }),
      Animated.timing(sheen, {
        duration: 0,
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const textColor =
    variant === 'primary' ? '#fffafc' : variant === 'secondary' ? theme.colors.text : theme.colors.textMuted;
  const glowOpacity = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0, variant === 'primary' ? 0.34 : 0.2],
  });
  const glowScale = glow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.96, 1.04],
  });
  const sheenTranslateX = sheen.interpolate({
    inputRange: [0, 1],
    outputRange: [-140, 180],
  });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          transform: [{ scale }],
        },
        style,
      ]}>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.glow,
          {
            backgroundColor: variant === 'primary' ? theme.colors.primary : theme.colors.accent,
            opacity: glowOpacity,
            transform: [{ scale: glowScale }],
          },
        ]}
      />
      <Pressable
        accessibilityRole="button"
        disabled={disabled || loading}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={({ pressed }) => [
          styles.base,
          {
            borderColor: theme.colors.surfaceBorder,
            opacity: pressed || disabled ? 0.92 : 1,
            shadowColor: variant === 'primary' ? theme.colors.primary : theme.colors.shadow,
          },
          variant !== 'ghost' && styles.bordered,
          variant === 'ghost' && styles.ghost,
        ]}>
        {variant === 'secondary' ? (
          <LinearGradient
            colors={[
              theme.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.58)',
              theme.isDark ? 'rgba(95,28,72,0.78)' : 'rgba(255,255,255,0.26)',
            ]}
            style={StyleSheet.absoluteFill}
          />
        ) : null}
        {variant === 'primary' ? (
          <LinearGradient colors={theme.gradients.button} style={StyleSheet.absoluteFill} />
        ) : null}
        {variant === 'ghost' ? (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: theme.isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.24)',
                borderRadius: 999,
              },
            ]}
          />
        ) : null}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.sheen,
            {
              opacity: variant === 'ghost' ? 0 : 0.78,
              transform: [{ translateX: sheenTranslateX }, { rotate: '14deg' }],
            },
          ]}>
          <LinearGradient
            colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.32)', 'rgba(255,255,255,0)']}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
        {loading ? <ActivityIndicator color={textColor} size="small" /> : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  glow: {
    borderRadius: 999,
    bottom: -4,
    left: 18,
    position: 'absolute',
    right: 18,
    top: -4,
  },
  base: {
    alignItems: 'center',
    borderRadius: 999,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    minHeight: 56,
    overflow: 'hidden',
    paddingHorizontal: 22,
  },
  bordered: {
    borderWidth: 1,
    shadowOffset: {
      width: 0,
      height: 18,
    },
    shadowOpacity: 0.18,
    shadowRadius: 24,
  },
  ghost: {
    minHeight: 44,
  },
  sheen: {
    bottom: -12,
    left: -80,
    position: 'absolute',
    top: -12,
    width: 120,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
  },
});
