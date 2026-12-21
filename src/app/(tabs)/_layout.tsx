import Ionicons, { type IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { Tabs } from 'expo-router/js-tabs';
import type { ColorValue } from 'react-native';

import { useAuth } from '@/lib/auth';
import { fonts, typography, useAppTheme } from '@/theme';

function tabIcon(active: IoniconsIconName, inactive: IoniconsIconName) {
  return function TabIcon({ focused, color }: { focused: boolean; color: ColorValue }) {
    return <Ionicons name={focused ? active : inactive} size={24} color={color} />;
  };
}

export default function TabLayout() {
  const { colors } = useAppTheme();
  const { isAdmin } = useAuth();

  return (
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
        name="comunidade"
        options={{ title: 'Comunidade', tabBarIcon: tabIcon('people', 'people-outline') }}
      />
      <Tabs.Screen
        name="eventos"
        options={{ title: 'Eventos', tabBarIcon: tabIcon('calendar', 'calendar-outline') }}
      />
      <Tabs.Screen
        name="moderacao"
        options={{
          title: 'Moderação',
          tabBarIcon: tabIcon('shield-checkmark', 'shield-checkmark-outline'),
          // Só aparece para quem administra. O banco confere a permissão de qualquer forma.
          href: isAdmin ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: tabIcon('person', 'person-outline') }}
      />
    </Tabs>
  );
}
