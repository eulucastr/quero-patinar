import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';

import { SpotPin } from '@/components/spot-pin';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { SAMPLE_SPOTS } from '@/data/sample-spots';
import { spacing } from '@/theme';

// Região inicial: Rio de Janeiro. O mapa continua livre para todo o Brasil.
const RIO_DE_JANEIRO: Region = {
  latitude: -22.945,
  longitude: -43.2,
  latitudeDelta: 0.18,
  longitudeDelta: 0.18,
};

export default function MapaScreen() {
  const mapRef = useRef<MapView>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = SAMPLE_SPOTS.find((spot) => spot.id === selectedId);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={RIO_DE_JANEIRO}
        onPress={(event) => {
          // No iOS, tocar em um pino também dispara o toque no mapa.
          if (event.nativeEvent.action !== 'marker-press') setSelectedId(null);
        }}>
        {SAMPLE_SPOTS.map((spot) => (
          <Marker
            key={spot.id}
            coordinate={spot}
            anchor={{ x: 0.5, y: 0.5 }}
            onPress={() => setSelectedId(spot.id)}>
            <SpotPin selected={spot.id === selectedId} />
          </Marker>
        ))}
      </MapView>

      <View style={styles.overlay} pointerEvents="box-none">
        <Button
          label="Voltar ao Rio"
          variant="accent"
          style={styles.recenter}
          onPress={() => mapRef.current?.animateToRegion(RIO_DE_JANEIRO)}
        />
        {selected && (
          <Card>
            <AppText variant="subtitle">{selected.name}</AppText>
            <AppText variant="label" color="textMuted">
              Pico de exemplo
            </AppText>
            <View style={styles.chips}>
              {selected.modalities.map((modality) => (
                <Chip key={modality} label={modality} />
              ))}
            </View>
            <Button label="Fechar" onPress={() => setSelectedId(null)} />
          </Card>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.md,
    gap: spacing.sm,
  },
  recenter: {
    alignSelf: 'flex-end',
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
