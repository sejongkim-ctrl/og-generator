import { getSupabaseAdmin } from '@/lib/supabaseAdmin'
import { getPublicImageUrl } from '@/lib/storage'

export type Share = {
  id: string
  youtubeUrl: string
  imagePath: string
  imageUrl: string
}

export async function getShare(id: string): Promise<Share | null> {
  const supabase = getSupabaseAdmin()

  const { data, error } = await supabase
    .from('og_shares')
    .select('id, youtube_url, image_path')
    .eq('id', id)
    .single()

  if (error || !data) return null

  const row = data as any
  const imageUrl = getPublicImageUrl(row.image_path)

  return {
    id: row.id,
    youtubeUrl: row.youtube_url,
    imagePath: row.image_path,
    imageUrl,
  }
}
