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
import { Image } from 'expo-image';
import { Slot, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { OfflineBanner } from '@/components/OfflineBanner';
import { RunnaColors } from '@/constants/theme';
import { persistQueryCache, restoreQueryCache } from '@/utils/queryCache';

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
  const { status } = useAuth();
  const segments = useSegments();
  const router = useRouter();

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
        <Image
          source={require('@/assets/images/pip-wave.png')}
          style={styles.splashMascot}
          contentFit="contain"
        />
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
        <Image
          source={require('@/assets/images/pip-wave.png')}
          style={styles.splashMascot}
          contentFit="contain"
        />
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
  splashMascot: {
    width: 170,
    height: 170,
  },
});
