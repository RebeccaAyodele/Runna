import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';

import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaShadows,
  RunnaSpacing,
} from '@/constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';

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

  const containerStyle = [
    styles.base,
    variant === 'primary' && styles.primary,
    variant === 'secondary' && styles.secondary,
    variant === 'outline' && styles.outline,
    variant === 'danger' && styles.danger,
    variant === 'ghost' && styles.ghost,
    isDisabled && styles.disabled,
    style,
  ];

  const textStyle = [
    styles.text,
    (variant === 'outline' || variant === 'ghost') && styles.textDark,
    variant === 'secondary' && styles.textWhite,
    variant === 'primary' && styles.textWhite,
    variant === 'danger' && styles.textWhite,
  ];

  const spinnerColor =
    variant === 'outline' || variant === 'ghost' ? RunnaColors.ink : '#ffffff';

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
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
  );
}

const styles = StyleSheet.create({
  base: {
    height: 50,
    borderRadius: RunnaRadii.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: RunnaSpacing.lg,
  },
  primary: {
    backgroundColor: RunnaColors.coral,
    ...RunnaShadows.buttonCoral,
  },
  secondary: {
    backgroundColor: RunnaColors.blue,
  },
  outline: {
    backgroundColor: RunnaColors.surface,
    borderWidth: 1,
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
    opacity: 0.88,
    transform: [{ scale: 0.99 }],
  },
  text: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 15,
  },
  textWhite: {
    color: '#ffffff',
  },
  textDark: {
    color: RunnaColors.ink,
  },
});
