import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';

import { forgotPassword } from '@/api/auth';
import { ApiError } from '@/api/client';
import { AuthScreenShell } from '@/components/AuthScreenShell';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { TextField } from '@/components/ui/TextField';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/utils/validation';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { schoolEmail: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const schoolEmail = values.schoolEmail.trim().toLowerCase();

    try {
      await forgotPassword({ schoolEmail });
      router.push({
        pathname: '/(auth)/reset-password',
        params: { email: schoolEmail },
      });
    } catch (error) {
      if (error instanceof ApiError && error.status !== 0 && error.status < 500 && error.status !== 429) {
        router.push({
          pathname: '/(auth)/reset-password',
          params: { email: schoolEmail },
        });
        return;
      }
      setServerError(
        error instanceof Error ? error.message : 'Unable to send reset code.'
      );
    }
  });

  return (
    <AuthScreenShell
      title="Reset your password"
      subtitle="Enter your OAU student email and we’ll send you a 6-digit reset code."
      progressPct={30}
      showMascot
      showBack
    >
      <FormAlert message={serverError} />

      <Controller
        control={control}
        name="schoolEmail"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            label="OAU student email"
            placeholder="name@student.oauife.edu.ng"
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.schoolEmail?.message}
          />
        )}
      />

      <Button title="Send reset code" onPress={onSubmit} loading={isSubmitting} />
    </AuthScreenShell>
  );
}
