import { StyleSheet, View } from 'react-native';

import { ThemeSelector } from '@/components/theme-selector';
import { EmptyState } from '@/components/ui/empty-state';
import { spacing, useAppTheme } from '@/theme';

export default function PerfilScreen() {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <EmptyState
        icon="person"
        title="Seu perfil"
        description="Em breve: seus patins, modalidades e cidade."
      />
      <View style={styles.settings}>
        <ThemeSelector />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  settings: {
    padding: spacing.md,
  },
});
