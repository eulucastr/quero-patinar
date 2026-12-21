import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { GroupLogo } from '@/components/group/group-logo';
import { GroupPin } from '@/components/group/group-pin';
import { SpotPin } from '@/components/spot-pin';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { useAuth } from '@/lib/auth';
import { fetchMapGroups, logoUrl } from '@/lib/groups';
import { labelFor, MODALITIES } from '@/lib/profile';
import { fetchMapSpots } from '@/lib/spots';
import { imageUrl } from '@/lib/storage';
import { useFocusData } from '@/lib/use-focus-data';
import { useInitialRegion } from '@/lib/use-initial-region';
import { useMyLocation } from '@/lib/use-my-location';
import { radius, spacing, useAppTheme } from '@/theme';

const CLOSE = { latitudeDelta: 0.02, longitudeDelta: 0.02 };

export default function MapaScreen() {
  const router = useRouter();
  // Preenchidos quando a moderação pede para ver um local.
  const { lat, lng } = useLocalSearchParams<{ lat?: string; lng?: string }>();
  const mapRef = useRef<MapView>(null);
  const { session, profile } = useAuth();
  const userId = profile ? session?.user.id : undefined;
  const myLocation = useMyLocation();
  const initialRegion = useInitialRegion();
  const { colors } = useAppTheme();
  const loader = useCallback(async () => {
    if (!userId) return { groups: [], spots: [] };
    const [groups, spots] = await Promise.all([fetchMapGroups(userId), fetchMapSpots(userId)]);
    return { groups, spots };
  }, [userId]);
  const { data, failed, reload } = useFocusData(loader);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const spot = data?.spots.find((item) => item.id === selectedId);
  const group = data?.groups.find((item) => item.id === selectedId);
  const photo = spot ? imageUrl('spot-photos', spot.photo_path) : null;

  useEffect(() => {
    if (!lat || !lng) return;
    mapRef.current?.animateToRegion({ latitude: Number(lat), longitude: Number(lng), ...CLOSE });
  }, [lat, lng]);

  if (!initialRegion) {
    return (
      <ActivityIndicator
        style={[styles.container, { backgroundColor: colors.background }]}
        color={colors.tint}
      />
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={
          lat && lng ? { latitude: Number(lat), longitude: Number(lng), ...CLOSE } : initialRegion
        }
        // A permissão pode ter sido dada agora, na abertura do mapa.
        showsUserLocation
        showsMyLocationButton={false}
        onPress={(event) => {
          // No iOS, tocar em um pino também dispara o toque no mapa.
          if (event.nativeEvent.action !== 'marker-press') setSelectedId(null);
        }}>
        {data?.spots.map((item) => (
          <Marker
            key={item.id}
            coordinate={{ latitude: item.latitude, longitude: item.longitude }}
            anchor={{ x: 0.5, y: 0.5 }}
            onPress={() => setSelectedId(item.id)}>
            <SpotPin selected={item.id === selectedId} />
          </Marker>
        ))}
        {data?.groups.map((item) => (
          <Marker
            key={item.id}
            coordinate={{ latitude: item.latitude!, longitude: item.longitude! }}
            anchor={{ x: 0.5, y: 0.5 }}
            onPress={() => setSelectedId(item.id)}>
            <GroupPin uri={logoUrl(item.logo_path)} selected={item.id === selectedId} />
          </Marker>
        ))}
      </MapView>

      <View style={styles.overlay} pointerEvents="box-none">
        <Button
          label={myLocation.loading ? 'Localizando…' : 'Minha localização'}
          variant="accent"
          style={styles.floating}
          disabled={myLocation.loading}
          onPress={async () => {
            const coords = await myLocation.locate();
            if (!coords) return;
            const { latitude, longitude } = coords;
            mapRef.current?.animateToRegion({ latitude, longitude, ...CLOSE });
          }}
        />
        {userId && !spot && !group && (
          <Button
            label="Adicionar pico"
            style={styles.floating}
            onPress={() => router.push('/novo-pico')}
          />
        )}
        {failed && (
          <Card>
            <AppText color="danger">Não foi possível carregar o mapa.</AppText>
            <Button label="Tentar de novo" onPress={reload} />
          </Card>
        )}
        {group && (
          <Card>
            <View style={styles.row}>
              <GroupLogo uri={logoUrl(group.logo_path)} />
              <View style={styles.info}>
                <AppText variant="subtitle">{group.name}</AppText>
                <AppText variant="label" color="textMuted">
                  {group.city} · {group.memberCount}{' '}
                  {group.memberCount === 1 ? 'participante' : 'participantes'}
                </AppText>
              </View>
            </View>
            {group.status === 'rejected' && (
              <AppText variant="label" color="danger">
                Recusado: só você vê este grupo.
              </AppText>
            )}
            <Button
              label="Ver grupo"
              onPress={() => router.push({ pathname: '/grupo/[id]', params: { id: group.id } })}
            />
            <Button label="Fechar" variant="accent" onPress={() => setSelectedId(null)} />
          </Card>
        )}
        {spot && (
          <Card>
            {photo && <Image source={{ uri: photo }} style={styles.photo} />}
            <AppText variant="subtitle">{spot.name}</AppText>
            {spot.status === 'rejected' && (
              <AppText variant="label" color="danger">
                Recusado: só você vê este pico.
              </AppText>
            )}
            {!!spot.description && <AppText numberOfLines={4}>{spot.description}</AppText>}
            <View style={styles.chips}>
              {spot.modalities.map((modality) => (
                <Chip key={modality} label={labelFor(MODALITIES, modality)} />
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
  floating: {
    alignSelf: 'flex-end',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  info: {
    flex: 1,
  },
  photo: {
    width: '100%',
    height: 140,
    borderRadius: radius.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
