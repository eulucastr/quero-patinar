import { useCallback, useState } from 'react';

import { useAuth } from '@/lib/auth';
import {
  formatBirthDate,
  fromSkateList,
  isAdult,
  parseBirthDate,
  saveProfile,
  toSkateList,
  type Profile,
} from '@/lib/profile';
import type { Place } from '@/lib/use-device-city';
import { useUsernameAvailability } from '@/lib/use-username-availability';

export type Step = 'voce' | 'local' | 'estilo' | 'extras';

export const STEPS: { id: Step; title: string }[] = [
  { id: 'voce', title: 'Você' },
  { id: 'local', title: 'Onde você patina' },
  { id: 'estilo', title: 'Seu estilo' },
  { id: 'extras', title: 'Extras' },
];

function initialValues(profile: Profile | null, suggestedName: string) {
  return {
    name: profile?.name ?? suggestedName.slice(0, 60),
    username: profile?.username ?? '',
    birthDate: profile ? formatBirthDate(profile.birth_date) : '',
    city: profile?.city ?? '',
    neighborhood: profile?.neighborhood ?? null,
    skates: toSkateList(profile?.skates),
    modalities: profile?.modalities ?? [],
    level: profile?.level,
    bio: profile?.bio ?? '',
    gender: profile?.gender ?? null,
    showAge: profile?.show_age ?? false,
    showGender: profile?.show_gender ?? false,
  };
}

type Values = ReturnType<typeof initialValues>;
export type Errors = Partial<Record<keyof Values | 'form', string>>;

export function useProfileForm() {
  const { session, profile } = useAuth();
  const metadata = session?.user.user_metadata;
  const [values, setValues] = useState(() =>
    initialValues(profile, String(metadata?.full_name ?? '')),
  );
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const usernameStatus = useUsernameAvailability(values.username, session?.user.id);

  const set = useCallback(<K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined, form: undefined }));
  }, []);

  const setPlace = useCallback(
    (place: Place) => {
      set('city', place.city.slice(0, 60));
      set('neighborhood', place.neighborhood?.slice(0, 60) ?? null);
    },
    [set],
  );

  function stepErrors(step: Step): Errors {
    const found: Errors = {};
    if (step === 'voce') {
      const date = parseBirthDate(values.birthDate);
      if (values.name.trim().length < 2) found.name = 'Escreva seu nome.';
      if (usernameStatus === 'idle' || usernameStatus === 'invalid') {
        found.username = 'Use de 3 a 20 letras, números, ponto ou _.';
      } else if (usernameStatus === 'taken') found.username = 'Esse usuário já está em uso.';
      else if (usernameStatus === 'checking') found.username = 'Aguarde a verificação.';
      if (!date) found.birthDate = 'Escreva a data como DD/MM/AAAA.';
      else if (!isAdult(date)) found.birthDate = 'É preciso ter 18 anos ou mais.';
    }
    if (step === 'local' && !values.city) found.city = 'Ative a localização para continuar.';
    if (step === 'estilo') {
      if (values.skates.length === 0) found.skates = 'Marque pelo menos um.';
      if (values.modalities.length === 0) found.modalities = 'Marque pelo menos uma.';
      if (!values.level) found.level = 'Escolha seu nível.';
    }
    return found;
  }

  /** Mostra os erros das etapas pedidas. Retorna true se não houver nenhum. */
  function validate(steps: Step[]) {
    const found: Errors = Object.assign({}, ...steps.map(stepErrors));
    setErrors(found);
    return Object.keys(found).length === 0;
  }

  /** Retorna 'ok', 'username' (já usado por outra pessoa) ou 'error'. */
  async function save() {
    const birth_date = parseBirthDate(values.birthDate);
    const skates = fromSkateList(values.skates);
    if (!birth_date || !skates || !values.level) return 'error';

    setSaving(true);
    try {
      await saveProfile({
        name: values.name.trim(),
        username: values.username,
        birth_date,
        city: values.city,
        neighborhood: values.neighborhood,
        skates,
        modalities: values.modalities,
        level: values.level,
        bio: values.bio.trim() || null,
        gender: values.gender,
        show_age: values.showAge,
        show_gender: values.showGender,
      });
      return 'ok';
    } catch (cause) {
      if ((cause as { code?: string }).code === '23505') {
        setErrors({ username: 'Esse usuário já está em uso.' });
        return 'username';
      }
      setErrors({ form: 'Não foi possível salvar. Tente de novo.' });
      return 'error';
    } finally {
      setSaving(false);
    }
  }

  return { values, errors, set, setPlace, validate, save, saving, usernameStatus };
}

export type ProfileFormState = ReturnType<typeof useProfileForm>;
