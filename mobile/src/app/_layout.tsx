import {
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  InstrumentSans_400Regular,
  InstrumentSans_500Medium,
  InstrumentSans_600SemiBold,
  InstrumentSans_700Bold,
} from '@expo-google-fonts/instrument-sans';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import * as Notifications from 'expo-notifications';
import { type Href, Slot, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { AnimatedPip } from '@/components/AnimatedPip';
import { OfflineBanner } from '@/components/OfflineBanner';
import { RunnaColors } from '@/constants/theme';
import { usePublicProfile } from '@/hooks/useProfile';
import {
  configureNotificationBehavior,
  extractTaskIdFromNotification,
  registerPushNotificationsIfPossible,
  syncActiveRunNotification,
} from '@/utils/notifications';
import { persistQueryCache, restoreQueryCache } from '@/utils/queryCache';

configureNotificationBehavior();

SplashScreen.preventAutoHideAsync().catch(() => {});

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
      gcTime: 1000 * 60 * 60 * 24,
    },
  },
});

function RootNavigator({ appReady }: { appReady: boolean }) {
  const { status, user } = useAuth();
  const segments = useSegments();
  const router = useRouter();
  const profileQuery = usePublicProfile(
    status === 'authenticated' ? user?.id : undefined
  );

  useEffect(() => {
    if (status === 'authenticated') {
      void registerPushNotificationsIfPossible();
    }
  }, [status]);

  useEffect(() => {
    if (status !== 'authenticated') {
      void syncActiveRunNotification(null);
      return;
    }
    const activeRun =
      profileQuery.data?.completed.find(
        (t) => t.status === 'claimed' || t.status === 'in_progress'
      ) ?? null;
    void syncActiveRunNotification(activeRun);
  }, [status, profileQuery.data?.completed]);

  useEffect(() => {
    if (status !== 'authenticated') return;

    Notifications.getLastNotificationResponseAsync()
      .then((response) => {
        const taskId = extractTaskIdFromNotification(response);
        if (taskId) {
          router.push(`/(app)/tasks/${taskId}` as Href);
        }
      })
      .catch(() => {});

    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const taskId = extractTaskIdFromNotification(response);
        if (taskId) {
          router.push(`/(app)/tasks/${taskId}` as Href);
        }
      }
    );

    return () => sub.remove();
  }, [status, router]);

  useEffect(() => {
    if (status === 'loading') return;

    const inAuthGroup = segments[0] === '(auth)';
    if (status === 'unauthenticated' && !inAuthGroup) {
      router.replace('/(auth)/welcome');
    } else if (status === 'authenticated' && inAuthGroup) {
      router.replace('/(app)/(tabs)/explore');
    }
  }, [status, segments, router]);

  useEffect(() => {
    if (appReady && status !== 'loading') {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [appReady, status]);

  if (status === 'loading') {
    return (
      <View style={styles.splashHold}>
        <AnimatedPip size={170} variant="wave" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <OfflineBanner />
      <Slot />
    </View>
  );
}

export default function RootLayout() {
  const [cacheReady, setCacheReady] = useState(false);
  const [fontsLoaded] = useFonts({
    BricolageGrotesque_700Bold,
    BricolageGrotesque_800ExtraBold,
    InstrumentSans_400Regular,
    InstrumentSans_500Medium,
    InstrumentSans_600SemiBold,
    InstrumentSans_700Bold,
  });

  useEffect(() => {
    let active = true;
    restoreQueryCache(queryClient).finally(() => {
      if (active) setCacheReady(true);
    });

    const sub = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background' || nextState === 'inactive') {
        void persistQueryCache(queryClient);
      }
    });

    return () => {
      active = false;
      sub.remove();
    };
  }, []);

  const appReady = fontsLoaded && cacheReady;
  if (!appReady) {
    return (
      <View style={styles.splashHold}>
        <AnimatedPip size={170} variant="wave" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <StatusBar style="dark" />
          <RootNavigator appReady={appReady} />
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: RunnaColors.paper,
  },
  splashHold: {
    flex: 1,
    backgroundColor: RunnaColors.sky,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
