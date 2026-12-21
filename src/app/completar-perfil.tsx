import { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

import { ProfileSection } from '@/components/profile/sections';
import { STEPS, useProfileForm } from '@/components/profile/use-profile-form';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { useAuth } from '@/lib/auth';
import { radius, spacing, useAppTheme } from '@/theme';

export default function CompletarPerfilScreen() {
  const { reload, signOut } = useAuth();
  const { colors } = useAppTheme();
  const form = useProfileForm();
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const last = index === STEPS.length - 1;

  // O botão voltar do Android volta uma etapa.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (index === 0) return false;
      setIndex(index - 1);
      return true;
    });
    return () => subscription.remove();
  }, [index]);

  async function next() {
    if (!form.validate([step.id])) return;
    if (!last) return setIndex(index + 1);

    const result = await form.save();
    if (result === 'ok') await reload();
    if (result === 'username') setIndex(0);
  }

  return (
    // A key faz cada etapa começar no topo da tela.
    <FormScreen key={step.id}>
      <View style={styles.progress}>
        {STEPS.map((item, position) => (
          <View
            key={item.id}
            style={[
              styles.bar,
              { backgroundColor: position <= index ? colors.primary : colors.border },
            ]}
          />
        ))}
      </View>
      <View>
        <AppText variant="label" color="textMuted">
          Etapa {index + 1} de {STEPS.length}
        </AppText>
        <AppText variant="title">{step.title}</AppText>
      </View>

      <ProfileSection step={step.id} form={form} />

      {!!form.errors.form && (
        <AppText variant="label" color="danger">
          {form.errors.form}
        </AppText>
      )}
      <Button
        label={form.saving ? 'Salvando…' : last ? 'Concluir' : 'Continuar'}
        onPress={next}
        disabled={form.saving}
      />
      <Button
        label={index === 0 ? 'Sair' : 'Voltar'}
        variant="accent"
        onPress={index === 0 ? signOut : () => setIndex(index - 1)}
        disabled={form.saving}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  progress: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  bar: {
    flex: 1,
    height: 6,
    borderRadius: radius.pill,
  },
});
