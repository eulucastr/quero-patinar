import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';

import { GroupLogo } from '@/components/group/group-logo';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { EmptyState } from '@/components/ui/empty-state';
import { TextField } from '@/components/ui/text-field';
import { useAuth } from '@/lib/auth';
import { fetchMyGroups, logoUrl, searchGroups, type Group } from '@/lib/groups';
import { useFocusData } from '@/lib/use-focus-data';
import { spacing, useAppTheme } from '@/theme';

const VIEWS = [
  { value: 'meus', label: 'Meus grupos' },
  { value: 'descobrir', label: 'Descobrir' },
] as const;

export default function ComunidadeScreen() {
  const { session, profile } = useAuth();

  if (!session || !profile) {
    return (
      <EmptyState
        icon="people"
        title="Comunidade"
        description="O Supabase ainda não foi configurado."
      />
    );
  }

  return <Groups userId={session.user.id} city={profile.city} />;
}

function Groups({ userId, city }: { userId: string; city: string }) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const [view, setView] = useState<(typeof VIEWS)[number]['value']>('meus');
  const [search, setSearch] = useState('');
  const loader = useCallback(
    () => (view === 'meus' ? fetchMyGroups(userId) : searchGroups(search, city)),
    [view, search, userId, city],
  );
  const { data, failed, reload } = useFocusData<Group[]>(loader);

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      data={data ?? []}
      keyExtractor={(group) => group.id}
      // Passado como elemento para o campo de busca não perder o foco ao digitar.
      ListHeaderComponent={
        <View style={styles.header}>
          <ChoiceGroup
            label="Grupos"
            options={VIEWS}
            selected={[view]}
            onPress={setView}
          />
          {view === 'descobrir' && (
            <TextField
              label="Buscar pelo nome"
              value={search}
              onChangeText={setSearch}
              autoCorrect={false}
            />
          )}
          <Button label="Criar grupo" onPress={() => router.push('/novo-grupo')} />
        </View>
      }
      renderItem={({ item }) => (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/grupo/[id]', params: { id: item.id } })}>
          <Card style={styles.group}>
            <GroupLogo uri={logoUrl(item.logo_path)} />
            <View style={styles.info}>
              <AppText variant="subtitle">{item.name}</AppText>
              <AppText variant="label" color="textMuted">
                {item.city} · {item.memberCount}{' '}
                {item.memberCount === 1 ? 'participante' : 'participantes'}
              </AppText>
            </View>
          </Card>
        </Pressable>
      )}
      ListEmptyComponent={
        failed ? (
          <View style={styles.header}>
            <AppText color="danger">Não foi possível carregar os grupos.</AppText>
            <Button label="Tentar de novo" variant="accent" onPress={reload} />
          </View>
        ) : data ? (
          <AppText color="textMuted">
            {view === 'meus'
              ? 'Você ainda não participa de nenhum grupo. Veja a aba Descobrir.'
              : 'Nenhum grupo encontrado. Que tal criar um?'}
          </AppText>
        ) : (
          <ActivityIndicator color={colors.tint} />
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.sm,
    padding: spacing.md,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  group: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  info: {
    flex: 1,
  },
});
