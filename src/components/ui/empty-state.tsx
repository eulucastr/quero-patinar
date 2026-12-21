import Ionicons, { type IoniconsIconName } from '@react-native-vector-icons/ionicons';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { radius, spacing, useAppTheme } from '@/theme';

type Props = {
  icon: IoniconsIconName;
  title: string;
  description: string;
};

export function EmptyState({ icon, title, description }: Props) {
  const { colors } = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.iconCircle, { backgroundColor: colors.accent }]}>
        <Ionicons name={icon} size={40} color={colors.onAccent} />
      </View>
      <AppText variant="title">{title}</AppText>
      <AppText color="textMuted" style={styles.description}>
        {description}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
  },
  iconCircle: {
    width: 88,
    height: 88,
    marginBottom: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  description: {
    textAlign: 'center',
  },
});
