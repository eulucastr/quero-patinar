import { supabase } from '@/lib/supabase';

// Os valores precisam ser os mesmos aceitos pelo SQL em supabase/migrations.
export const SKATES = [
  { value: 'inline', label: 'Inline' },
  { value: 'quad', label: 'Quad' },
] as const;

export const MODALITIES = [
  { value: 'passeio', label: 'Passeio' },
  { value: 'street', label: 'Street' },
  { value: 'park', label: 'Park' },
  { value: 'slalom', label: 'Slalom' },
  { value: 'velocidade', label: 'Velocidade' },
  { value: 'downhill', label: 'Downhill' },
  { value: 'danca', label: 'Dança' },
  { value: 'artistico', label: 'Artístico' },
  { value: 'hockey', label: 'Hockey' },
  { value: 'derby', label: 'Roller derby' },
  { value: 'outra', label: 'Outra' },
] as const;

export const LEVELS = [
  { value: 'iniciante', label: 'Iniciante' },
  { value: 'intermediario', label: 'Intermediário' },
  { value: 'avancado', label: 'Avançado' },
] as const;

export const GENDERS = [
  { value: 'mulher', label: 'Mulher' },
  { value: 'homem', label: 'Homem' },
  { value: 'nao_binario', label: 'Não binário' },
  { value: 'nao_informar', label: 'Prefiro não informar' },
] as const;

type Value<T extends readonly { value: string }[]> = T[number]['value'];

export type Profile = {
  username: string;
  name: string;
  city: string;
  neighborhood: string | null;
  skates: Value<typeof SKATES> | 'ambos'; // 'ambos' = inline e quad
  modalities: Value<typeof MODALITIES>[];
  level: Value<typeof LEVELS>;
  bio: string | null;
  birth_date: string; // AAAA-MM-DD
  gender: Value<typeof GENDERS> | null;
  show_age: boolean;
  show_gender: boolean;
};

export type Skate = Value<typeof SKATES>;

export function toSkateList(skates: Profile['skates'] | undefined): Skate[] {
  if (!skates) return [];
  return skates === 'ambos' ? ['inline', 'quad'] : [skates];
}

export function fromSkateList(list: Skate[]): Profile['skates'] | undefined {
  return list.length > 1 ? 'ambos' : list[0];
}

export function skatesLabel(skates: Profile['skates']) {
  return toSkateList(skates)
    .map((skate) => labelFor(SKATES, skate))
    .join(' e ');
}

export function labelFor(options: readonly { value: string; label: string }[], value: string) {
  return options.find((option) => option.value === value)?.label ?? value;
}

export async function fetchProfile(userId: string): Promise<Profile | null> {
  if (!supabase) return null;

  const [publicData, privateData] = await Promise.all([
    supabase
      .from('profiles')
      .select('username, name, city, neighborhood, skates, modalities, level, bio')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('profiles_private')
      .select('birth_date, gender, show_age, show_gender')
      .eq('id', userId)
      .maybeSingle(),
  ]);

  if (publicData.error) throw publicData.error;
  if (privateData.error) throw privateData.error;
  if (!publicData.data || !privateData.data) return null;

  return { ...publicData.data, ...privateData.data } as Profile;
}

export async function saveProfile(profile: Profile) {
  if (!supabase) throw new Error('Supabase não configurado');

  const params = Object.fromEntries(
    Object.entries(profile).map(([key, value]) => [`p_${key}`, value]),
  );
  const { error } = await supabase.rpc('save_profile', params);
  if (error) throw error;
}

/** Converte DD/MM/AAAA em AAAA-MM-DD. Retorna null se a data não existir. */
export function parseBirthDate(text: string) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!match) return null;
  const [, day, month, year] = match;
  const iso = `${year}-${month}-${day}`;
  const date = new Date(`${iso}T00:00:00Z`);
  const exists = !Number.isNaN(date.getTime()) && date.toISOString().startsWith(iso);
  return exists && Number(year) >= 1900 ? iso : null;
}

export function formatBirthDate(iso: string) {
  return iso.split('-').reverse().join('/');
}

export function isAdult(iso: string) {
  const limit = new Date();
  limit.setFullYear(limit.getFullYear() - 18);
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day) <= limit;
}
