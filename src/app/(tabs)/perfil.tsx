import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { ThemeSelector } from '@/components/theme-selector';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { useAuth } from '@/lib/auth';
import { LEVELS, labelFor, MODALITIES, skatesLabel } from '@/lib/profile';
import { useTabBarSpace } from '@/lib/use-tab-bar-space';
import { spacing, useAppTheme } from '@/theme';

export default function PerfilScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const bottomSpace = useTabBarSpace();
  const { profile, signOut } = useAuth();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: bottomSpace }]}>
      {profile ? (
        <>
          <Card>
            <AppText variant="title">{profile.name}</AppText>
            <AppText color="textMuted">@{profile.username}</AppText>
            <AppText>{profile.city}</AppText>
            <AppText variant="label" color="textMuted">
              Patins: {skatesLabel(profile.skates)} · {labelFor(LEVELS, profile.level)}
            </AppText>
            {!!profile.bio && <AppText>{profile.bio}</AppText>}
            <View style={styles.chips}>
              {profile.modalities.map((modality) => (
                <Chip key={modality} label={labelFor(MODALITIES, modality)} />
              ))}
            </View>
            <Button label="Editar perfil" onPress={() => router.push('/editar-perfil')} />
          </Card>
          <ThemeSelector />
          <Button label="Sair" variant="accent" onPress={signOut} />
        </>
      ) : (
        <>
          <EmptyState
            icon="person"
            title="Seu perfil"
            description="O Supabase ainda não foi configurado."
          />
          <ThemeSelector />
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: spacing.md,
    padding: spacing.md,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
});
