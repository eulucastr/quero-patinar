import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, useAppTheme } from '@/theme';

/** Iniciais da pessoa em um círculo, enquanto não há foto de perfil. */
export function Avatar({ name, size = 44 }: { name: string; size?: number }) {
  const { colors } = useAppTheme();
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : '']
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

  return (
    <View
      style={[
        styles.circle,
        { width: size, height: size, backgroundColor: colors.accent, borderColor: colors.surface },
      ]}>
      <AppText color="onAccent" style={{ fontSize: size / 3, lineHeight: size / 2 }}>
        {initials}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderRadius: radius.pill,
  },
});
