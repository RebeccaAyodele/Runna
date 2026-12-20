import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { getCurrentUser } from '@/api/auth';
import { ApiError, setUnauthorizedListener } from '@/api/client';
import {
  clearStoredToken,
  clearStoredUser,
  getStoredToken,
  getStoredUser,
  setStoredToken,
  setStoredUser,
} from '@/auth/storage';
import type { UserDto } from '@/types/api';
import { clearPushTokenOnSignOut } from '@/utils/notifications';
import { clearQueryCache } from '@/utils/queryCache';

type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated';

interface AuthContextValue {
  status: AuthStatus;
  user: UserDto | null;
  token: string | null;
  sessionError: string | null;
  signInWithToken: (token: string, user: UserDto) => Promise<void>;
  refreshUser: () => Promise<void>;
  retryBootstrap: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [user, setUser] = useState<UserDto | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const signOut = useCallback(async () => {
    await clearPushTokenOnSignOut();
    await clearStoredToken();
    await clearStoredUser();
    await clearQueryCache();
    setToken(null);
    setUser(null);
    setSessionError(null);
    setStatus('unauthenticated');
    queryClient.clear();
  }, [queryClient]);

  const bootstrap = useCallback(async () => {
    setStatus('loading');
    setSessionError(null);

    let storedToken: string | null = null;
    let cachedUser: UserDto | null = null;

    try {
      [storedToken, cachedUser] = await Promise.all([
        getStoredToken(),
        getStoredUser(),
      ]);
      if (!storedToken) {
        setToken(null);
        setUser(null);
        setStatus('unauthenticated');
        return;
      }

      const currentUser = await getCurrentUser(storedToken);
      await setStoredUser(currentUser);
      setToken(storedToken);
      setUser(currentUser);
      setStatus('authenticated');
    } catch (error) {
      if (
        error instanceof ApiError &&
        (error.status === 401 || error.status === 403 || error.status === 404)
      ) {
        await clearStoredToken();
        await clearStoredUser();
        setToken(null);
        setUser(null);
        setStatus('unauthenticated');
        return;
      }

      // Keep user signed in with cached profile if backend is temporarily unreachable
      if (storedToken && cachedUser) {
        setToken(storedToken);
        setUser(cachedUser);
        setStatus('authenticated');
        return;
      }

      const message =
        error instanceof Error
          ? error.message
          : 'Unable to verify your session right now.';
      setSessionError(message);
      setStatus('unauthenticated');
    }
  }, []);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap]);

  useEffect(() => {
    setUnauthorizedListener(() => {
      void signOut();
    });
    return () => setUnauthorizedListener(null);
  }, [signOut]);

  const signInWithToken = useCallback(
    async (newToken: string, newUser: UserDto) => {
      await Promise.all([setStoredToken(newToken), setStoredUser(newUser)]);
      setToken(newToken);
      setUser(newUser);
      setSessionError(null);
      setStatus('authenticated');
    },
    []
  );

  const refreshUser = useCallback(async () => {
    const activeToken = token ?? (await getStoredToken());
    if (!activeToken) return;
    const currentUser = await getCurrentUser(activeToken);
    await setStoredUser(currentUser);
    setUser(currentUser);
  }, [token]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      token,
      sessionError,
      signInWithToken,
      refreshUser,
      retryBootstrap: bootstrap,
      signOut,
    }),
    [status, user, token, sessionError, signInWithToken, refreshUser, bootstrap, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
