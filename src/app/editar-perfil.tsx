import { useRouter } from 'expo-router';

import { ProfileForm } from '@/components/profile-form';
import { FormScreen } from '@/components/ui/form-screen';
import { useAuth } from '@/lib/auth';

export default function EditarPerfilScreen() {
  const router = useRouter();
  const { profile, reload } = useAuth();

  return (
    <FormScreen>
      <ProfileForm
        profile={profile}
        onSaved={async () => {
          await reload();
          router.back();
        }}
      />
    </FormScreen>
  );
}
