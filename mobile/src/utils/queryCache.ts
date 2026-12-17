import AsyncStorage from '@react-native-async-storage/async-storage';
import { dehydrate, hydrate, type QueryClient } from '@tanstack/react-query';

const CACHE_STORAGE_KEY = 'runna_query_cache_v1';
const MAX_CACHE_AGE_MS = 24 * 60 * 60 * 1000; // 24 hours

interface PersistedCachePayload {
  timestamp: number;
  state: ReturnType<typeof dehydrate>;
}

export async function restoreQueryCache(queryClient: QueryClient): Promise<void> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return;

    const parsed = JSON.parse(raw) as PersistedCachePayload;
    if (
      !parsed ||
      typeof parsed.timestamp !== 'number' ||
      Date.now() - parsed.timestamp > MAX_CACHE_AGE_MS
    ) {
      await AsyncStorage.removeItem(CACHE_STORAGE_KEY);
      return;
    }

    hydrate(queryClient, parsed.state);
  } catch {
    // Ignore corrupt cache entries
  }
}

export async function persistQueryCache(queryClient: QueryClient): Promise<void> {
  try {
    const state = dehydrate(queryClient, {
      shouldDehydrateQuery: (query) => query.state.status === 'success',
    });
    const payload: PersistedCachePayload = {
      timestamp: Date.now(),
      state,
    };
    await AsyncStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage write errors
  }
}

export async function clearQueryCache(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CACHE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
