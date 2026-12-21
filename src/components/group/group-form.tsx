import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { GroupLogo } from '@/components/group/group-logo';
import { LocationPicker, type Point } from '@/components/group/location-picker';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { logoUrl, type GroupInput } from '@/lib/groups';
import { removeImage, uploadImage } from '@/lib/storage';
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
  const [point, setPoint] = useState<Point | null>(
    initial.latitude !== null && initial.longitude !== null
      ? { latitude: initial.latitude, longitude: initial.longitude }
      : null,
  );
  const [picking, setPicking] = useState(false);
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [errors, setErrors] = useState<{ name?: string; city?: string; point?: string; form?: string }>({});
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

  async function choosePoint(chosen: Point) {
    setPoint(chosen);
    setPicking(false);
    setErrors((current) => ({ ...current, point: undefined }));
    // A cidade vem do pino, mas continua editável.
    try {
      const [address] = await Location.reverseGeocodeAsync(chosen);
      const found = address?.city ?? address?.subregion;
      if (found) setCity(found.slice(0, 60));
    } catch {
      // Mantém a cidade que já estava escrita.
    }
  }

  async function submit() {
    const found: typeof errors = {};
    if (name.trim().length < 3) found.name = 'Use pelo menos 3 letras.';
    if (city.trim().length < 2) found.city = 'Escreva a cidade.';
    if (!point) found.point = 'Marque o local do grupo no mapa.';
    setErrors(found);
    if (!point || found.name || found.city) return;

    setSaving(true);
    let uploaded: string | null = null;
    try {
      if (image) uploaded = await uploadImage('group-logos', userId, image.uri, image.mimeType);
      await onSubmit({
        name: name.trim(),
        city: city.trim(),
        description: description.trim() || null,
        logo_path: uploaded ?? initial.logo_path,
        latitude: point.latitude,
        longitude: point.longitude,
      });
      if (uploaded && initial.logo_path) await removeImage('group-logos', initial.logo_path);
    } catch (cause) {
      if (uploaded) await removeImage('group-logos', uploaded);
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
      <View style={styles.location}>
        <AppText variant="label">
          {point ? '✓ Local marcado no mapa' : 'Local no mapa'}
        </AppText>
        <Button
          label={point ? 'Mudar local' : 'Marcar no mapa'}
          variant="accent"
          onPress={() => setPicking(true)}
          disabled={saving}
        />
        {!!errors.point && (
          <AppText variant="label" color="danger">
            {errors.point}
          </AppText>
        )}
      </View>
      <LocationPicker
        visible={picking}
        initial={point}
        kind="group"
        title="Onde o grupo aparece"
        hint="Arraste o mapa até um ponto de encontro público. Todos verão este local, então não marque sua casa."
        onConfirm={choosePoint}
        onCancel={() => setPicking(false)}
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
      <Button
        label={saving ? 'Salvando…' : submitLabel}
        variant="group"
        onPress={submit}
        disabled={saving}
      />
    </>
  );
}

const styles = StyleSheet.create({
  location: {
    gap: spacing.xs,
  },
  logo: {
    alignItems: 'center',
    gap: spacing.sm,
  },
});
