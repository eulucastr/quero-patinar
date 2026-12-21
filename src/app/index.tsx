import { StyleSheet } from 'react-native';
import MapView, { type Region } from 'react-native-maps';

// Região inicial: Rio de Janeiro. O mapa continua livre para todo o Brasil.
const RIO_DE_JANEIRO: Region = {
  latitude: -22.9519,
  longitude: -43.2105,
  latitudeDelta: 0.25,
  longitudeDelta: 0.25,
};

export default function MapaScreen() {
  return <MapView style={styles.map} initialRegion={RIO_DE_JANEIRO} />;
}

const styles = StyleSheet.create({
  map: {
    flex: 1,
  },
});
