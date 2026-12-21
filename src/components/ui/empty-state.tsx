import Ionicons, { type IoniconsIconName } from '@react-native-vector-icons/ionicons';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, spacing, useAppTheme } from '@/theme';

type Props = {
  icon: IoniconsIconName;
  title: string;
  description: string;
  children?: ReactNode;
  tone?: 'accent' | 'event';
};

export function EmptyState({ icon, title, description, children, tone = 'accent' }: Props) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.iconCircle, { backgroundColor: colors[tone] }]}>
        <Ionicons name={icon} size={40} color={tone === 'event' ? colors.onEvent : colors.onAccent} />
      </View>
      <AppText variant="title">{title}</AppText>
      <AppText color="textMuted" style={styles.description}>
        {description}
      </AppText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  iconCircle: {
    width: 88,
    height: 88,
    marginBottom: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  description: {
    textAlign: 'center',
  },
});
