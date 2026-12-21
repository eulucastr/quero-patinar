import { StyleSheet, Switch, View } from 'react-native';

import { LocationField } from '@/components/profile/location-field';
import type { ProfileFormState, Step } from '@/components/profile/use-profile-form';
import { AppText } from '@/components/ui/app-text';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { TextField } from '@/components/ui/text-field';
import { GENDERS, LEVELS, MODALITIES, SKATES } from '@/lib/profile';
import type { UsernameStatus } from '@/lib/use-username-availability';
import { spacing, useAppTheme, type Colors } from '@/theme';

function maskDate(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

function toggle<T>(list: T[], item: T) {
  return list.includes(item) ? list.filter((other) => other !== item) : [...list, item];
}

const USERNAME_FEEDBACK: Record<UsernameStatus, { text: string; color: keyof Colors }> = {
  idle: { text: 'De 3 a 20 letras, números, ponto ou _.', color: 'textMuted' },
  invalid: { text: 'De 3 a 20 letras, números, ponto ou _.', color: 'textMuted' },
  checking: { text: 'Verificando…', color: 'textMuted' },
  available: { text: '✓ Disponível', color: 'success' },
  taken: { text: '✗ Já em uso', color: 'danger' },
  unknown: { text: 'Não deu para verificar agora.', color: 'textMuted' },
};

export function ProfileSection({ step, form }: { step: Step; form: ProfileFormState }) {
  const { values, errors, set } = form;

  if (step === 'voce') {
    const feedback = USERNAME_FEEDBACK[form.usernameStatus];
    return (
      <>
        <TextField
          label="Nome"
          value={values.name}
          onChangeText={(text) => set('name', text)}
          error={errors.name}
          maxLength={60}
        />
        <View style={styles.tight}>
          <TextField
            label="Nome de usuário"
            value={values.username}
            onChangeText={(text) =>
              set('username', text.toLowerCase().replace(/[^a-z0-9_.]/g, ''))
            }
            error={errors.username}
            autoCapitalize="none"
            autoCorrect={false}
            maxLength={20}
            placeholder="ex.: ana_patins"
          />
          {!errors.username && (
            <AppText variant="label" color={feedback.color} accessibilityLiveRegion="polite">
              {feedback.text}
            </AppText>
          )}
        </View>
        <TextField
          label="Data de nascimento"
          value={values.birthDate}
          onChangeText={(text) => set('birthDate', maskDate(text))}
          error={errors.birthDate}
          keyboardType="number-pad"
          placeholder="DD/MM/AAAA"
        />
      </>
    );
  }

  if (step === 'local') return <LocationField form={form} />;

  if (step === 'estilo') {
    return (
      <>
        <ChoiceGroup
          label="Patins (pode marcar os dois)"
          options={SKATES}
          selected={values.skates}
          multiple
          error={errors.skates}
          onPress={(value) => set('skates', toggle(values.skates, value))}
        />
        <ChoiceGroup
          label="Modalidades"
          options={MODALITIES}
          selected={values.modalities}
          multiple
          error={errors.modalities}
          onPress={(value) => set('modalities', toggle(values.modalities, value))}
        />
        <ChoiceGroup
          label="Nível"
          options={LEVELS}
          selected={values.level ? [values.level] : []}
          error={errors.level}
          onPress={(value) => set('level', value)}
        />
      </>
    );
  }

  return (
    <>
      <TextField
        label="Sobre você (opcional)"
        value={values.bio}
        onChangeText={(text) => set('bio', text)}
        multiline
        maxLength={300}
      />
      <ChoiceGroup
        label="Gênero (opcional)"
        options={GENDERS}
        selected={values.gender ? [values.gender] : []}
        onPress={(value) => set('gender', values.gender === value ? null : value)}
      />
      <ToggleRow
        label="Mostrar minha idade"
        value={values.showAge}
        onChange={(value) => set('showAge', value)}
      />
      <ToggleRow
        label="Mostrar meu gênero"
        value={values.showGender}
        onChange={(value) => set('showGender', value)}
      />
    </>
  );
}

type ToggleRowProps = { label: string; value: boolean; onChange: (value: boolean) => void };

function ToggleRow({ label, value, onChange }: ToggleRowProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.toggle}>
      <AppText>{label}</AppText>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={value ? colors.onPrimary : '#FFFFFF'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  tight: {
    gap: spacing.xs,
  },
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
