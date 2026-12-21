import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GroupLogo } from '@/components/group/group-logo';
import { MapPin } from '@/components/map-pin';
import { MapSheet } from '@/components/map/map-sheet';
import { MapTopBar, type Filter, type SearchItem } from '@/components/map/map-top-bar';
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
import { useTabBarSpace } from '@/lib/use-tab-bar-space';
import { radius, spacing, useAppTheme } from '@/theme';

const CLOSE = { latitudeDelta: 0.02, longitudeDelta: 0.02 };

export default function MapaScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const bottomSpace = useTabBarSpace();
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
  const [filter, setFilter] = useState<Filter>({ kind: 'all', modality: null });

  const spots = (data?.spots ?? []).filter(
    (item) =>
      filter.kind !== 'group' &&
      (!filter.modality || item.modalities.includes(filter.modality)),
  );
  const groups = filter.kind === 'spot' ? [] : (data?.groups ?? []);
  const spot = spots.find((item) => item.id === selectedId);
  const group = groups.find((item) => item.id === selectedId);
  const photo = spot ? imageUrl('spot-photos', spot.photo_path) : null;

  // A busca olha tudo, mesmo o que o filtro esconde.
  const searchItems: SearchItem[] = [
    ...(data?.spots ?? []).map(({ id, name }) => ({ id, name, kind: 'spot' as const })),
    ...(data?.groups ?? []).map(({ id, name }) => ({ id, name, kind: 'group' as const })),
  ];

  function pick({ id, kind }: SearchItem) {
    const found = (kind === 'spot' ? data?.spots : data?.groups)?.find((item) => item.id === id);
    if (!found) return;
    setFilter({ kind: 'all', modality: null });
    setSelectedId(id);
    mapRef.current?.animateToRegion({
      latitude: found.latitude!,
      longitude: found.longitude!,
      ...CLOSE,
    });
  }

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
        showsCompass={false}
        // Mantém o logo e os créditos do mapa visíveis acima da barra.
        mapPadding={{ top: 0, right: 0, left: 0, bottom: bottomSpace }}
        onPress={(event) => {
          // No iOS, tocar em um pino também dispara o toque no mapa.
          if (event.nativeEvent.action !== 'marker-press') setSelectedId(null);
        }}>
        {spots.map((item) => (
          <Marker
            key={item.id}
            coordinate={{ latitude: item.latitude, longitude: item.longitude }}
            anchor={{ x: 0.5, y: 1 }}
            onPress={() => setSelectedId(item.id)}>
            <MapPin
              kind="spot"
              uri={imageUrl('spot-photos', item.photo_path)}
              selected={item.id === selectedId}
            />
          </Marker>
        ))}
        {groups.map((item) => (
          <Marker
            key={item.id}
            coordinate={{ latitude: item.latitude!, longitude: item.longitude! }}
            anchor={{ x: 0.5, y: 1 }}
            onPress={() => setSelectedId(item.id)}>
            <MapPin kind="group" uri={logoUrl(item.logo_path)} selected={item.id === selectedId} />
          </Marker>
        ))}
      </MapView>

      <View style={[styles.top, { top: insets.top + spacing.sm }]} pointerEvents="box-none">
        <MapTopBar
          filter={filter}
          onFilter={setFilter}
          items={searchItems}
          onPick={pick}
          locating={myLocation.loading}
          onLocate={async () => {
            const coords = await myLocation.locate();
            if (!coords) return;
            const { latitude, longitude } = coords;
            mapRef.current?.animateToRegion({ latitude, longitude, ...CLOSE });
          }}
        />
      </View>

      <View style={[styles.bottom, { bottom: bottomSpace }]} pointerEvents="box-none">
        {failed && (
          <Card>
            <AppText color="danger">Não foi possível carregar o mapa.</AppText>
            <Button label="Tentar de novo" onPress={reload} />
          </Card>
        )}
        {group && (
          <MapSheet
            key={group.id}
            kind="group"
            title={group.name}
            subtitle={`${group.city} · ${group.memberCount} ${group.memberCount === 1 ? 'participante' : 'participantes'}`}
            image={<GroupLogo uri={logoUrl(group.logo_path)} />}
            onClose={() => setSelectedId(null)}>
            {group.status === 'rejected' && (
              <AppText variant="label" color="danger">
                Recusado: só você vê este grupo.
              </AppText>
            )}
            <Button
              label="Ver grupo"
              variant="group"
              onPress={() => router.push({ pathname: '/grupo/[id]', params: { id: group.id } })}
            />
          </MapSheet>
        )}
        {spot && (
          <MapSheet
            key={spot.id}
            kind="spot"
            title={spot.name}
            subtitle=""
            onClose={() => setSelectedId(null)}>
            {photo && <Image source={{ uri: photo }} style={styles.photo} />}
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
          </MapSheet>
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
  top: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  bottom: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    gap: spacing.sm,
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
