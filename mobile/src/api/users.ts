import { apiRequest } from '@/api/client';
import type { PublicProfileResponse } from '@/types/api';

export function getPublicProfile(
  userId: string,
  limit = 20
): Promise<PublicProfileResponse> {
  const qs = new URLSearchParams({ limit: String(limit) }).toString();
  return apiRequest<PublicProfileResponse>(
    `/users/${encodeURIComponent(userId)}?${qs}`,
    {
      method: 'GET',
      authenticated: true,
    }
  );
}

export function registerPushToken(token: string): Promise<void> {
  return apiRequest<void>('/users/push-token', {
    method: 'POST',
    authenticated: true,
    body: { token },
  });
}

export function unregisterPushToken(): Promise<void> {
  return apiRequest<void>('/users/push-token', {
    method: 'DELETE',
    authenticated: true,
  });
}
