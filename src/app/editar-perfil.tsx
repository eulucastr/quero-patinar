import { useRouter } from 'expo-router';

import { ProfileSection } from '@/components/profile/sections';
import { STEPS, useProfileForm } from '@/components/profile/use-profile-form';
import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { useAuth } from '@/lib/auth';

export default function EditarPerfilScreen() {
  const router = useRouter();
  const { reload } = useAuth();
  const form = useProfileForm();
  const hasErrors = Object.values(form.errors).some(Boolean);

  async function submit() {
    if (!form.validate(STEPS.map((step) => step.id))) return;
    if ((await form.save()) !== 'ok') return;
    await reload();
    router.back();
  }

  return (
    <FormScreen>
      {STEPS.map((step) => (
        <ProfileSection key={step.id} step={step.id} form={form} />
      ))}
      {hasErrors && (
        <AppText variant="label" color="danger">
          {form.errors.form ?? 'Revise os campos marcados.'}
        </AppText>
      )}
      <Button label={form.saving ? 'Salvando…' : 'Salvar'} onPress={submit} disabled={form.saving} />
    </FormScreen>
  );
}
