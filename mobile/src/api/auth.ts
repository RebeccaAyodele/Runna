import { apiRequest } from '@/api/client';
import type { AuthTokenResponse, SignUpResponse, UserDto } from '@/types/api';

export function signUp(payload: {
  fullName: string;
  schoolEmail: string;
  matricNumber: string;
  password: string;
  phone?: string;
}): Promise<SignUpResponse> {
  return apiRequest<SignUpResponse>('/auth/signup', {
    method: 'POST',
    body: payload,
  });
}

export function login(payload: {
  schoolEmail: string;
  password: string;
}): Promise<AuthTokenResponse> {
  return apiRequest<AuthTokenResponse>('/auth/login', {
    method: 'POST',
    body: payload,
  });
}

export function verifyEmail(payload: {
  schoolEmail: string;
  code: string;
}): Promise<AuthTokenResponse> {
  return apiRequest<AuthTokenResponse>('/auth/verify-email', {
    method: 'POST',
    body: payload,
  });
}

export function resendVerification(payload: {
  schoolEmail: string;
}): Promise<void> {
  return apiRequest<void>('/auth/resend-verification', {
    method: 'POST',
    body: payload,
  });
}

export function forgotPassword(payload: {
  schoolEmail: string;
}): Promise<void> {
  return apiRequest<void>('/auth/forgot-password', {
    method: 'POST',
    body: payload,
  });
}

export function resetPassword(payload: {
  schoolEmail: string;
  code: string;
  password: string;
}): Promise<AuthTokenResponse> {
  return apiRequest<AuthTokenResponse>('/auth/reset-password', {
    method: 'POST',
    body: payload,
  });
}

export async function getCurrentUser(token?: string): Promise<UserDto> {
  const data = await apiRequest<{ user: UserDto }>('/auth/me', {
    method: 'GET',
    token,
    authenticated: true,
  });
  return data.user;
}
