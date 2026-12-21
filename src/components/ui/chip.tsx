import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, spacing, useAppTheme, type Colors } from '@/theme';

type Props = {
  label: string;
  /** Com `onPress`, o chip vira um filtro selecionável. */
  onPress?: () => void;
  selected?: boolean;
  tone?: 'primary' | 'spot' | 'group' | 'event';
};

const FOREGROUND = {
  primary: 'onPrimary',
  spot: 'onSpot',
  group: 'onGroup',
  event: 'onEvent',
} as const satisfies Record<string, keyof Colors>;

export function Chip({ label, onPress, selected = false, tone = 'primary' }: Props) {
  const { colors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected }}
      disabled={!onPress}
      onPress={onPress}
      hitSlop={6}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors[tone] : colors.surface,
          borderColor: selected ? colors[tone] : colors.border,
        },
      ]}>
      <AppText variant="label" color={selected ? FOREGROUND[tone] : 'text'}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
  },
});
