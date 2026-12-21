import { StyleSheet, View, type ViewProps } from 'react-native';

import { radius, shadow, spacing, useAppTheme } from '@/theme';

export function Card({ style, ...props }: ViewProps) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.card,
        shadow,
        { backgroundColor: colors.surface, borderColor: colors.border },
        style,
      ]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.sm,
    padding: spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.lg,
  },
});
