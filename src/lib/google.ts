import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

/**
 * Abre o login do Google em uma janela do navegador dentro do app.
 * O endereço de retorno precisa estar liberado no Supabase (Authentication > URL Configuration).
 */
// Diagnóstico no terminal do Expo, só em desenvolvimento. Nunca registrar os tokens.
function log(...parts: string[]) {
  if (__DEV__) console.log('[google]', ...parts);
}

export async function signInWithGoogle() {
  if (!supabase) return;

  const redirectTo = Linking.createURL('auth/callback');
  log('endereço de retorno:', redirectTo);
  log('ambiente:', Platform.OS, Constants.executionEnvironment, Constants.expoGoConfig ? 'com Expo Go config' : 'sem Expo Go config');
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: { redirectTo, skipBrowserRedirect: true },
  });
  if (error) throw error;

  const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
  log('resultado do navegador:', result.type);
  if (result.type !== 'success') return; // a pessoa fechou a janela

  // O Supabase devolve os tokens depois do # do endereço.
  const params = new URLSearchParams(result.url.split('#')[1] ?? '');
  const query = new URLSearchParams(result.url.split('#')[0].split('?')[1] ?? '');
  const failure = params.get('error_description') ?? query.get('error_description');
  if (failure) {
    log('o Supabase respondeu com erro:', failure);
    throw new Error(failure);
  }

  const access_token = params.get('access_token');
  const refresh_token = params.get('refresh_token');
  if (!access_token || !refresh_token) throw new Error('Login sem sessão');

  const session = await supabase.auth.setSession({ access_token, refresh_token });
  if (session.error) {
    log('erro ao abrir a sessão:', session.error.message);
    throw session.error;
  }
  log('login concluído');
}
