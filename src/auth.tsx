// ---------------------------------------------------------------------------
// auth — unified identity for the whole app (Fishes ledger + Live Play)
//
// One account, one login. Token persisted in localStorage; restored on every
// page load and validated against /api/auth/me. The first user to register
// is bootstrapped server-side as the app admin (is_app_admin = true) and
// sees the management surfaces (manual entry, settlements, deletes, merges).
// ---------------------------------------------------------------------------

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api, tokenStore } from './services/api';

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  mobile?: string;
  is_app_admin: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  isAdmin: boolean;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (name: string, username: string, password: string, mobile?: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Hydrate session from stored token, if any.
  useEffect(() => {
    const t = tokenStore.get();
    if (!t) {
      setLoading(false);
      return;
    }
    api<{ user: AuthUser }>('/api/auth/me')
      .then((r) => setUser(r.user))
      .catch(() => {
        // Token stale or DB offline — wipe and stay logged out.
        tokenStore.clear();
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const r = await api<{ user: AuthUser; token: string }>('/api/auth/login', {
      method: 'POST',
      body: { username, password },
      auth: false,
    });
    tokenStore.set(r.token);
    setUser(r.user);
  }, []);

  const register = useCallback(
    async (name: string, username: string, password: string, mobile?: string) => {
      const r = await api<{ user: AuthUser; token: string }>('/api/auth/register', {
        method: 'POST',
        body: { name, username, password, mobile },
        auth: false,
      });
      tokenStore.set(r.token);
      setUser(r.user);
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await api('/api/auth/logout', { method: 'POST' });
    } catch {
      /* ignore — we still clear locally */
    }
    tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAdmin: !!user?.is_app_admin, loading, login, register, logout }),
    [user, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
