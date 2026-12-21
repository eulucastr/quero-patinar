import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, View } from 'react-native';

import { GroupLogo } from '@/components/group/group-logo';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Tag } from '@/components/ui/tag';
import { useAuth } from '@/lib/auth';
import { fetchMyGroups, logoUrl, type Group } from '@/lib/groups';
import { useFocusData } from '@/lib/use-focus-data';
import { useTabBarSpace } from '@/lib/use-tab-bar-space';
import { spacing, useAppTheme } from '@/theme';

export default function ComunidadeScreen() {
  const userId = useAuth().session?.user.id;

  if (!userId) {
    return (
      <EmptyState
        icon="people"
        title="Comunidade"
        description="O Supabase ainda não foi configurado."
      />
    );
  }

  return <MyGroups userId={userId} />;
}

function MyGroups({ userId }: { userId: string }) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const bottomSpace = useTabBarSpace();
  const loader = useCallback(() => fetchMyGroups(userId), [userId]);
  const { data, failed, reload } = useFocusData<Group[]>(loader);

  return (
    <FlatList
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomSpace }]}
      data={data ?? []}
      keyExtractor={(group) => group.id}
      ListHeaderComponent={
        <View style={styles.header}>
          <Button label="Criar grupo" icon="add" variant="group" onPress={() => router.push('/novo-grupo')} />
          <AppText variant="subtitle">Meus grupos</AppText>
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
                {item.city}
              </AppText>
              <View style={styles.tags}>
                <Tag
                  icon="people"
                  tone="group"
                  label={`${item.memberCount} ${item.memberCount === 1 ? 'participante' : 'participantes'}`}
                />
                {item.status === 'rejected' && <Tag icon="close-circle" label="Recusado" />}
              </View>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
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
          <View style={styles.header}>
            <AppText color="textMuted">
              Você ainda não participa de nenhum grupo. Encontre grupos no mapa.
            </AppText>
            <Button label="Abrir o mapa" variant="accent" onPress={() => router.navigate('/')} />
          </View>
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
    gap: spacing.xs,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
