import type { Session } from '@supabase/supabase-js';
import { createContext, use, useCallback, useEffect, useState, type ReactNode } from 'react';

import { fetchProfile, type Profile } from '@/lib/profile';
import { supabase } from '@/lib/supabase';

type Auth = {
  status: 'loading' | 'ready' | 'error';
  session: Session | null;
  profile: Profile | null;
  isAdmin: boolean;
  reload: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<Auth | null>(null);

export function useAuth() {
  const auth = use(AuthContext);
  if (!auth) throw new Error('useAuth precisa estar dentro de AuthProvider');
  return auth;
}

type Loaded = { userId: string; profile: Profile | null; isAdmin: boolean; failed: boolean };

// Se a consulta falhar, a pessoa é tratada como usuária comum.
async function fetchIsAdmin() {
  const result = await supabase?.rpc('is_admin');
  return result?.data === true;
}

async function load(userId: string): Promise<Loaded> {
  try {
    const [profile, isAdmin] = await Promise.all([fetchProfile(userId), fetchIsAdmin()]);
    return { userId, profile, isAdmin, failed: false };
  } catch {
    return { userId, profile: null, isAdmin: false, failed: true };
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
        isAdmin: current?.isAdmin ?? false,
        reload,
        signOut,
      }}>
      {children}
    </AuthContext>
  );
}
