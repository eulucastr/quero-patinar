import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { GroupLogo } from '@/components/group/group-logo';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { logoUrl, removeLogo, uploadLogo, type GroupInput } from '@/lib/groups';
import { spacing } from '@/theme';

type Props = {
  userId: string;
  initial: GroupInput;
  submitLabel: string;
  onSubmit: (input: GroupInput) => Promise<void>;
};

export function GroupForm({ userId, initial, submitLabel, onSubmit }: Props) {
  const [name, setName] = useState(initial.name);
  const [city, setCity] = useState(initial.city);
  const [description, setDescription] = useState(initial.description ?? '');
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [errors, setErrors] = useState<{ name?: string; city?: string; form?: string }>({});
  const [saving, setSaving] = useState(false);

  async function pickLogo() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });
    if (!result.canceled) setImage(result.assets[0]);
  }

  async function submit() {
    const found: typeof errors = {};
    if (name.trim().length < 3) found.name = 'Use pelo menos 3 letras.';
    if (city.trim().length < 2) found.city = 'Escreva a cidade.';
    setErrors(found);
    if (found.name || found.city) return;

    setSaving(true);
    let uploaded: string | null = null;
    try {
      if (image) uploaded = await uploadLogo(userId, image.uri, image.mimeType);
      await onSubmit({
        name: name.trim(),
        city: city.trim(),
        description: description.trim() || null,
        logo_path: uploaded ?? initial.logo_path,
      });
      if (uploaded && initial.logo_path) await removeLogo(initial.logo_path);
    } catch (cause) {
      if (uploaded) await removeLogo(uploaded);
      if ((cause as { code?: string }).code === '23505') {
        setErrors({ name: 'Já existe um grupo com esse nome nessa cidade.' });
      } else setErrors({ form: 'Não foi possível salvar. Tente de novo.' });
      setSaving(false);
    }
  }

  return (
    <>
      <View style={styles.logo}>
        <GroupLogo uri={image?.uri ?? logoUrl(initial.logo_path)} size={112} />
        <Button label="Escolher logo" variant="accent" onPress={pickLogo} disabled={saving} />
      </View>
      <TextField
        label="Nome do grupo"
        value={name}
        onChangeText={setName}
        error={errors.name}
        maxLength={60}
      />
      <TextField
        label="Cidade"
        value={city}
        onChangeText={setCity}
        error={errors.city}
        maxLength={60}
      />
      <TextField
        label="Descrição (opcional)"
        value={description}
        onChangeText={setDescription}
        multiline
        maxLength={500}
      />
      {!!errors.form && (
        <AppText variant="label" color="danger">
          {errors.form}
        </AppText>
      )}
      <Button label={saving ? 'Salvando…' : submitLabel} onPress={submit} disabled={saving} />
    </>
  );
}

const styles = StyleSheet.create({
  logo: {
    alignItems: 'center',
    gap: spacing.sm,
  },
});
