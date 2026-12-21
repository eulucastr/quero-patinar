import { ProfileForm } from '@/components/profile-form';
import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { useAuth } from '@/lib/auth';

export default function CompletarPerfilScreen() {
  const { reload, signOut } = useAuth();

  return (
    <FormScreen>
      <ProfileForm profile={null} onSaved={reload} />
      <Button label="Sair" variant="accent" onPress={signOut} />
    </FormScreen>
  );
}
