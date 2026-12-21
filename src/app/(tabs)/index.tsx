import { useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { GroupLogo } from '@/components/group/group-logo';
import { GroupPin } from '@/components/group/group-pin';
import { SpotPin } from '@/components/spot-pin';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { SAMPLE_SPOTS } from '@/data/sample-spots';
import { useAuth } from '@/lib/auth';
import { fetchMapGroups, logoUrl, type Group } from '@/lib/groups';
import { RIO_DE_JANEIRO } from '@/lib/map';
import { useFocusData } from '@/lib/use-focus-data';
import { spacing } from '@/theme';

export default function MapaScreen() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  const signedIn = !!useAuth().profile;
  const loader = useCallback(
    () => (signedIn ? fetchMapGroups() : Promise.resolve<Group[]>([])),
    [signedIn],
  );
  const { data: groups, failed, reload } = useFocusData(loader);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const spot = SAMPLE_SPOTS.find((item) => item.id === selectedId);
  const group = groups?.find((item) => item.id === selectedId);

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
        {SAMPLE_SPOTS.map((item) => (
          <Marker
            key={item.id}
            coordinate={item}
            anchor={{ x: 0.5, y: 0.5 }}
            onPress={() => setSelectedId(item.id)}>
            <SpotPin selected={item.id === selectedId} />
          </Marker>
        ))}
        {groups?.map((item) => (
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
          label="Voltar ao Rio"
          variant="accent"
          style={styles.recenter}
          onPress={() => mapRef.current?.animateToRegion(RIO_DE_JANEIRO)}
        />
        {failed && (
          <Card>
            <AppText color="danger">Não foi possível carregar os grupos.</AppText>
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
            <Button
              label="Ver grupo"
              onPress={() => router.push({ pathname: '/grupo/[id]', params: { id: group.id } })}
            />
            <Button label="Fechar" variant="accent" onPress={() => setSelectedId(null)} />
          </Card>
        )}
        {spot && (
          <Card>
            <AppText variant="subtitle">{spot.name}</AppText>
            <AppText variant="label" color="textMuted">
              Pico de exemplo
            </AppText>
            <View style={styles.chips}>
              {spot.modalities.map((modality) => (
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  info: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
