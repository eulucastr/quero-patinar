import { useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { TextField } from '@/components/ui/text-field';
import {
  formatBirthDate,
  GENDERS,
  isAdult,
  LEVELS,
  MODALITIES,
  parseBirthDate,
  saveProfile,
  SKATES,
  type Profile,
} from '@/lib/profile';
import { spacing, useAppTheme } from '@/theme';

type Props = {
  profile: Profile | null;
  onSaved: () => Promise<void> | void;
};

function maskDate(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
}

export function ProfileForm({ profile, onSaved }: Props) {
  const [name, setName] = useState(profile?.name ?? '');
  const [username, setUsername] = useState(profile?.username ?? '');
  const [birthDate, setBirthDate] = useState(profile ? formatBirthDate(profile.birth_date) : '');
  const [city, setCity] = useState(profile?.city ?? '');
  const [neighborhood, setNeighborhood] = useState(profile?.neighborhood ?? '');
  const [skates, setSkates] = useState(profile?.skates);
  const [modalities, setModalities] = useState(profile?.modalities ?? []);
  const [level, setLevel] = useState(profile?.level);
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [gender, setGender] = useState(profile?.gender ?? null);
  const [showAge, setShowAge] = useState(profile?.show_age ?? false);
  const [showGender, setShowGender] = useState(profile?.show_gender ?? false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit() {
    const isoDate = parseBirthDate(birthDate);

    if (name.trim().length < 2) return setError('Escreva seu nome.');
    if (!/^[a-z0-9_.]{3,20}$/.test(username)) {
      return setError('O usuário precisa de 3 a 20 letras, números, ponto ou _.');
    }
    if (!isoDate) return setError('Escreva a data de nascimento como DD/MM/AAAA.');
    if (!isAdult(isoDate)) return setError('É preciso ter 18 anos ou mais.');
    if (city.trim().length < 2) return setError('Escreva sua cidade.');
    if (!skates) return setError('Escolha o tipo de patins.');
    if (modalities.length === 0) return setError('Escolha pelo menos uma modalidade.');
    if (!level) return setError('Escolha seu nível.');

    setError('');
    setSaving(true);
    try {
      await saveProfile({
        name: name.trim(),
        username,
        birth_date: isoDate,
        city: city.trim(),
        neighborhood: neighborhood.trim() || null,
        skates,
        modalities,
        level,
        bio: bio.trim() || null,
        gender,
        show_age: showAge,
        show_gender: showGender,
      });
      await onSaved();
    } catch (cause) {
      const { code, message } = cause as { code?: string; message?: string };
      if (code === '23505') setError('Esse nome de usuário já existe. Tente outro.');
      else if (message?.includes('menor_de_idade')) setError('É preciso ter 18 anos ou mais.');
      else setError('Não foi possível salvar. Tente de novo.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <TextField label="Nome" value={name} onChangeText={setName} maxLength={60} />
      <TextField
        label="Nome de usuário"
        value={username}
        onChangeText={(text) => setUsername(text.toLowerCase().replace(/[^a-z0-9_.]/g, ''))}
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={20}
        placeholder="ex.: ana_patins"
      />
      <TextField
        label="Data de nascimento"
        value={birthDate}
        onChangeText={(text) => setBirthDate(maskDate(text))}
        keyboardType="number-pad"
        placeholder="DD/MM/AAAA"
      />
      <TextField label="Cidade" value={city} onChangeText={setCity} maxLength={60} />
      <TextField
        label="Bairro (opcional)"
        value={neighborhood}
        onChangeText={setNeighborhood}
        maxLength={60}
      />
      <ChoiceGroup
        label="Patins"
        options={SKATES}
        selected={skates ? [skates] : []}
        onPress={setSkates}
      />
      <ChoiceGroup
        label="Modalidades"
        options={MODALITIES}
        selected={modalities}
        multiple
        onPress={(value) =>
          setModalities((current) =>
            current.includes(value)
              ? current.filter((item) => item !== value)
              : [...current, value],
          )
        }
      />
      <ChoiceGroup
        label="Nível"
        options={LEVELS}
        selected={level ? [level] : []}
        onPress={setLevel}
      />
      <TextField
        label="Sobre você (opcional)"
        value={bio}
        onChangeText={setBio}
        multiline
        maxLength={300}
      />
      <ChoiceGroup
        label="Gênero (opcional)"
        options={GENDERS}
        selected={gender ? [gender] : []}
        onPress={(value) => setGender((current) => (current === value ? null : value))}
      />
      <ToggleRow label="Mostrar minha idade" value={showAge} onChange={setShowAge} />
      <ToggleRow label="Mostrar meu gênero" value={showGender} onChange={setShowGender} />

      {!!error && (
        <AppText variant="label" color="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
      <Button label={saving ? 'Salvando…' : 'Salvar'} onPress={submit} disabled={saving} />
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
        thumbColor="#FFFFFF"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
});
