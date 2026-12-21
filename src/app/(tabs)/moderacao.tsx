import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import { Redirect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { Tag } from '@/components/ui/tag';
import { useAuth } from '@/lib/auth';
import {
  fetchReviewItems,
  setReviewStatus,
  type ReviewItem,
  type ReviewStatus,
} from '@/lib/review';
import { imageUrl } from '@/lib/storage';
import { useFocusData } from '@/lib/use-focus-data';
import { useTabBarSpace } from '@/lib/use-tab-bar-space';
import { radius, spacing, useAppTheme } from '@/theme';

const STATUSES = [
  { value: 'pending', label: 'Pendentes' },
  { value: 'approved', label: 'Aprovados' },
  { value: 'rejected', label: 'Recusados' },
] as const;

export default function ModeracaoScreen() {
  const { isAdmin } = useAuth();
  // A aba fica escondida; isto cobre quem chegar aqui por um link.
  if (!isAdmin) return <Redirect href="/" />;
  return <ReviewList />;
}

function ReviewList() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const bottomSpace = useTabBarSpace();
  const [status, setStatus] = useState<ReviewStatus>('pending');
  const [busyId, setBusyId] = useState<string | null>(null);
  const loader = useCallback(() => fetchReviewItems(status), [status]);
  const { data, failed, reload } = useFocusData<ReviewItem[]>(loader);

  async function decide(item: ReviewItem, next: ReviewStatus) {
    setBusyId(item.id);
    try {
      await setReviewStatus(item.kind, item.id, next);
      reload();
    } catch {
      Alert.alert('Algo deu errado', 'Tente de novo.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomSpace }]}
      data={data ?? []}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={
        <View style={styles.filters}>
          {STATUSES.map(({ value, label }) => (
            <Chip
              key={value}
              label={label}
              selected={status === value}
              onPress={() => setStatus(value)}
            />
          ))}
        </View>
      }
      renderItem={({ item }) => {
        const image = imageUrl(
          item.kind === 'group' ? 'group-logos' : 'spot-photos',
          item.imagePath,
        );
        return (
          <Card>
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Ver detalhes"
              style={styles.summary}
              onPress={() =>
                router.push({ pathname: '/revisao', params: { kind: item.kind, id: item.id } })
              }>
              {image ? (
                <Image source={{ uri: image }} style={styles.image} contentFit="cover" />
              ) : (
                <View style={[styles.image, { backgroundColor: colors.accent }]} />
              )}
              <View style={styles.info}>
                <Tag
                  tone={item.kind}
                  icon={item.kind === 'group' ? 'people' : 'location'}
                  label={item.kind === 'group' ? 'Grupo' : 'Pico'}
                />
                <AppText variant="subtitle">{item.name}</AppText>
                {!!item.author && (
                  <AppText variant="label" color="textMuted">
                    por @{item.author}
                  </AppText>
                )}
                {!!item.description && <AppText numberOfLines={2}>{item.description}</AppText>}
              </View>
              <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
            </Pressable>
            {item.latitude !== null && item.longitude !== null && (
              <Button
                label="Ver no mapa"
                variant="accent"
                onPress={() =>
                  router.navigate({
                    pathname: '/',
                    params: { lat: String(item.latitude), lng: String(item.longitude) },
                  })
                }
              />
            )}
            <View style={styles.actions}>
              {status !== 'approved' && (
                <Button
                  label="Aprovar"
                  style={styles.action}
                  disabled={busyId === item.id}
                  onPress={() => decide(item, 'approved')}
                />
              )}
              {status !== 'rejected' && (
                <Button
                  label="Recusar"
                  variant="accent"
                  style={styles.action}
                  disabled={busyId === item.id}
                  onPress={() => decide(item, 'rejected')}
                />
              )}
            </View>
          </Card>
        );
      }}
      ListEmptyComponent={
        failed ? (
          <View style={styles.content}>
            <AppText color="danger">Não foi possível carregar.</AppText>
            <Button label="Tentar de novo" onPress={reload} />
          </View>
        ) : data ? (
          <AppText color="textMuted">Nada por aqui.</AppText>
        ) : (
          <ActivityIndicator color={colors.tint} />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    padding: spacing.md,
  },
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  image: {
    width: 72,
    height: 96,
    borderRadius: radius.pill,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  action: {
    flex: 1,
  },
});
