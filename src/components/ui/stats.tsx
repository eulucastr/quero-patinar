import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { useAppTheme, type Colors } from '@/theme';

type Item = { label: string; value: string; tone?: keyof Colors };

/** Linha de números, com um traço da cor do tipo acima de cada um. */
export function Stats({ items }: { items: Item[] }) {
  const { colors } = useAppTheme();

  return (
    <Card style={styles.row}>
      {items.map(({ label, value, tone = 'border' }) => (
        <View key={label} style={styles.item}>
          <View style={[styles.mark, { backgroundColor: colors[tone] }]} />
          <AppText variant="subtitle" style={styles.center} numberOfLines={1} adjustsFontSizeToFit>
            {value}
          </AppText>
          <AppText variant="label" color="textMuted">
            {label}
          </AppText>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
  },
  item: {
    flex: 1,
    alignItems: 'center',
  },
  mark: {
    width: 24,
    height: 4,
    marginBottom: 6,
    borderRadius: 2,
  },
  center: {
    textAlign: 'center',
  },
});
