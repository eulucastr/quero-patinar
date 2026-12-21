import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, spacing, useAppTheme } from '@/theme';

export function Chip({ label }: { label: string }) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.chip, { borderColor: colors.border }]}>
      <AppText variant="label" color="tint">
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
});
