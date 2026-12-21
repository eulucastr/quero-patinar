import * as Location from 'expo-location';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

export type Place = { city: string; neighborhood: string | null };

export type LocationProblem = 'denied' | 'disabled' | 'failed';

/**
 * Descobre cidade e bairro pelo GPS. As coordenadas não são guardadas.
 * Com `automatic`, busca sozinho ao abrir e ao voltar das Configurações.
 */
export function useDeviceCity(automatic: boolean, onFound: (place: Place) => void) {
  const [loading, setLoading] = useState(false);
  const [problem, setProblem] = useState<LocationProblem | null>(null);

  const locate = useCallback(async () => {
    setLoading(true);
    setProblem(null);
    try {
      if (!(await Location.hasServicesEnabledAsync())) return setProblem('disabled');
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) return setProblem('denied');

      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const [address] = await Location.reverseGeocodeAsync(coords);
      const city = address?.city ?? address?.subregion;
      if (!city) return setProblem('failed');

      onFound({ city, neighborhood: address.district ?? null });
    } catch {
      setProblem('failed');
    } finally {
      setLoading(false);
    }
  }, [onFound]);

  useEffect(() => {
    if (!automatic) return;
    // Adiado para não atualizar o estado durante o próprio efeito.
    const timer = setTimeout(locate, 0);
    const subscription = AppState.addEventListener('change', async (state) => {
      // Ao voltar, só busca se já houver permissão, para não repetir o pedido.
      if (state === 'active' && (await Location.getForegroundPermissionsAsync()).granted) locate();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, [automatic, locate]);

  return { loading, problem, locate };
}
