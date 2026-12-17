import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useRouter } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, type TextInput, View } from 'react-native';

import { login } from '@/api/auth';
import { ApiError } from '@/api/client';
import { useAuth } from '@/auth/AuthContext';
import { AuthScreenShell } from '@/components/AuthScreenShell';
import { Button } from '@/components/ui/Button';
import { FormAlert } from '@/components/ui/FormAlert';
import { TextField } from '@/components/ui/TextField';
import { RunnaColors, RunnaFonts, RunnaSpacing } from '@/constants/theme';
import { triggerSuccessHaptic } from '@/utils/haptics';
import { signInSchema, type SignInFormValues } from '@/utils/validation';

export default function SignInScreen() {
  const router = useRouter();
  const { signInWithToken } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      schoolEmail: '',
      password: '',
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    const schoolEmail = values.schoolEmail.trim().toLowerCase();

    try {
      const result = await login({ schoolEmail, password: values.password });
      triggerSuccessHaptic();
      await signInWithToken(result.token, result.user);
    } catch (error) {
      if (error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED') {
        router.push({
          pathname: '/(auth)/verify-email',
          params: { email: schoolEmail },
        });
        return;
      }
      setServerError(
        error instanceof Error ? error.message : 'Unable to sign in. Please try again.'
      );
    }
  });

  return (
    <AuthScreenShell
      title="Welcome back!"
      subtitle="Sign in with your OAU student email to post or run campus errands."
      showMascot
      footer={
        <View style={styles.footerRow}>
          <Text style={styles.footerText}>New to Runna?</Text>
          <Link href="/(auth)/sign-up" asChild>
            <Pressable hitSlop={8}>
              <Text style={styles.footerLink}>Create an account</Text>
            </Pressable>
          </Link>
        </View>
      }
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
            returnKeyType="next"
            onSubmitEditing={() => passwordRef.current?.focus()}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.schoolEmail?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="password"
        render={({ field: { onChange, onBlur, value } }) => (
          <TextField
            ref={passwordRef}
            label="Password"
            placeholder="Enter your password"
            isPassword
            autoCapitalize="none"
            autoComplete="password"
            returnKeyType="done"
            onSubmitEditing={() => void onSubmit()}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            error={errors.password?.message}
          />
        )}
      />

      <View style={styles.forgotRow}>
        <Link href="/(auth)/forgot-password" asChild>
          <Pressable hitSlop={10}>
            <Text style={styles.forgotLink}>Forgot password?</Text>
          </Pressable>
        </Link>
      </View>

      <Button title="Sign in" onPress={onSubmit} loading={isSubmitting} />
    </AuthScreenShell>
  );
}

const styles = StyleSheet.create({
  forgotRow: {
    alignItems: 'flex-end',
  },
  forgotLink: {
    fontFamily: RunnaFonts.bodySemiBold,
    fontSize: 13.5,
    color: RunnaColors.sky,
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
    fontFamily: RunnaFonts.bodyBold,
    fontSize: 14,
    color: RunnaColors.sky,
  },
});
