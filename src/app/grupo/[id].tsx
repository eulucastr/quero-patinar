import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';

import { GroupLogo } from '@/components/group/group-logo';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { useAuth } from '@/lib/auth';
import { deleteGroup, fetchGroup, joinGroup, leaveGroup, logoUrl } from '@/lib/groups';
import { useFocusData } from '@/lib/use-focus-data';
import { spacing, useAppTheme } from '@/theme';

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
      <View style={styles.header}>
        <GroupLogo uri={logoUrl(group.logo_path)} size={112} />
        <AppText variant="title" style={styles.center}>
          {group.name}
        </AppText>
        <AppText color="textMuted">
          {group.city} · {group.memberCount}{' '}
          {group.memberCount === 1 ? 'participante' : 'participantes'}
        </AppText>
      </View>
      {group.status === 'rejected' && (
        <AppText color="danger" style={styles.center}>
          Este grupo foi recusado pela moderação e não aparece para outras pessoas.
        </AppText>
      )}
      {!!group.description && <AppText>{group.description}</AppText>}

      {isAdmin ? (
        <Button
          label="Editar grupo"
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
          <View key={member.id}>
            <AppText>
              {member.name}
              {member.id === group.created_by ? ' (admin)' : ''}
            </AppText>
            <AppText variant="label" color="textMuted">
              @{member.username}
            </AppText>
          </View>
        ))}
      </Card>

      {isAdmin && (
        <Button label="Apagar grupo" variant="accent" onPress={confirmDelete} disabled={busy} />
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
  },
  content: {
    gap: spacing.md,
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
  },
  center: {
    textAlign: 'center',
  },
});
