import Ionicons, { type IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, spacing, useAppTheme, type Colors } from '@/theme';

const TONES = {
  neutral: ['accent', 'onAccent'],
  spot: ['spot', 'onSpot'],
  group: ['group', 'onGroup'],
} as const satisfies Record<string, readonly [keyof Colors, keyof Colors]>;

type Props = { label: string; icon: IoniconsIconName; tone?: keyof typeof TONES };

/** Etiqueta com ícone: identifica o tipo ou a situação de um item. */
export function Tag({ label, icon, tone = 'neutral' }: Props) {
  const { colors } = useAppTheme();
  const [background, foreground] = TONES[tone];

  return (
    <View style={[styles.tag, { backgroundColor: colors[background] }]}>
      <Ionicons name={icon} size={13} color={colors[foreground]} />
      <AppText variant="label" color={foreground}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
  },
});
