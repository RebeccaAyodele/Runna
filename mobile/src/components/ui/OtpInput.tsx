import { type ComponentRef, useRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  RunnaColors,
  RunnaFonts,
  RunnaRadii,
  RunnaSpacing,
} from '@/constants/theme';
import { VERIFICATION_CODE_LENGTH } from '@/utils/validation';

interface OtpInputProps {
  value: string;
  onChangeText: (code: string) => void;
  error?: string;
}

export function OtpInput({ value, onChangeText, error }: OtpInputProps) {
  const inputRef = useRef<ComponentRef<typeof TextInput>>(null);
  const digits = value.replace(/\D/g, '').slice(0, VERIFICATION_CODE_LENGTH);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>6-digit verification code</Text>
      <Pressable
        onPress={() => inputRef.current?.focus()}
        style={styles.boxesRow}
        accessibilityLabel="Enter 6-digit verification code"
      >
        {Array.from({ length: VERIFICATION_CODE_LENGTH }).map((_, index) => {
          const char = digits[index] ?? '';
          const isActive = index === digits.length && digits.length < VERIFICATION_CODE_LENGTH;
          return (
            <View
              key={index}
              style={[
                styles.box,
                isActive && styles.boxActive,
                Boolean(error) && styles.boxError,
              ]}
            >
              <Text style={styles.digit}>{char}</Text>
            </View>
          );
        })}
      </Pressable>
      <TextInput
        ref={inputRef}
        value={digits}
        onChangeText={(text) =>
          onChangeText(text.replace(/\D/g, '').slice(0, VERIFICATION_CODE_LENGTH))
        }
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={VERIFICATION_CODE_LENGTH}
        style={styles.hiddenInput}
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  label: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13,
    color: RunnaColors.ink,
  },
  boxesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: RunnaSpacing.sm,
  },
  box: {
    flex: 1,
    height: 52,
    borderRadius: RunnaRadii.md,
    borderWidth: 1,
    borderColor: RunnaColors.outlineStrong,
    backgroundColor: RunnaColors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: {
    borderColor: RunnaColors.blue,
    borderWidth: 1.5,
  },
  boxError: {
    borderColor: RunnaColors.danger,
  },
  digit: {
    fontFamily: RunnaFonts.heading,
    fontSize: 22,
    color: RunnaColors.ink,
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    height: 1,
    width: 1,
  },
  errorText: {
    fontFamily: RunnaFonts.bodyMedium,
    fontSize: 12,
    color: RunnaColors.danger,
  },
});
