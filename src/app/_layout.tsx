import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import Ionicons, { type IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import type { ColorValue } from 'react-native';

import { fonts, typography, useAppTheme } from '@/theme';
import { applyThemePreference, getThemePreference } from '@/theme/preference';

SplashScreen.preventAutoHideAsync();
applyThemePreference(getThemePreference());

function tabIcon(active: IoniconsIconName, inactive: IoniconsIconName) {
  return function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return <Ionicons name={focused ? active : inactive} size={24} color={color} />;
  };
}

export default function TabLayout() {
  const { isDark, colors } = useAppTheme();
  const [loaded, error] = useFonts({ Nunito_400Regular, Nunito_600SemiBold, Nunito_700Bold });

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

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
      <Tabs
        screenOptions={{
          headerTitleAlign: 'center',
          headerTitleStyle: typography.subtitle,
          tabBarActiveTintColor: colors.tint,
          tabBarInactiveTintColor: colors.textMuted,
          tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12 },
        }}>
        <Tabs.Screen
          name="index"
          options={{ title: 'Mapa', tabBarIcon: tabIcon('map', 'map-outline') }}
        />
        <Tabs.Screen
          name="eventos"
          options={{ title: 'Eventos', tabBarIcon: tabIcon('calendar', 'calendar-outline') }}
        />
        <Tabs.Screen
          name="perfil"
          options={{ title: 'Perfil', tabBarIcon: tabIcon('person', 'person-outline') }}
        />
      </Tabs>
    </ThemeProvider>
  );
}
