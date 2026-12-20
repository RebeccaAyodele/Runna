import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import {
  RunnaColors,
  RunnaFonts,
  RunnaShadows,
  RunnaSpacing,
} from '@/constants/theme';
import { triggerLightImpact } from '@/utils/haptics';

export type ButtonVariant = 'primary' | 'coral' | 'secondary' | 'outline' | 'danger' | 'ghost';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  style,
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const containerStyle = [
    styles.base,
    (variant === 'primary' || variant === 'secondary') && styles.primary,
    variant === 'coral' && styles.coral,
    variant === 'outline' && styles.outline,
    variant === 'danger' && styles.danger,
    variant === 'ghost' && styles.ghost,
    isDisabled && styles.disabled,
    style,
  ];

  const isLightSurface = variant === 'outline' || variant === 'ghost';
  const textStyle = [styles.text, isLightSurface ? styles.textDark : styles.textWhite];
  const spinnerColor = isLightSurface ? RunnaColors.ink : '#FFFFFF';

  const handlePress = () => {
    triggerLightImpact();
    onPress();
  };

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        onPressIn={() => {
          if (!isDisabled && !reducedMotion) {
            scale.value = withSpring(0.97, { damping: 18, stiffness: 320 });
          }
        }}
        onPressOut={() => {
          if (!reducedMotion) {
            scale.value = withSpring(1, { damping: 16, stiffness: 280 });
          }
        }}
        disabled={isDisabled}
        android_ripple={{
          color: isLightSurface ? 'rgba(2, 132, 199, 0.12)' : 'rgba(255, 255, 255, 0.2)',
        }}
        style={({ pressed }) => [
          ...containerStyle,
          pressed && !isDisabled && styles.pressed,
        ]}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator size="small" color={spinnerColor} />
        ) : (
          <Text style={textStyle}>{title}</Text>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: RunnaSpacing.xl,
    overflow: 'hidden',
  },
  primary: {
    backgroundColor: RunnaColors.sky,
    ...RunnaShadows.buttonPrimary,
  },
  coral: {
    backgroundColor: RunnaColors.coral,
    ...RunnaShadows.buttonCoral,
  },
  outline: {
    backgroundColor: RunnaColors.surface,
    borderWidth: 1.5,
    borderColor: RunnaColors.outlineStrong,
  },
  danger: {
    backgroundColor: RunnaColors.danger,
  },
  ghost: {
    backgroundColor: 'transparent',
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.92,
  },
  text: {
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 15.5,
  },
  textWhite: {
    color: '#FFFFFF',
  },
  textDark: {
    color: RunnaColors.ink,
  },
});
