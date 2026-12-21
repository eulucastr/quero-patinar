import { StyleSheet, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';

import { MapPin } from '@/components/map-pin';
import { useAppTheme } from '@/theme';

type Props = {
  /** null enquanto a região ainda está sendo encontrada. */
  region: Region | null;
  height?: number;
  pin?: 'spot' | 'group';
};

/** Mapa parado, usado como capa de uma tela. */
export function MapHeader({ region, height = 200, pin }: Props) {
  const { colors } = useAppTheme();

  return (
    <View style={{ height, backgroundColor: colors.accent }} pointerEvents="none">
      {region && (
        <MapView
          style={StyleSheet.absoluteFill}
          region={region}
          scrollEnabled={false}
          zoomEnabled={false}
          rotateEnabled={false}
          pitchEnabled={false}
          toolbarEnabled={false}>
          {pin && (
            <Marker coordinate={region} anchor={{ x: 0.5, y: 1 }}>
              <MapPin kind={pin} />
            </Marker>
          )}
        </MapView>
      )}
    </View>
  );
}
