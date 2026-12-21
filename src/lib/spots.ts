import type { Profile } from '@/lib/profile';
import type { ReviewStatus } from '@/lib/review';
import { supabase } from '@/lib/supabase';

export type Spot = {
  id: string;
  name: string;
  description: string | null;
  latitude: number;
  longitude: number;
  modalities: Profile['modalities'];
  photo_path: string | null;
  status: ReviewStatus;
  created_by: string | null;
};

export type SpotInput = Pick<
  Spot,
  'name' | 'description' | 'latitude' | 'longitude' | 'modalities' | 'photo_path'
>;

const SPOT_FIELDS =
  'id, name, description, latitude, longitude, modalities, photo_path, status, created_by' as const;

/** Picos do mapa. Os recusados só aparecem para quem criou. */
export async function fetchMapSpots(userId: string) {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('spots')
    .select(SPOT_FIELDS)
    .or(`status.neq.rejected,created_by.eq.${userId}`)
    .limit(500);
  if (error) throw error;
  return data as Spot[];
}

export async function createSpot(input: SpotInput) {
  if (!supabase) throw new Error('Supabase não configurado');
  const { error } = await supabase.from('spots').insert(input);
  if (error) throw error;
}
