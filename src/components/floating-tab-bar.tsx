import Ionicons, { type IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { TAB_BAR_HEIGHT } from '@/lib/use-tab-bar-space';
import { radius, shadow, spacing, useAppTheme, type Colors } from '@/theme';

type Tab = {
  label: string;
  icon: IoniconsIconName;
  /** Cor do ícone quando a aba está aberta. */
  highlight?: keyof Colors;
};

const TABS: Record<string, Tab> = {
  index: { label: 'Mapa', icon: 'map' },
  comunidade: { label: 'Comunidade', icon: 'people', highlight: 'group' },
  eventos: { label: 'Eventos', icon: 'calendar', highlight: 'event' },
  moderacao: { label: 'Moderação', icon: 'shield-checkmark' },
  perfil: { label: 'Perfil', icon: 'person' },
};

export function FloatingTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useAppTheme();
  const { profile, isAdmin } = useAuth();
  const [adding, setAdding] = useState(false);

  // No escuro a barra continua escura, um pouco mais clara que o fundo.
  const barColor = isDark ? colors.accent : colors.primary;

  function add(path: '/novo-pico' | '/novo-grupo') {
    setAdding(false);
    router.push(path);
  }

  return (
    <View
      style={[styles.container, { bottom: Math.max(insets.bottom, 12) }]}
      pointerEvents="box-none">
      <View style={[styles.bar, shadow, { backgroundColor: barColor }]}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab || (route.name === 'moderacao' && !isAdmin)) return null;
          const focused = state.index === index;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: focused }}
              hitSlop={6}
              style={[styles.item, focused && styles.focused]}
              onPress={() => {
                const event = emitter.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigateToTab(route.key);
                }
              }}>
              <Ionicons
                name={tab.icon}
                size={22}
                color={focused ? (tab.highlight ? colors[tab.highlight] : '#111114') : '#FFFFFF'}
              />
              {focused && (
                <AppText variant="label" style={styles.focusedLabel} numberOfLines={1}>
                  {tab.label}
                </AppText>
              )}
            </Pressable>
          );
        })}
      </View>

      {profile && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Adicionar"
          onPress={() => setAdding(true)}
          style={[styles.add, shadow, { backgroundColor: barColor }]}>
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </Pressable>
      )}

      <BottomSheet visible={adding} title="O que vamos criar?" onClose={() => setAdding(false)}>
        <AppText color="textMuted">Coloque no mapa para a galera achar.</AppText>
        <Button label="Novo pico" variant="spot" onPress={() => add('/novo-pico')} />
        <Button label="Novo grupo" variant="group" onPress={() => add('/novo-grupo')} />
      </BottomSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  bar: {
    flex: 1,
    height: TAB_BAR_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  item: {
    height: 44,
    minWidth: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    borderRadius: radius.pill,
  },
  focused: {
    flexShrink: 1,
    paddingHorizontal: 12,
    // O item aberto é sempre uma pílula clara sobre a barra escura.
    backgroundColor: '#FFFFFF',
  },
  focusedLabel: {
    flexShrink: 1,
    color: '#111114',
  },
  add: {
    width: TAB_BAR_HEIGHT,
    height: TAB_BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
