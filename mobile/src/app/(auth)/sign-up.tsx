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
      title={step === 1 ? 'Who are you?' : 'Verify your OAU email'}
      subtitle={
        step === 1
          ? 'Step 1 of 2 · Your student identity keeps Runna safe.'
          : 'Step 2 of 2 · We’ll send a 6-digit code to your student email.'
      }
      showBack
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
      {/* 2-Step Progress Bar */}
      <View style={styles.progressRow}>
        <View style={[styles.seg, styles.segActive]} />
        <View style={[styles.seg, step === 2 ? styles.segActive : styles.segIdle]} />
      </View>

      <FormAlert message={serverError} />

      {step === 1 ? (
        <>
          <Controller
            control={control}
            name="fullName"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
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
            control={control}
            name="matricNumber"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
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

          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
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
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <TextField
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
            <Button
              title="Back to step 1"
              variant="outline"
              onPress={() => setStep(1)}
              disabled={isSubmitting}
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
