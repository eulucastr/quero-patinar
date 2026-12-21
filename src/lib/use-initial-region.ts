import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import type { Region } from 'react-native-maps';

import { RIO_DE_JANEIRO } from '@/lib/map';

const CLOSE = { latitudeDelta: 0.05, longitudeDelta: 0.05 };
const TIMEOUT_MS = 6000;

async function currentRegion(): Promise<Region | null> {
  const permission = await Location.requestForegroundPermissionsAsync();
  if (!permission.granted) return null;
  // A última posição conhecida é imediata; só pede uma nova se não houver.
  const position =
    (await Location.getLastKnownPositionAsync()) ??
    (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));
  const { latitude, longitude } = position.coords;
  return { latitude, longitude, ...CLOSE };
}

/**
 * Onde o mapa deve abrir: a posição atual ou, se não der, o Rio.
 * Retorna null enquanto procura.
 */
export function useInitialRegion() {
  const [region, setRegion] = useState<Region | null>(null);

  useEffect(() => {
    let done = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const finish = (found: Region | null) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      setRegion(found ?? RIO_DE_JANEIRO);
    };

    (async () => {
      try {
        // O prazo só começa depois que a pessoa responde ao pedido de permissão.
        await Location.requestForegroundPermissionsAsync();
        timer = setTimeout(() => finish(null), TIMEOUT_MS);
        finish(await currentRegion());
      } catch {
        finish(null);
      }
    })();

    return () => {
      done = true;
      clearTimeout(timer);
    };
  }, []);

  return region;
}
