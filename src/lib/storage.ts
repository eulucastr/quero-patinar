import { supabase } from '@/lib/supabase';

export type Bucket = 'group-logos' | 'spot-photos';

export function imageUrl(bucket: Bucket, path: string | null) {
  return path && supabase ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : null;
}

/** Envia a imagem escolhida para a pasta da pessoa e retorna o caminho salvo. */
export async function uploadImage(
  bucket: Bucket,
  userId: string,
  uri: string,
  mimeType = 'image/jpeg',
) {
  if (!supabase) throw new Error('Supabase não configurado');
  const body = await fetch(uri).then((response) => response.arrayBuffer());
  const extension = mimeType.split('/')[1] ?? 'jpeg';
  const path = `${userId}/${Date.now()}.${extension}`;
  const { error } = await supabase.storage.from(bucket).upload(path, body, {
    contentType: mimeType,
  });
  if (error) throw error;
  return path;
}

export async function removeImage(bucket: Bucket, path: string) {
  // Se falhar, sobra só um arquivo sem uso: não vale interromper a pessoa.
  await supabase?.storage.from(bucket).remove([path]);
}
