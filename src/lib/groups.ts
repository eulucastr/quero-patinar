import { supabase } from '@/lib/supabase';

export type Group = {
  id: string;
  name: string;
  city: string;
  description: string | null;
  logo_path: string | null;
  created_by: string | null;
  memberCount: number;
};

export type Member = { id: string; username: string; name: string };

export type GroupInput = {
  name: string;
  city: string;
  description: string | null;
  logo_path: string | null;
};

const GROUP_FIELDS =
  'id, name, city, description, logo_path, created_by, group_members(count)' as const;
const BUCKET = 'group-logos';

type Row = Omit<Group, 'memberCount'> & { group_members: unknown };

function toGroup({ group_members, ...group }: Row): Group {
  const [total] = group_members as { count: number }[];
  return { ...group, memberCount: total?.count ?? 0 };
}

function client() {
  if (!supabase) throw new Error('Supabase não configurado');
  return supabase;
}

export function logoUrl(path: string | null) {
  return path && supabase ? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : null;
}

export async function fetchMyGroups(userId: string) {
  const memberships = await client().from('group_members').select('group_id').eq('user_id', userId);
  if (memberships.error) throw memberships.error;
  if (memberships.data.length === 0) return [];

  const { data, error } = await client()
    .from('groups')
    .select(GROUP_FIELDS)
    .in('id', memberships.data.map((row) => row.group_id))
    .order('name');
  if (error) throw error;
  return (data as Row[]).map(toGroup);
}

/** Busca por nome, com os grupos da cidade da pessoa primeiro. */
export async function searchGroups(search: string, city: string) {
  let query = client().from('groups').select(GROUP_FIELDS).order('name').limit(100);
  const term = search.trim().replace(/[\\%_]/g, '\\$&');
  if (term) query = query.ilike('name', `%${term}%`);

  const { data, error } = await query;
  if (error) throw error;

  const near = (group: Group) => Number(group.city.toLowerCase() === city.toLowerCase());
  return (data as Row[]).map(toGroup).sort((a, b) => near(b) - near(a));
}

export async function fetchGroup(id: string) {
  const [group, members] = await Promise.all([
    client().from('groups').select(GROUP_FIELDS).eq('id', id).maybeSingle(),
    client()
      .from('group_members')
      .select('profiles(id, username, name)')
      .eq('group_id', id)
      .order('joined_at'),
  ]);
  if (group.error) throw group.error;
  if (members.error) throw members.error;

  return {
    group: group.data ? toGroup(group.data as Row) : null,
    members: members.data.map((row) => row.profiles as unknown as Member),
  };
}

export async function createGroup(input: GroupInput) {
  const { data, error } = await client().from('groups').insert(input).select('id').single();
  if (error) throw error;
  return data.id as string;
}

export async function updateGroup(id: string, input: GroupInput) {
  const { error } = await client().from('groups').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteGroup(group: Group) {
  const { error } = await client().from('groups').delete().eq('id', group.id);
  if (error) throw error;
  if (group.logo_path) await removeLogo(group.logo_path);
}

export async function joinGroup(id: string) {
  const { error } = await client().from('group_members').insert({ group_id: id });
  if (error) throw error;
}

export async function leaveGroup(id: string, userId: string) {
  const { error } = await client()
    .from('group_members')
    .delete()
    .eq('group_id', id)
    .eq('user_id', userId);
  if (error) throw error;
}

/** Envia a imagem escolhida para a pasta da pessoa e retorna o caminho salvo. */
export async function uploadLogo(userId: string, uri: string, mimeType = 'image/jpeg') {
  const body = await fetch(uri).then((response) => response.arrayBuffer());
  const extension = mimeType.split('/')[1] ?? 'jpeg';
  const path = `${userId}/${Date.now()}.${extension}`;
  const { error } = await client().storage.from(BUCKET).upload(path, body, {
    contentType: mimeType,
  });
  if (error) throw error;
  return path;
}

export async function removeLogo(path: string) {
  // Se falhar, sobra só um arquivo sem uso: não vale interromper a pessoa.
  await client().storage.from(BUCKET).remove([path]);
}
