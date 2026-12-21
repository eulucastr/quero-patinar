import { Tabs } from 'expo-router/js-tabs';

import { FloatingTabBar } from '@/components/floating-tab-bar';
import { typography, useAppTheme } from '@/theme';

export default function TabLayout() {
  const { colors } = useAppTheme();

  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerTitleAlign: 'center',
        headerTitleStyle: typography.subtitle,
        headerShadowVisible: false,
        headerStyle: { backgroundColor: colors.background },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Mapa', headerShown: false }} />
      <Tabs.Screen name="comunidade" options={{ title: 'Comunidade' }} />
      <Tabs.Screen name="eventos" options={{ title: 'Eventos' }} />
      <Tabs.Screen name="moderacao" options={{ title: 'Moderação' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil', headerShown: false }} />
    </Tabs>
  );
}
