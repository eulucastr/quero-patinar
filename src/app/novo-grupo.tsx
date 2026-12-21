import { useRouter } from 'expo-router';

import { GroupForm } from '@/components/group/group-form';
import { FormScreen } from '@/components/ui/form-screen';
import { useAuth } from '@/lib/auth';
import { createGroup } from '@/lib/groups';

export default function NovoGrupoScreen() {
  const router = useRouter();
  const { session, profile } = useAuth();
  if (!session || !profile) return null;

  return (
    <FormScreen>
      <GroupForm
        userId={session.user.id}
        initial={{
          name: '',
          city: profile.city,
          description: null,
          logo_path: null,
          latitude: null,
          longitude: null,
        }}
        submitLabel="Criar grupo"
        onSubmit={async (input) => {
          const id = await createGroup(input);
          router.replace({ pathname: '/grupo/[id]', params: { id } });
        }}
      />
    </FormScreen>
  );
}
