import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import type { Region } from 'react-native-maps';

import { RIO_DE_JANEIRO } from '@/lib/map';

/**
 * Região do mapa para uma cidade. Usa o Rio se não der para localizar.
 * Não pede permissão: no Android a busca só funciona se ela já foi dada.
 */
export function useCityRegion(city: string) {
  const [found, setFound] = useState<{ city: string; region: Region } | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      let region = RIO_DE_JANEIRO;
      try {
        const [point] = await Location.geocodeAsync(`${city}, Brasil`);
        if (point) {
          const { latitude, longitude } = point;
          region = { latitude, longitude, latitudeDelta: 0.15, longitudeDelta: 0.15 };
        }
      } catch {
        // Fica no Rio.
      }
      if (active) setFound({ city, region });
    })();
    return () => {
      active = false;
    };
  }, [city]);

  return found?.city === city ? found.region : null;
}
