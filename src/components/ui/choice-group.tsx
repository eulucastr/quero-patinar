import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, spacing, useAppTheme } from '@/theme';

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  selected: readonly T[];
  onPress: (value: T) => void;
  multiple?: boolean;
  error?: string;
};

export function ChoiceGroup<T extends string>({
  label,
  options,
  selected,
  onPress,
  multiple = false,
  error,
}: Props<T>) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.group}>
      <AppText variant="label">{label}</AppText>
      <View style={styles.options}>
        {options.map((option) => {
          const checked = selected.includes(option.value);
          return (
            <Pressable
              key={option.value}
              accessibilityRole={multiple ? 'checkbox' : 'radio'}
              accessibilityState={{ checked }}
              onPress={() => onPress(option.value)}
              style={[
                styles.option,
                {
                  backgroundColor: checked ? colors.primary : colors.surface,
                  borderColor: checked ? colors.primary : colors.border,
                },
              ]}>
              <AppText variant="label" color={checked ? 'onPrimary' : 'text'}>
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {!!error && (
        <AppText variant="label" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: spacing.xs,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
});
