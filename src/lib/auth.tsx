import type { Session } from '@supabase/supabase-js';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { fetchProfile, type Profile } from '@/lib/profile';
import { supabase } from '@/lib/supabase';

type Auth = {
  status: 'loading' | 'ready' | 'error';
  session: Session | null;
  profile: Profile | null;
  reload: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = use(AuthContext);
  if (!auth) throw new Error('useAuth precisa estar dentro de AuthProvider');
  return auth;
}

type Loaded = { userId: string; profile: Profile | null; failed: boolean };

async function load(userId: string): Promise<Loaded> {
  try {
    return { userId, profile: await fetchProfile(userId), failed: false };
  } catch {
    return { userId, profile: null, failed: true };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  // undefined enquanto a sessão salva no aparelho ainda não foi lida.
  const [session, setSession] = useState<Session | null | undefined>(supabase ? undefined : null);
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const userId = session?.user.id;

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    load(userId).then((result) => {
      if (active) setLoaded(result);
    });
    return () => {
      active = false;
    };
  }, [userId]);

  const reload = useCallback(async () => {
    if (userId) setLoaded(await load(userId));
  }, [userId]);

  const signOut = useCallback(async () => {
    await supabase?.auth.signOut();
  }, []);

  // Só vale o perfil carregado para a pessoa que está logada agora.
  const current = userId && loaded?.userId === userId ? loaded : null;
  const status =
    session === undefined || (userId && !current)
      ? 'loading'
      : current?.failed
        ? 'error'
        : 'ready';

  return (
    <AuthContext
      value={{
        status,
        session: session ?? null,
        profile: current?.profile ?? null,
        reload,
        signOut,
      }}>
      {children}
    </AuthContext>
  );
}
