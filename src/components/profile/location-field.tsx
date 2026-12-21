import Ionicons from '@react-native-vector-icons/ionicons';
import { ActivityIndicator, Linking, StyleSheet, View } from 'react-native';

import type { ProfileFormState } from '@/components/profile/use-profile-form';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDeviceCity } from '@/lib/use-device-city';
import { spacing, useAppTheme } from '@/theme';

const PROBLEMS = {
  denied: 'Permita o acesso à localização nas Configurações para continuar.',
  disabled: 'O GPS está desligado. Ative a localização do aparelho.',
  failed: 'Não conseguimos descobrir sua cidade. Tente de novo.',
};

export function LocationField({ form }: { form: ProfileFormState }) {
  const { colors } = useAppTheme();
  const { city, neighborhood } = form.values;
  // Só busca sozinho quando ainda não há cidade.
  const { loading, problem, locate } = useDeviceCity(!city, form.setPlace);

  return (
    <Card>
      <View style={styles.row}>
        <Ionicons name="location" size={24} color={colors.tint} />
        <View style={styles.text}>
          <AppText variant="subtitle">{city || 'Sua cidade'}</AppText>
          <AppText color="textMuted">
            {neighborhood ?? 'Preenchida pelo GPS. Suas coordenadas não são salvas.'}
          </AppText>
        </View>
        {loading && <ActivityIndicator color={colors.tint} />}
      </View>

      {(problem || form.errors.city) && (
        <AppText variant="label" color="danger" accessibilityLiveRegion="polite">
          {problem ? PROBLEMS[problem] : form.errors.city}
        </AppText>
      )}
      {problem === 'denied' && (
        <Button label="Abrir Configurações" onPress={() => Linking.openSettings()} />
      )}
      <Button
        label={city ? 'Atualizar localização' : 'Usar minha localização'}
        variant="accent"
        onPress={locate}
        disabled={loading}
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  text: {
    flex: 1,
  },
});
