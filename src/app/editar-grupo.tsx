import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { ActivityIndicator } from 'react-native';

import { GroupForm } from '@/components/group/group-form';
import { AppText } from '@/components/ui/app-text';
import { FormScreen } from '@/components/ui/form-screen';
import { useAuth } from '@/lib/auth';
import { fetchGroup, updateGroup } from '@/lib/groups';
import { useFocusData } from '@/lib/use-focus-data';

export default function EditarGrupoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { session } = useAuth();
  const loader = useCallback(() => fetchGroup(id), [id]);
  const { data, failed } = useFocusData(loader);
  const group = data?.group;

  return (
    <FormScreen>
      {session && group ? (
        <GroupForm
          userId={session.user.id}
          initial={group}
          submitLabel="Salvar"
          onSubmit={async (input) => {
            await updateGroup(id, input);
            router.back();
          }}
        />
      ) : failed ? (
        <AppText color="danger">Não foi possível carregar o grupo.</AppText>
      ) : (
        <ActivityIndicator />
      )}
    </FormScreen>
  );
}
