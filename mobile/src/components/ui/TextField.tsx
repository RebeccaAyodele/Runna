import { Eye, EyeOff } from 'lucide-react-native';
import { type ComponentRef, type Ref, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';

import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';

interface TextFieldProps extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  isPassword?: boolean;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

export function TextField({
  label,
  error,
  hint,
  isPassword = false,
  ref,
  style,
  multiline,
  ...props
}: TextFieldProps) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(isPassword);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View
        style={[
          styles.inputWrap,
          multiline && styles.inputWrapMultiline,
          focused && styles.inputWrapFocused,
          Boolean(error) && styles.inputWrapError,
        ]}
      >
        <TextInput
          ref={ref}
          placeholderTextColor={RunnaColors.muted}
          secureTextEntry={isPassword ? hidden : false}
          multiline={multiline}
          onFocus={(e) => {
            setFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            props.onBlur?.(e);
          }}
          style={[styles.input, multiline && styles.inputMultiline, style]}
          {...props}
        />
        {isPassword ? (
          <Pressable
            onPress={() => setHidden((prev) => !prev)}
            style={styles.eyeButton}
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={8}
          >
            {hidden ? (
              <Eye size={18} color={RunnaColors.muted} />
            ) : (
              <EyeOff size={18} color={RunnaColors.muted} />
            )}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : hint ? (
        <Text style={styles.hintText}>{hint}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.ink,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: RunnaColors.surface,
    borderWidth: 1.5,
    borderColor: RunnaColors.outlineStrong,
    borderRadius: RunnaRadii.md,
    paddingHorizontal: RunnaSpacing.md,
    minHeight: 50,
  },
  inputWrapMultiline: {
    alignItems: 'flex-start',
    paddingVertical: RunnaSpacing.sm,
    minHeight: 96,
  },
  inputWrapFocused: {
    borderColor: RunnaColors.sky,
  },
  inputWrapError: {
    borderColor: RunnaColors.danger,
  },
  input: {
    flex: 1,
    fontFamily: RunnaFonts.body,
    fontSize: 15,
    color: RunnaColors.ink,
    paddingVertical: 10,
  },
  inputMultiline: {
    textAlignVertical: 'top',
    minHeight: 80,
  },
  eyeButton: {
    paddingLeft: RunnaSpacing.sm,
  },
  errorText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 12,
    color: RunnaColors.danger,
  },
  hintText: {
    fontFamily: RunnaFonts.body,
    fontSize: 12,
    color: RunnaColors.muted,
  },
});
