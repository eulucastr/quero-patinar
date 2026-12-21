import Ionicons from '@react-native-vector-icons/ionicons';
import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MapHeader } from '@/components/map-header';
import { ThemeSelector } from '@/components/theme-selector';
import { AppText } from '@/components/ui/app-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { Stats } from '@/components/ui/stats';
import { useAuth } from '@/lib/auth';
import { LEVELS, labelFor, MODALITIES, skatesLabel, type Profile } from '@/lib/profile';
import { fetchProfileStats } from '@/lib/stats';
import { useCityRegion } from '@/lib/use-city-region';
import { useFocusData } from '@/lib/use-focus-data';
import { useTabBarSpace } from '@/lib/use-tab-bar-space';
import { spacing, useAppTheme } from '@/theme';

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const { profile, session, signOut } = useAuth();

  if (!profile || !session) {
    return (
      <View style={[styles.empty, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <EmptyState
          icon="person"
          title="Seu perfil"
          description="O Supabase ainda não foi configurado."
        />
        <View style={styles.body}>
          <ThemeSelector />
        </View>
      </View>
    );
  }

  return <ProfileView profile={profile} userId={session.user.id} onSignOut={signOut} />;
}

type Props = { profile: Profile; userId: string; onSignOut: () => void };

function ProfileView({ profile, userId, onSignOut }: Props) {
  const router = useRouter();
  const { colors } = useAppTheme();
  const bottomSpace = useTabBarSpace();
  const region = useCityRegion(profile.city);
  const loader = useCallback(() => fetchProfileStats(userId), [userId]);
  const { data: stats } = useFocusData(loader);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ paddingBottom: bottomSpace }}>
      <MapHeader region={region} height={220} />
      <View style={styles.identity}>
        <Avatar name={profile.name} size={96} />
        <AppText variant="title" style={styles.center}>
          {profile.name}
        </AppText>
        <AppText color="textMuted">@{profile.username}</AppText>
        <View style={styles.city}>
          <Ionicons name="location-outline" size={16} color={colors.textMuted} />
          <AppText color="textMuted">{profile.city}</AppText>
        </View>
      </View>
      <View style={styles.body}>
        <Stats
          items={[
            { label: 'Grupos', value: stats ? String(stats.groups) : '–', tone: 'group' },
            { label: 'Picos', value: stats ? String(stats.spots) : '–', tone: 'spot' },
            { label: 'Patins', value: skatesLabel(profile.skates), tone: 'primary' },
          ]}
        />
        <Card>
          <AppText variant="subtitle">{labelFor(LEVELS, profile.level)}</AppText>
          {!!profile.bio && <AppText>{profile.bio}</AppText>}
          <View style={styles.chips}>
            {profile.modalities.map((modality) => (
              <Chip key={modality} label={labelFor(MODALITIES, modality)} />
            ))}
          </View>
        </Card>
        <Button label="Editar perfil" onPress={() => router.push('/editar-perfil')} />
        <ThemeSelector />
        <Button label="Sair" icon="log-out-outline" variant="accent" onPress={onSignOut} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
  },
  identity: {
    alignItems: 'center',
    // Sobe o avatar para cima do mapa.
    marginTop: -48,
  },
  center: {
    textAlign: 'center',
  },
  city: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  body: {
    gap: spacing.md,
    padding: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
