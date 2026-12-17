import { useQuery } from '@tanstack/react-query';

import { getPublicProfile } from '@/api/users';

export const profileKeys = {
  all: ['profile'] as const,
  detail: (userId: string) => [...profileKeys.all, userId] as const,
};

export function usePublicProfile(userId: string | undefined) {
  return useQuery({
    queryKey: profileKeys.detail(userId ?? ''),
    queryFn: () => getPublicProfile(userId!, 30),
    enabled: Boolean(userId),
  });
}
