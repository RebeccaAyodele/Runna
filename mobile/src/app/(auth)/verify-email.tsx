import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';

import { resendVerification, verifyEmail } from '@/api/auth';
import { useAuth } from '@/auth/AuthContext';
import { AuthScreenShell } from '@/components/AuthScreenShell';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { OtpInput } from '@/components/ui/OtpInput';
import { RunnaSpacing } from '@/constants/theme';
import { triggerSuccessHaptic } from '@/utils/haptics';
import {
  isValidSchoolEmail,
  VERIFICATION_CODE_LENGTH,
  verifyEmailSchema,
  type VerifyEmailFormValues,
} from '@/utils/validation';

const RESEND_COOLDOWN_SEC = 45;

export default function VerifyEmailScreen() {
  const { email } = useLocalSearchParams<{ email?: string }>();
  const { signInWithToken } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SEC);

  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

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
      triggerSuccessHaptic();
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
    if (cooldown > 0) return;
    setServerError(null);
    setInfoMessage(null);
    setResending(true);

    try {
      await resendVerification({ schoolEmail: normalizedEmail });
      setInfoMessage('A fresh 6-digit verification code has been sent.');
      setCooldown(RESEND_COOLDOWN_SEC);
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
      subtitle={`Enter the 6-digit verification code sent to ${normalizedEmail}.`}
      progressPct={100}
      showMascot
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
            onChangeText={(next) => {
              onChange(next);
              if (next.length === VERIFICATION_CODE_LENGTH && !isSubmitting) {
                void onSubmit();
              }
            }}
            error={errors.code?.message}
          />
        )}
      />

      <View style={styles.actions}>
        <Button title="Verify email" onPress={onSubmit} loading={isSubmitting} />
        <Button
          title={cooldown > 0 ? `Resend code (${cooldown}s)` : 'Resend code'}
          variant="outline"
          onPress={() => void handleResend()}
          loading={resending}
          disabled={isSubmitting || cooldown > 0}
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
