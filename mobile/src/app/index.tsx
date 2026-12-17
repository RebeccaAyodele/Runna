import { Redirect } from 'expo-router';

import { useAuth } from '@/auth/AuthContext';
import { LoadingState } from '@/components/ui/ScreenStates';

export default function Index() {
  const { status } = useAuth();

  if (status === 'loading') {
    return <LoadingState label="Starting Runna…" />;
  }

  if (status === 'authenticated') {
    return <Redirect href="/(app)/(tabs)/explore" />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}
