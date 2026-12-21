import Ionicons from '@react-native-vector-icons/ionicons';
import { Image, StyleSheet, View } from 'react-native';

import { radius, useAppTheme } from '@/theme';

type Props = {
  kind: 'spot' | 'group';
  uri?: string | null;
  selected?: boolean;
};

/**
 * Pino do mapa: a foto com um anel da cor do tipo e um selo com o ícone.
 * Usa a Image do React Native, que aparece em marcadores no Android.
 */
export function MapPin({ kind, uri, selected = false }: Props) {
  const { colors } = useAppTheme();
  const color = colors[kind];
  const onColor = kind === 'spot' ? colors.onSpot : colors.onGroup;
  const icon = kind === 'spot' ? 'location' : 'people';
  const size = selected ? 60 : 48;

  return (
    <View style={styles.container}>
      <View style={[styles.circle, { width: size, height: size, backgroundColor: color }]}>
        {uri ? (
          <Image source={{ uri }} style={styles.image} />
        ) : (
          <Ionicons name={icon} size={size / 2} color={onColor} />
        )}
      </View>
      {uri && (
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Ionicons name={icon} size={11} color={onColor} />
        </View>
      )}
      <View style={[styles.pointer, { borderTopColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    borderRadius: radius.pill,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    borderRadius: radius.pill,
  },
  pointer: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
