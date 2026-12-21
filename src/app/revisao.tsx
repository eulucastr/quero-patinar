import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { GroupPin } from '@/components/group/group-pin';
import { SpotPin } from '@/components/spot-pin';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { labelFor, MODALITIES } from '@/lib/profile';
import {
  fetchReviewDetail,
  setReviewStatus,
  STATUS_LABELS,
  type ReviewKind,
  type ReviewStatus,
} from '@/lib/review';
import { imageUrl } from '@/lib/storage';
import { useFocusData } from '@/lib/use-focus-data';
import { radius, spacing, useAppTheme } from '@/theme';

export default function RevisaoScreen() {
  const { kind, id } = useLocalSearchParams<{ kind: ReviewKind; id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const loader = useCallback(() => fetchReviewDetail(kind, id), [kind, id]);
  const { data: item, failed, reload } = useFocusData(loader);
  const [busy, setBusy] = useState(false);

  async function decide(status: ReviewStatus) {
    setBusy(true);
    try {
      await setReviewStatus(kind, id, status);
      router.back();
    } catch {
      Alert.alert('Algo deu errado', 'Tente de novo.');
      setBusy(false);
    }
  }

  if (!item) {
    return (
      <View style={styles.content}>
        {failed ? (
          <>
            <AppText color="danger">Não foi possível carregar.</AppText>
            <Button label="Tentar de novo" onPress={reload} />
          </>
        ) : (
          <ActivityIndicator color={colors.tint} />
        )}
      </View>
    );
  }

  const image = imageUrl(kind === 'group' ? 'group-logos' : 'spot-photos', item.imagePath);
  const point =
    item.latitude !== null && item.longitude !== null
      ? { latitude: item.latitude, longitude: item.longitude }
      : null;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <AppText variant="label" color="tint">
        {kind === 'group' ? 'Grupo' : 'Pico'} · {STATUS_LABELS[item.status]}
      </AppText>
      <AppText variant="title">{item.name}</AppText>

      {image ? (
        <Image source={{ uri: image }} style={styles.image} contentFit="contain" />
      ) : (
        <AppText color="textMuted">Sem imagem.</AppText>
      )}

      <Card>
        <AppText variant="subtitle">Descrição</AppText>
        <AppText>{item.description ?? 'Sem descrição.'}</AppText>
        {item.city && <AppText>Cidade: {item.city}</AppText>}
        {item.modalities.length > 0 && (
          <View style={styles.chips}>
            {item.modalities.map((modality) => (
              <Chip key={modality} label={labelFor(MODALITIES, modality)} />
            ))}
          </View>
        )}
        <AppText variant="label" color="textMuted">
          Criado por {item.author ? `@${item.author}` : 'conta apagada'} em{' '}
          {new Date(item.createdAt).toLocaleDateString('pt-BR')}
        </AppText>
      </Card>

      {item.members && (
        <Card>
          <AppText variant="subtitle">Participantes ({item.members.length})</AppText>
          {item.members.map((member) => (
            <AppText key={member.id}>
              {member.name} · @{member.username}
            </AppText>
          ))}
        </Card>
      )}

      {point ? (
        <MapView
          style={styles.map}
          initialRegion={{ ...point, latitudeDelta: 0.01, longitudeDelta: 0.01 }}>
          <Marker coordinate={point} anchor={{ x: 0.5, y: 0.5 }}>
            {kind === 'group' ? <GroupPin uri={image} selected={false} /> : <SpotPin selected={false} />}
          </Marker>
        </MapView>
      ) : (
        <AppText color="textMuted">Sem local marcado.</AppText>
      )}

      {item.status !== 'approved' && (
        <Button label="Aprovar" disabled={busy} onPress={() => decide('approved')} />
      )}
      {item.status !== 'rejected' && (
        <Button label="Recusar" variant="accent" disabled={busy} onPress={() => decide('rejected')} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  image: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: radius.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  map: {
    width: '100%',
    height: 240,
    borderRadius: radius.md,
  },
});
