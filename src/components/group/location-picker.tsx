import Ionicons from '@react-native-vector-icons/ionicons';
import * as Location from 'expo-location';
import { useRef, useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import MapView, { type Region } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RIO_DE_JANEIRO } from '@/lib/map';
import { radius, spacing, useAppTheme } from '@/theme';

export type Point = { latitude: number; longitude: number };

type Props = {
  visible: boolean;
  initial: Point | null;
  onConfirm: (point: Point) => void;
  onCancel: () => void;
};

const CLOSE = { latitudeDelta: 0.02, longitudeDelta: 0.02 };

export function LocationPicker({ visible, ...props }: Props) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={props.onCancel}>
      {visible && <Picker {...props} />}
    </Modal>
  );
}

/** O pino fica parado no centro e a pessoa arrasta o mapa por baixo dele. */
function Picker({ initial, onConfirm, onCancel }: Omit<Props, 'visible'>) {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const mapRef = useRef<MapView>(null);
  const [start] = useState<Region>(initial ? { ...initial, ...CLOSE } : RIO_DE_JANEIRO);
  const region = useRef<Region>(start);

  // Sem pino anterior, aproxima de onde a pessoa está, se o aparelho já souber.
  async function goToDevice() {
    if (initial) return;
    try {
      const position = await Location.getLastKnownPositionAsync();
      if (position) mapRef.current?.animateToRegion({ ...position.coords, ...CLOSE });
    } catch {
      // Sem localização, o mapa fica no Rio.
    }
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={start}
        onMapReady={goToDevice}
        onRegionChangeComplete={(next) => {
          region.current = next;
        }}
      />

      <View style={styles.center} pointerEvents="none">
        <View style={[styles.pin, { backgroundColor: colors.primary }]}>
          <Ionicons name="people" size={20} color={colors.onPrimary} />
        </View>
      </View>

      <View style={[styles.top, { top: insets.top + spacing.sm }]} pointerEvents="none">
        <Card>
          <AppText variant="subtitle">Onde o grupo aparece</AppText>
          <AppText color="textMuted">
            Arraste o mapa até um ponto de encontro público. Todos verão este local, então não
            marque sua casa.
          </AppText>
        </Card>
      </View>

      <View style={[styles.bottom, { bottom: insets.bottom + spacing.md }]}>
        <Button
          label="Confirmar local"
          onPress={() => {
            const { latitude, longitude } = region.current;
            onConfirm({ latitude, longitude });
          }}
        />
        <Button label="Cancelar" variant="accent" onPress={onCancel} />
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
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    borderRadius: radius.pill,
  },
  top: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
  },
  bottom: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    gap: spacing.sm,
  },
});
