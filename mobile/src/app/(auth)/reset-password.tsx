import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, type TextInput, View } from 'react-native';

import { forgotPassword, resetPassword } from '@/api/auth';
import { ApiError } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { AuthScreenShell } from '@/components/AuthScreenShell';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { OtpInput } from '@/components/ui/OtpInput';
import { TextField } from '@/components/ui/TextField';
import { RunnaSpacing } from '@/constants/theme';
import { triggerSuccessHaptic } from '@/utils/haptics';
import {
  isValidSchoolEmail,
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/utils/validation';

export default function ResetPasswordScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const { signInWithToken } = useAuth();
  const [step, setStep] = useState<1 | 2>(1);
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const confirmPasswordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      code: '',
      password: '',
      confirmPassword: '',
    },
  });

  if (!normalizedEmail || !isValidSchoolEmail(normalizedEmail)) {
    return <Redirect href="/(auth)/forgot-password" />;
  }

  const handleContinue = async () => {
    setServerError(null);
    setInfoMessage(null);
    const ok = await trigger('code');
    if (ok) {
      setStep(2);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    setInfoMessage(null);

    try {
      const result = await resetPassword({
        schoolEmail: normalizedEmail,
        code: values.code.trim(),
        password: values.password,
      });
      triggerSuccessHaptic();
      await signInWithToken(result.token, result.user);
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.code === 'INVALID_OR_EXPIRED_CODE' || error.code === 'INVALID_CODE_FORMAT')
      ) {
        setStep(1);
      }
      setServerError(
        error instanceof Error
          ? error.message
          : 'Unable to reset password. Check your code and try again.'
      );
    }
  });

  const handleResend = async () => {
    setServerError(null);
    setInfoMessage(null);
    setResending(true);

    try {
      await forgotPassword({ schoolEmail: normalizedEmail });
      setInfoMessage('A new reset code has been sent to your email.');
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : 'Unable to resend code right now.'
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <AuthScreenShell
      title={step === 1 ? 'Check your email' : 'Set a new password'}
      subtitle={
        step === 1
          ? `Enter the 6-digit reset code sent to ${normalizedEmail}.`
          : 'Choose a strong password you haven’t used before.'
      }
      progressPct={step === 1 ? 65 : 100}
      showMascot={step === 1}
      showBack
      onBack={step === 2 ? () => setStep(1) : undefined}
    >
      <FormAlert message={serverError} tone="error" />
      <FormAlert message={infoMessage} tone="success" />

      {step === 1 ? (
        <>
          <Controller
            key="code"
            control={control}
            name="code"
            render={({ field: { onChange, value } }) => (
              <OtpInput
                value={value}
                onChangeText={onChange}
                error={errors.code?.message}
              />
            )}
          />

          <View style={styles.actions}>
            <Button title="Continue" onPress={() => void handleContinue()} />
            <Button
              title="Resend code"
              variant="outline"
              onPress={() => void handleResend()}
              loading={resending}
            />
          </View>
        </>
      ) : (
        <>
          <Controller
            key="password"
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                key="new-password-input"
                label="New password"
                placeholder="At least 8 characters"
                isPassword
                autoCapitalize="none"
                autoComplete="new-password"
                returnKeyType="next"
                onSubmitEditing={() => confirmPasswordRef.current?.focus()}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
              />
            )}
          />

          <Controller
            key="confirmPassword"
            control={control}
            name="confirmPassword"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                key="confirm-password-input"
                ref={confirmPasswordRef}
                label="Confirm new password"
                placeholder="Re-enter your new password"
                isPassword
                autoCapitalize="none"
                autoComplete="new-password"
                returnKeyType="done"
                onSubmitEditing={() => void onSubmit()}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          <Button
            title="Reset password"
            onPress={onSubmit}
            loading={isSubmitting}
          />
        </>
      )}
    </AuthScreenShell>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: RunnaSpacing.sm,
    marginTop: RunnaSpacing.xs,
  },
});
