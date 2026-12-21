import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';

import { GroupLogo } from '@/components/group/group-logo';
import { MapHeader } from '@/components/map-header';
import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Stats } from '@/components/ui/stats';
import { Tag } from '@/components/ui/tag';
import { useAuth } from '@/lib/auth';
import { deleteGroup, fetchGroup, joinGroup, leaveGroup, logoUrl } from '@/lib/groups';
import { useFocusData } from '@/lib/use-focus-data';
import { radius, spacing, useAppTheme } from '@/theme';

export default function GrupoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const userId = useAuth().session?.user.id;
  const loader = useCallback(() => fetchGroup(id), [id]);
  const { data, failed, reload } = useFocusData(loader);
  const [busy, setBusy] = useState(false);

  if (failed) {
    return (
      <EmptyState icon="cloud-offline" title="Não foi possível carregar" description="">
        <Button label="Tentar de novo" onPress={reload} />
      </EmptyState>
    );
  }
  if (!data) return <ActivityIndicator style={styles.loading} color={colors.tint} />;

  const { group, members } = data;
  if (!group) {
    return <EmptyState icon="people" title="Grupo não encontrado" description="" />;
  }

  const isAdmin = group.created_by === userId;
  const isMember = members.some((member) => member.id === userId);

  async function run(action: () => Promise<void>, after: () => void) {
    setBusy(true);
    try {
      await action();
      after();
    } catch {
      Alert.alert('Algo deu errado', 'Tente de novo.');
    } finally {
      setBusy(false);
    }
  }

  const region =
    group.latitude !== null && group.longitude !== null
      ? {
          latitude: group.latitude,
          longitude: group.longitude,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }
      : null;

  function confirmDelete() {
    Alert.alert('Apagar grupo?', 'Isso não pode ser desfeito.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Apagar',
        style: 'destructive',
        onPress: () => run(() => deleteGroup(group!), router.back),
      },
    ]);
  }

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: group.name }} />
      <MapHeader region={region} height={220} pin="group" />
      <View style={styles.header}>
        <View style={[styles.logo, { backgroundColor: colors.surface }]}>
          <GroupLogo uri={logoUrl(group.logo_path)} size={104} />
        </View>
        <AppText variant="title" style={styles.center}>
          {group.name}
        </AppText>
        <AppText color="textMuted">{group.city}</AppText>
      </View>

      <View style={styles.body}>
        {group.status === 'rejected' && (
          <View style={styles.rejected}>
            <Tag icon="close-circle" label="Recusado" />
            <AppText color="danger" style={styles.center}>
              Este grupo foi recusado pela moderação e não aparece para outras pessoas.
            </AppText>
          </View>
        )}
        <Stats
          items={[
            {
              label: group.memberCount === 1 ? 'Participante' : 'Participantes',
              value: String(group.memberCount),
              tone: 'group',
            },
          ]}
        />
        {!!group.description && <AppText>{group.description}</AppText>}

        {isAdmin ? (
          <Button
            label="Editar grupo"
            icon="create-outline"
            variant="group"
            onPress={() => router.push({ pathname: '/editar-grupo', params: { id } })}
          />
        ) : (
          <Button
            label={isMember ? 'Sair do grupo' : 'Participar'}
            variant={isMember ? 'accent' : 'group'}
            disabled={busy}
            onPress={() =>
              run(() => (isMember ? leaveGroup(id, userId!) : joinGroup(id)), reload)
            }
          />
        )}

        <Card>
          <AppText variant="subtitle">Participantes</AppText>
          {members.map((member) => (
            <View key={member.id} style={styles.member}>
              <Avatar name={member.name} />
              <View style={styles.memberInfo}>
                <AppText>{member.name}</AppText>
                <AppText variant="label" color="textMuted">
                  @{member.username}
                </AppText>
              </View>
              {member.id === group.created_by && <Tag icon="star" label="admin" />}
            </View>
          ))}
        </Card>

        {isAdmin && (
          <Button
            label="Apagar grupo"
            icon="trash-outline"
            variant="danger"
            onPress={confirmDelete}
            disabled={busy}
          />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
  },
  content: {
    paddingBottom: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: -56,
    paddingHorizontal: spacing.md,
  },
  logo: {
    padding: 4,
    borderRadius: radius.pill,
  },
  body: {
    gap: spacing.md,
    padding: spacing.md,
  },
  rejected: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  member: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  memberInfo: {
    flex: 1,
  },
  center: {
    textAlign: 'center',
  },
});
