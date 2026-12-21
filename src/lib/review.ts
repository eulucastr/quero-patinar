import { supabase } from '@/lib/supabase';

export type ReviewStatus = 'pending' | 'approved' | 'rejected';
export type ReviewKind = 'group' | 'spot';

export type ReviewItem = {
  kind: ReviewKind;
  id: string;
  name: string;
  description: string | null;
  imagePath: string | null;
  latitude: number | null;
  longitude: number | null;
  author: string | null;
};

function client() {
  if (!supabase) throw new Error('Supabase não configurado');
  return supabase;
}

type Row = Omit<ReviewItem, 'kind' | 'imagePath' | 'author'> & {
  logo_path?: string | null;
  photo_path?: string | null;
  author: unknown;
};

function toItem(kind: ReviewKind) {
  return ({ logo_path, photo_path, author, ...row }: Row): ReviewItem => ({
    ...row,
    kind,
    imagePath: logo_path ?? photo_path ?? null,
    author: (author as { username: string } | null)?.username ?? null,
  });
}

/** Só quem administra consegue ver os recusados: o banco garante isso. */
export async function fetchReviewItems(status: ReviewStatus): Promise<ReviewItem[]> {
  const [groups, spots] = await Promise.all([
    client()
      .from('groups')
      .select(
        'id, name, description, logo_path, latitude, longitude, author:profiles!groups_created_by_fkey(username)',
      )
      .eq('status', status)
      .order('created_at', { ascending: false })
      .limit(100),
    client()
      .from('spots')
      .select('id, name, description, photo_path, latitude, longitude, author:profiles(username)')
      .eq('status', status)
      .order('created_at', { ascending: false })
      .limit(100),
  ]);
  if (groups.error) throw groups.error;
  if (spots.error) throw spots.error;

  return [
    ...(groups.data as Row[]).map(toItem('group')),
    ...(spots.data as Row[]).map(toItem('spot')),
  ];
}

export async function setReviewStatus(kind: ReviewKind, id: string, status: ReviewStatus) {
  const { error } = await client().rpc('set_review_status', {
    p_kind: kind,
    p_id: id,
    p_status: status,
  });
  if (error) throw error;
}
