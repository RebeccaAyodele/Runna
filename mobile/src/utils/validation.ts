import { z } from 'zod';

export const SCHOOL_EMAIL_DOMAINS = ['oauife.edu.ng', 'student.oauife.edu.ng'] as const;
export const MIN_PASSWORD_LENGTH = 8;
export const VERIFICATION_CODE_LENGTH = 6;
export const MIN_TASK_PRICE = 100;
export const MAX_TASK_PRICE = 100_000;
export const MAX_PROOF_PHOTO_BYTES = 10 * 1024 * 1024; // 10 MB

const MATRIC_REGEX = /^[A-Za-z0-9/_-]{3,30}$/;
const OTP_REGEX = /^\d{6}$/;

export function isValidSchoolEmail(value: string): boolean {
  const trimmed = value.trim().toLowerCase();
  const atIndex = trimmed.lastIndexOf('@');
  if (atIndex <= 0) return false;
  const domain = trimmed.slice(atIndex + 1);
  return (SCHOOL_EMAIL_DOMAINS as readonly string[]).includes(domain);
}

export function parsePriceInput(raw: string): number {
  const cleaned = raw.replace(/[₦,\s]/g, '');
  return Number(cleaned);
}

export const signInSchema = z.object({
  schoolEmail: z
    .string()
    .trim()
    .min(1, 'Enter your OAU email address')
    .refine(isValidSchoolEmail, 'Use your @oauife.edu.ng or @student.oauife.edu.ng email'),
  password: z.string().min(1, 'Enter your password'),
});

export type SignInFormValues = z.infer<typeof signInSchema>;

export const signUpSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(3, 'Enter your full name (at least 3 characters)')
    .refine((val) => val.includes(' '), 'Include both your first and last name'),
  matricNumber: z
    .string()
    .trim()
    .min(3, 'Enter your matric number')
    .regex(MATRIC_REGEX, 'Enter a valid matric number (e.g. CSC/2019/001)'),
  schoolEmail: z
    .string()
    .trim()
    .min(1, 'Enter your OAU email address')
    .refine(isValidSchoolEmail, 'Use your @oauife.edu.ng or @student.oauife.edu.ng email'),
  phone: z.string().trim().optional(),
  password: z
    .string()
    .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`),
});

export type SignUpFormValues = z.infer<typeof signUpSchema>;

export const verifyEmailSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(OTP_REGEX, `Enter the ${VERIFICATION_CODE_LENGTH}-digit code`),
});

export type VerifyEmailFormValues = z.infer<typeof verifyEmailSchema>;

export const forgotPasswordSchema = z.object({
  schoolEmail: z
    .string()
    .trim()
    .min(1, 'Enter your OAU email address')
    .refine(isValidSchoolEmail, 'Use your @oauife.edu.ng or @student.oauife.edu.ng email'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(OTP_REGEX, `Enter the ${VERIFICATION_CODE_LENGTH}-digit code`),
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`),
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(6, 'Title must be at least 6 characters')
    .max(100, 'Title must be 100 characters or fewer'),
  description: z
    .string()
    .trim()
    .min(15, 'Describe what needs to be done (at least 15 characters)')
    .max(1000, 'Description must be 1000 characters or fewer'),
  locationName: z
    .string()
    .trim()
    .min(2, 'Enter a pickup or campus location')
    .max(100, 'Location must be 100 characters or fewer'),
  proofRequirement: z
    .string()
    .trim()
    .min(5, 'Specify what counts as proof (at least 5 characters)')
    .max(200, 'Proof requirement must be 200 characters or fewer'),
  taskPrice: z
    .string()
    .trim()
    .min(1, 'Enter a task fee in Naira')
    .refine((val) => {
      const num = parsePriceInput(val);
      return Number.isInteger(num) && num >= MIN_TASK_PRICE && num <= MAX_TASK_PRICE;
    }, `Fee must be a whole number between ₦${MIN_TASK_PRICE} and ₦${MAX_TASK_PRICE.toLocaleString('en-US')}`),
});

export type CreateTaskFormValues = z.infer<typeof createTaskSchema>;
