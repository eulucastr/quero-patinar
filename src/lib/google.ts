import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { supabase } from '@/lib/supabase';

/**
 * Abre o login do Google em uma janela do navegador dentro do app.
 * O endereço de retorno precisa estar liberado no Supabase (Authentication > URL Configuration).
 */
export async function signInWithGoogle() {
  if (!supabase) return;

  const redirectTo = Linking.createURL('auth/callback');
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  if (result.type !== 'success') return; // a pessoa fechou a janela

  // O Supabase devolve os tokens depois do # do endereço.
  const params = new URLSearchParams(result.url.split('#')[1] ?? '');
  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (!access_token || !refresh_token) throw new Error('Login sem sessão');

  const session = await supabase.auth.setSession({ access_token, refresh_token });
  if (session.error) throw session.error;
}
