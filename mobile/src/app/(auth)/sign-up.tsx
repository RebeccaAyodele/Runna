import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { signUp } from '@/api/auth';
import { AuthScreenShell } from '@/components/AuthScreenShell';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { TextField } from '@/components/ui/TextField';
import { RunnaColors, RunnaFonts, RunnaSpacing } from '@/constants/theme';
import { triggerSelectionHaptic } from '@/utils/haptics';
import { signUpSchema, type SignUpFormValues } from '@/utils/validation';

export default function SignUpScreen() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2>(1);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    control,
    trigger,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      fullName: '',
      matricNumber: '',
      schoolEmail: '',
      phone: '',
      password: '',
    },
  });

  const handleContinue = async () => {
    setServerError(null);
    const ok = await trigger(['fullName', 'matricNumber']);
    if (ok) {
      triggerSelectionHaptic();
      setStep(2);
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const schoolEmail = values.schoolEmail.trim().toLowerCase();

    try {
      await signUp({
        fullName: values.fullName.trim(),
        matricNumber: values.matricNumber.trim().toUpperCase(),
        schoolEmail,
        phone: values.phone?.trim() || undefined,
        password: values.password,
      });

      router.push({
        pathname: '/(auth)/verify-email',
        params: { email: schoolEmail },
      });
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : 'Unable to create your account. Please try again.'
      );
    }
  });

  return (
    <AuthScreenShell
      title={step === 1 ? 'Who are you?' : 'Set up your account'}
      subtitle={
        step === 1
          ? 'Your student identity keeps campus errands safe.'
          : 'We’ll send a 6-digit verification code to your OAU email.'
      }
      progressPct={step === 1 ? 50 : 75}
      showBack
      onBack={step === 2 ? () => setStep(1) : undefined}
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <Link href="/(auth)/sign-in" asChild>
            <Pressable hitSlop={8}>
              <Text style={styles.footerLink}>Sign in</Text>
            </Pressable>
          </Link>
        </View>
      }
    >
      <FormAlert message={serverError} />

      {step === 1 ? (
        <>
          <Controller
            key="fullName"
            control={control}
            name="fullName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                key="fullName-input"
                label="Full name"
                placeholder="Adaeze Okafor"
                autoCapitalize="words"
                autoComplete="name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.fullName?.message}
              />
            )}
          />

          <Controller
            key="matricNumber"
            control={control}
            name="matricNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                key="matricNumber-input"
                label="Matric number"
                placeholder="CSC/2021/042"
                autoCapitalize="characters"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.matricNumber?.message}
              />
            )}
          />

          <Button title="Continue" onPress={() => void handleContinue()} />
        </>
      ) : (
        <>
          <Controller
            key="schoolEmail"
            control={control}
            name="schoolEmail"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                key="schoolEmail-input"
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

          <Controller
            key="phone"
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                key="phone-input"
                label="Phone number (optional)"
                placeholder="08012345678"
                keyboardType="phone-pad"
                autoComplete="tel"
                value={value ?? ''}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.phone?.message}
              />
            )}
          />

          <Controller
            key="password"
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
                key="password-input"
                label="Password"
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

          <View style={styles.actions}>
            <Button
              title="Create account"
              onPress={onSubmit}
              loading={isSubmitting}
            />
          </View>
        </>
      )}
    </AuthScreenShell>
  );
}

const styles = StyleSheet.create({
  progressRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 4,
  },
  seg: {
    flex: 1,
    height: 4,
    borderRadius: 99,
  },
  segActive: {
    backgroundColor: RunnaColors.sky,
  },
  segIdle: {
    backgroundColor: RunnaColors.outline,
  },
  actions: {
    gap: RunnaSpacing.sm,
    marginTop: RunnaSpacing.xs,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: RunnaSpacing.xs,
  },
  footerText: {
    fontFamily: RunnaFonts.body,
    fontSize: 14,
    color: RunnaColors.slate,
  },
  footerLink: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 14,
    color: RunnaColors.sky,
  },
});
