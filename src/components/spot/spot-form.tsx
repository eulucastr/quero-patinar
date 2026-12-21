import Ionicons from '@react-native-vector-icons/ionicons';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { LocationPicker, type Point } from '@/components/group/location-picker';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { LocationRow } from '@/components/ui/location-row';
import { TextField } from '@/components/ui/text-field';
import { MODALITIES, type Profile } from '@/lib/profile';
import { createSpot } from '@/lib/spots';
import { removeImage, uploadImage } from '@/lib/storage';
import { radius, spacing, useAppTheme } from '@/theme';

type Errors = { name?: string; point?: string; modalities?: string; form?: string };

export function SpotForm({ userId, onSaved }: { userId: string; onSaved: () => void }) {
  const { colors } = useAppTheme();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [modalities, setModalities] = useState<Profile['modalities']>([]);
  const [point, setPoint] = useState<Point | null>(null);
  const [picking, setPicking] = useState(false);
  const [photo, setPhoto] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  async function pickPhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.5,
    });
    if (!result.canceled) setPhoto(result.assets[0]);
  }

  async function submit() {
    const found: Errors = {};
    if (name.trim().length < 3) found.name = 'Use pelo menos 3 letras.';
    if (!point) found.point = 'Marque o pico no mapa.';
    if (modalities.length === 0) found.modalities = 'Marque pelo menos uma.';
    setErrors(found);
    if (!point || Object.keys(found).length > 0) return;

    setSaving(true);
    let uploaded: string | null = null;
    try {
      if (photo) {
        uploaded = await uploadImage('spot-photos', userId, photo.uri, photo.mimeType);
      }
      await createSpot({
        name: name.trim(),
        description: description.trim() || null,
        latitude: point.latitude,
        longitude: point.longitude,
        modalities,
        photo_path: uploaded,
      });
      onSaved();
    } catch {
      if (uploaded) await removeImage('spot-photos', uploaded);
      setErrors({ form: 'Não foi possível salvar. Tente de novo.' });
      setSaving(false);
    }
  }

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={photo ? 'Trocar foto' : 'Adicionar foto (opcional)'}
        onPress={pickPhoto}
        disabled={saving}
        style={[styles.photo, { backgroundColor: colors.accent }]}>
        {photo ? (
          <Image source={{ uri: photo.uri }} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[styles.photoIcon, { backgroundColor: colors.spot }]}>
            <Ionicons name="camera" size={24} color={colors.onSpot} />
          </View>
        )}
        {!photo && <AppText variant="label">Adicionar foto (opcional)</AppText>}
      </Pressable>
      <TextField
        label="Nome do pico"
        value={name}
        onChangeText={setName}
        error={errors.name}
        maxLength={60}
      />
      <LocationRow
        kind="spot"
        marked={!!point}
        error={errors.point}
        disabled={saving}
        onPress={() => setPicking(true)}
      />
      <LocationPicker
        visible={picking}
        initial={point}
        kind="spot"
        title="Onde fica o pico"
        hint="Arraste o mapa até o pino ficar no lugar de patinar. Todos verão este local."
        onConfirm={(chosen) => {
          setPoint(chosen);
          setPicking(false);
          setErrors((current) => ({ ...current, point: undefined }));
        }}
        onCancel={() => setPicking(false)}
      />
      <ChoiceGroup
        label="Modalidades"
        options={MODALITIES}
        selected={modalities}
        multiple
        error={errors.modalities}
        onPress={(value) =>
          setModalities((current) =>
            current.includes(value)
              ? current.filter((item) => item !== value)
              : [...current, value],
          )
        }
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
        label={saving ? 'Salvando…' : 'Adicionar pico'}
        variant="spot"
        onPress={submit}
        disabled={saving}
      />
    </>
  );
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    aspectRatio: 4 / 3,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    overflow: 'hidden',
    borderRadius: radius.lg,
  },
  photoIcon: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});
