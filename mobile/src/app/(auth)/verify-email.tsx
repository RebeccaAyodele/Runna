import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { resendVerification, verifyEmail } from '@/api/auth';
import { useAuth } from '@/auth/AuthContext';
import { AuthScreenShell } from '@/components/AuthScreenShell';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { OtpInput } from '@/components/ui/OtpInput';
import { RunnaSpacing } from '@/constants/theme';
import {
  isValidSchoolEmail,
  verifyEmailSchema,
  type VerifyEmailFormValues,
} from '@/utils/validation';

export default function VerifyEmailScreen() {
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
  } = useForm<VerifyEmailFormValues>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: { code: '' },
  });

  if (!normalizedEmail || !isValidSchoolEmail(normalizedEmail)) {
    return <Redirect href="/(auth)/sign-up" />;
  }

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    setInfoMessage(null);

    try {
      const result = await verifyEmail({
        schoolEmail: normalizedEmail,
        code: values.code.trim(),
      });
      await signInWithToken(result.token, result.user);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : 'Invalid or expired code. Please try again.'
      );
    }
  });

  const handleResend = async () => {
    setServerError(null);
    setInfoMessage(null);
    setResending(true);

    try {
      await resendVerification({ schoolEmail: normalizedEmail });
      setInfoMessage('A fresh 6-digit verification code has been sent to your email.');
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
      title="Check your email"
      subtitle={`We sent a 6-digit verification code to ${normalizedEmail}.`}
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

      <View style={styles.actions}>
        <Button title="Verify email" onPress={onSubmit} loading={isSubmitting} />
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
