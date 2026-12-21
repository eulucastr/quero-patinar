import { useRouter } from 'expo-router';

import { SpotForm } from '@/components/spot/spot-form';
import { FormScreen } from '@/components/ui/form-screen';
import { useAuth } from '@/lib/auth';

export default function NovoPicoScreen() {
  const router = useRouter();
  const userId = useAuth().session?.user.id;
  if (!userId) return null;

  return (
    <FormScreen>
      <SpotForm userId={userId} onSaved={router.back} />
    </FormScreen>
  );
}
