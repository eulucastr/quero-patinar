import Ionicons from '@react-native-vector-icons/ionicons';
import { Image, StyleSheet, View } from 'react-native';

import { radius, useAppTheme } from '@/theme';

/** Pino de grupo no mapa. Usa a Image do React Native, que aparece em marcadores no Android. */
export function GroupPin({ uri, selected }: { uri: string | null; selected: boolean }) {
  const { colors } = useAppTheme();

  return (
    <View
      style={[
        styles.pin,
        {
          backgroundColor: colors.primary,
          borderColor: selected ? colors.accent : '#FFFFFF',
        },
      ]}>
      {uri ? (
        <Image source={{ uri }} style={styles.logo} />
      ) : (
        <Ionicons name="people" size={20} color={colors.onPrimary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pin: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderRadius: radius.pill,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
});
