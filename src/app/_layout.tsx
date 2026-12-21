import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Stack } from 'expo-router/js-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { AuthProvider, useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import { typography, useAppTheme } from '@/theme';
import { applyThemePreference, getThemePreference } from '@/theme/preference';

SplashScreen.preventAutoHideAsync();
applyThemePreference(getThemePreference());

export default function RootLayout() {
  const { isDark, colors } = useAppTheme();
  const [loaded, error] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  if (!loaded && !error) return null;

  const baseTheme = isDark ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...baseTheme,
    colors: {
      ...baseTheme.colors,
      primary: colors.tint,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
    },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </ThemeProvider>
  );
}

function RootNavigator() {
  const { status, session, profile, isAdmin, reload, signOut } = useAuth();
  const { colors } = useAppTheme();

  useEffect(() => {
    if (status !== 'loading') SplashScreen.hideAsync();
  }, [status]);

  if (status === 'loading') return null;

  if (status === 'error') {
    return (
      <EmptyState
        icon="cloud-offline"
        title="Não foi possível carregar"
        description="Confira sua internet e tente de novo.">
        <Button label="Tentar de novo" onPress={reload} />
        <Button label="Sair" variant="accent" onPress={signOut} />
      </EmptyState>
    );
  }

  // Sem o .env preenchido não há login, e o app abre direto.
  const signedOut = !!supabase && !session;
  const needsProfile = !!session && !profile;

  return (
    <Stack
      screenOptions={{
        headerTitleAlign: 'center',
        headerTitleStyle: typography.subtitle,
        headerStyle: { backgroundColor: colors.background, elevation: 0, shadowOpacity: 0 },
        headerBackButtonDisplayMode: 'minimal',
      }}>
      <Stack.Protected guard={!signedOut && !needsProfile}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={!!profile}>
        <Stack.Screen name="editar-perfil" options={{ title: 'Editar perfil' }} />
      </Stack.Protected>
      <Stack.Protected guard={!!profile}>
        <Stack.Screen name="grupo/[id]" options={{ title: 'Grupo' }} />
        <Stack.Screen name="novo-pico" options={{ title: 'Novo pico' }} />
        <Stack.Screen name="novo-grupo" options={{ title: 'Novo grupo' }} />
        <Stack.Screen name="editar-grupo" options={{ title: 'Editar grupo' }} />
      </Stack.Protected>
      <Stack.Protected guard={isAdmin}>
        <Stack.Screen name="revisao" options={{ title: 'Detalhes' }} />
      </Stack.Protected>
      <Stack.Protected guard={signedOut}>
        <Stack.Screen name="entrar" options={{ headerShown: false }} />
      </Stack.Protected>
      <Stack.Protected guard={needsProfile}>
        <Stack.Screen name="completar-perfil" options={{ title: 'Complete seu perfil' }} />
      </Stack.Protected>
    </Stack>
  );
}
