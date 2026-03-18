import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  View,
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
  const lift = useRef(new Animated.Value(0)).current;

  const pressIn = () => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 0.97,
        useNativeDriver: true,
        speed: 24,
        bounciness: 8,
      }),
      Animated.timing(lift, {
        duration: 180,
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
        speed: 20,
        bounciness: 8,
      }),
      Animated.timing(lift, {
        duration: 180,
        toValue: 0,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const textColor = isPrimary
    ? paletteText.primary
    : isSecondary
      ? theme.colors.accent
      : theme.colors.primary;
  const translateY = lift.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -2],
  });

  return (
    <Animated.View
      style={[
        styles.wrapper,
        {
          transform: [{ scale }, { translateY }],
        },
        style,
      ]}>
      <Pressable
        accessibilityRole="button"
        disabled={disabled || loading}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        style={({ pressed }) => [
          styles.base,
          {
            backgroundColor: isPrimary
              ? theme.colors.primary
              : isSecondary
                ? 'transparent'
                : theme.colors.surface,
            borderColor: isSecondary ? theme.colors.accent : theme.colors.surfaceBorder,
            opacity: pressed || disabled ? 0.9 : 1,
            shadowColor: isPrimary ? theme.colors.primary : theme.colors.accent,
          },
          isSecondary ? styles.outline : styles.filled,
        ]}>
        <View
          pointerEvents="none"
          style={[
            styles.innerBorder,
            {
              borderColor: isPrimary
                ? 'rgba(255,255,255,0.15)'
                : isSecondary
                  ? 'rgba(193,140,93,0.25)'
                  : theme.colors.line,
            },
          ]}
        />
        <Text
          style={[
            styles.label,
            {
              color: textColor,
              fontFamily: theme.fonts.body,
            },
          ]}>
          {label}
        </Text>
        {loading ? <ActivityIndicator color={textColor} size="small" /> : null}
      </Pressable>
    </Animated.View>
  );
}

const paletteText = {
  primary: '#F3F4F1',
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
  },
  base: {
    alignItems: 'center',
    borderRadius: 999,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    minHeight: 56,
    overflow: 'hidden',
    paddingHorizontal: 24,
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.16,
    shadowRadius: 22,
  },
  filled: {},
  outline: {
    borderWidth: 2,
  },
  innerBorder: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 999,
    borderWidth: 1,
    margin: 6,
  },
  label: {
    fontSize: 16,
    fontWeight: '800',
  },
});
