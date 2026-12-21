import Ionicons from '@react-native-vector-icons/ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, spacing, useAppTheme } from '@/theme';

type Props = {
  kind: 'spot' | 'group';
  marked: boolean;
  error?: string;
  disabled?: boolean;
  onPress: () => void;
};

/** Campo de local do formulário: abre o mapa para marcar o ponto. */
export function LocationRow({ kind, marked, error, disabled, onPress }: Props) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.field}>
      <AppText variant="label">Local no mapa</AppText>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        disabled={disabled}
        style={({ pressed }) => [
          styles.row,
          {
            backgroundColor: colors.accent,
            borderColor: error ? colors.danger : colors.accent,
            opacity: pressed || disabled ? 0.7 : 1,
          },
        ]}>
        <View style={[styles.icon, { backgroundColor: colors[kind] }]}>
          <Ionicons
            name={marked ? 'checkmark' : 'location'}
            size={20}
            color={kind === 'spot' ? colors.onSpot : colors.onGroup}
          />
        </View>
        <AppText style={styles.text}>{marked ? 'Local marcado' : 'Marcar no mapa'}</AppText>
        <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
      </Pressable>
      {!!error && (
        <AppText variant="label" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.sm,
    paddingRight: spacing.md,
    borderWidth: 1,
    borderRadius: radius.md,
  },
  icon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  text: {
    flex: 1,
  },
});
