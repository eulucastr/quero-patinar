import { supabase } from '@/lib/supabase';

/** Números do perfil: grupos de que participa e picos que adicionou. */
export async function fetchProfileStats(userId: string) {
  if (!supabase) return { groups: 0, spots: 0 };

  const [groups, spots] = await Promise.all([
    supabase
      .from('group_members')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId),
    supabase
      .from('spots')
      .select('*', { count: 'exact', head: true })
      .eq('created_by', userId)
      .neq('status', 'rejected'),
  ]);
  if (groups.error) throw groups.error;
  if (spots.error) throw spots.error;

  return { groups: groups.count ?? 0, spots: spots.count ?? 0 };
}
