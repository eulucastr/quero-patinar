import Ionicons from '@react-native-vector-icons/ionicons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { SlideInDown } from 'react-native-reanimated';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { radius, spacing, useAppTheme } from '@/theme';

type Props = {
  kind: 'spot' | 'group';
  title: string;
  subtitle: string;
  image?: ReactNode;
  onClose: () => void;
  children: ReactNode;
};

/** Detalhes do pino escolhido, subindo da base do mapa. */
export function MapSheet({ kind, title, subtitle, image, onClose, children }: Props) {
  const { colors } = useAppTheme();

  return (
    <Animated.View entering={SlideInDown.duration(250)}>
      <Card>
        <View style={styles.header}>
          {image}
          <View style={styles.titles}>
            <View style={[styles.tag, { backgroundColor: colors[kind] }]}>
              <AppText variant="label" color={kind === 'spot' ? 'onSpot' : 'onGroup'}>
                {kind === 'spot' ? 'Pico' : 'Grupo'}
              </AppText>
            </View>
            <AppText variant="subtitle">{title}</AppText>
            {!!subtitle && (
              <AppText variant="label" color="textMuted">
                {subtitle}
              </AppText>
            )}
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fechar"
            hitSlop={8}
            onPress={onClose}
            style={[styles.close, { backgroundColor: colors.accent }]}>
            <Ionicons name="close" size={18} color={colors.onAccent} />
          </Pressable>
        </View>
        {children}
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  titles: {
    flex: 1,
    gap: spacing.xs,
  },
  tag: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  close: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
