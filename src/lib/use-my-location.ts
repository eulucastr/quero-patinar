import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Alert, Linking } from 'react-native';

/** Posição atual da pessoa, usada só na tela: nunca é enviada ao servidor. */
export function useMyLocation() {
  const [granted, setGranted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Location.getForegroundPermissionsAsync().then((permission) => setGranted(permission.granted));
  }, []);

  async function locate() {
    setLoading(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      setGranted(permission.granted);
      if (!permission.granted) {
        Alert.alert('Localização desativada', 'Permita o acesso para ver onde você está.', [
          { text: 'Agora não', style: 'cancel' },
          { text: 'Abrir Configurações', onPress: () => Linking.openSettings() },
        ]);
        return null;
      }
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return position.coords;
    } catch {
      Alert.alert('Não achamos você', 'Confira se o GPS está ligado e tente de novo.');
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { granted, loading, locate };
}
