import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { forgotPassword, resetPassword } from '@/api/auth';
import { useAuth } from '@/auth/AuthContext';
import { AuthScreenShell } from '@/components/AuthScreenShell';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { OtpInput } from '@/components/ui/OtpInput';
import { TextField } from '@/components/ui/TextField';
import { RunnaSpacing } from '@/constants/theme';
import {
  isValidSchoolEmail,
  resetPasswordSchema,
  type ResetPasswordFormValues,
} from '@/utils/validation';

export default function ResetPasswordScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const { signInWithToken } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  const {
    control,
    handleSubmit,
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

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    setInfoMessage(null);

    try {
      const result = await resetPassword({
        schoolEmail: normalizedEmail,
        code: values.code.trim(),
        password: values.password,
      });
      await signInWithToken(result.token, result.user);
    } catch (error) {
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
      title="Set a new password"
      subtitle={`Enter the 6-digit code sent to ${normalizedEmail} and choose a new password.`}
      showBack
    >
      <FormAlert message={serverError} tone="error" />
      <FormAlert message={infoMessage} tone="success" />

      <Controller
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

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="New password"
            placeholder="At least 8 characters"
            isPassword
            autoCapitalize="none"
            autoComplete="new-password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="Confirm new password"
            placeholder="Re-enter your new password"
            isPassword
            autoCapitalize="none"
            autoComplete="new-password"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.confirmPassword?.message}
          />
        )}
      />

      <View style={styles.actions}>
        <Button title="Reset password" onPress={onSubmit} loading={isSubmitting} />
        <Button
          title="Resend code"
          variant="outline"
          onPress={() => void handleResend()}
          loading={resending}
          disabled={isSubmitting}
        />
      </View>
    </AuthScreenShell>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: RunnaSpacing.sm,
    marginTop: RunnaSpacing.xs,
  },
});
