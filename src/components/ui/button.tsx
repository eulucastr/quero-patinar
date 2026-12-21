import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, spacing, useAppTheme, type Colors } from '@/theme';

// Cor de fundo e cor do texto de cada variação.
const VARIANTS = {
  primary: ['primary', 'onPrimary'],
  accent: ['accent', 'onAccent'],
  spot: ['spot', 'onSpot'],
  group: ['group', 'onGroup'],
  event: ['event', 'onEvent'],
} as const satisfies Record<string, readonly [keyof Colors, keyof Colors]>;

type Props = {
  label: string;
  onPress: () => void;
  variant?: keyof typeof VARIANTS;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean;
};

export function Button({ label, onPress, variant = 'primary', style, disabled }: Props) {
  const { colors } = useAppTheme();
  const [background, foreground] = VARIANTS[variant];

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: colors[background], opacity: pressed || disabled ? 0.7 : 1 },
        style,
      ]}>
      <AppText variant="label" color={foreground} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
  },
  label: {
    fontSize: 15,
  },
});
