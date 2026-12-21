import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { radius, spacing, useAppTheme } from '@/theme';
import { getThemePreference, saveThemePreference, type ThemePreference } from '@/theme/preference';

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Escuro' },
  { value: 'system', label: 'Sistema' },
];

export function ThemeSelector() {
  const { colors } = useAppTheme();
  const [preference, setPreference] = useState(getThemePreference);

  return (
    <Card>
      <AppText variant="subtitle">Aparência</AppText>
      <View style={styles.options} accessibilityRole="radiogroup">
        {OPTIONS.map(({ value, label }) => {
          const selected = value === preference;
          return (
            <Pressable
              key={value}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => {
                setPreference(value);
                saveThemePreference(value);
              }}
              style={[
                styles.option,
                {
                  backgroundColor: selected ? colors.primary : 'transparent',
                  borderColor: selected ? colors.primary : colors.border,
                },
              ]}>
              <AppText variant="label" color={selected ? 'onPrimary' : 'text'}>
                {label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  options: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  option: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: radius.pill,
  },
});
