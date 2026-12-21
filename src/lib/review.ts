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

export const STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: 'Pendente',
  approved: 'Aprovado',
  rejected: 'Recusado',
};

export type ReviewDetail = {
  name: string;
  description: string | null;
  imagePath: string | null;
  latitude: number | null;
  longitude: number | null;
  status: ReviewStatus;
  author: string | null;
  createdAt: string;
  city: string | null; // só grupos
  modalities: string[]; // só picos
  members: { id: string; username: string; name: string }[] | null; // só grupos
};

const COMMON = 'name, description, latitude, longitude, status, created_at';

export async function fetchReviewDetail(kind: ReviewKind, id: string): Promise<ReviewDetail> {
  const isGroup = kind === 'group';
  const { data, error } = await client()
    .from(isGroup ? 'groups' : 'spots')
    .select(
      isGroup
        ? `${COMMON}, city, logo_path, author:profiles!groups_created_by_fkey(username)`
        : `${COMMON}, modalities, photo_path, author:profiles(username)`,
    )
    .eq('id', id)
    .single();
  if (error) throw error;

  let members: ReviewDetail['members'] = null;
  if (isGroup) {
    const result = await client()
      .from('group_members')
      .select('profiles(id, username, name)')
      .eq('group_id', id)
      .order('joined_at');
    if (result.error) throw result.error;
    members = result.data.map(
      (row) => row.profiles as unknown as NonNullable<ReviewDetail['members']>[number],
    );
  }

  const row = data as unknown as Record<string, unknown>;
  return {
    name: row.name as string,
    description: row.description as string | null,
    imagePath: (row.logo_path ?? row.photo_path ?? null) as string | null,
    latitude: row.latitude as number | null,
    longitude: row.longitude as number | null,
    status: row.status as ReviewStatus,
    author: (row.author as { username: string } | null)?.username ?? null,
    createdAt: row.created_at as string,
    city: (row.city as string | undefined) ?? null,
    modalities: (row.modalities as string[] | undefined) ?? [],
    members,
  };
}
