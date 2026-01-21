import { getSupabaseAdmin } from '@/lib/supabaseAdmin'

const BUCKET = 'og-images'

export async function uploadOgImage(params: { id: string; file: File }) {
  const { id, file } = params
  const supabaseAdmin = getSupabaseAdmin()

  const ext = (file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '') || 'png'
  const imagePath = `${id}.${ext}`

  const bytes = Buffer.from(await file.arrayBuffer())

  const { error: uploadError } = await supabaseAdmin.storage
    .from(BUCKET)
    .upload(imagePath, bytes, {
      contentType: file.type || 'image/png',
      upsert: true,
    })

  if (uploadError) throw uploadError

  const { data } = supabaseAdmin.storage.from(BUCKET).getPublicUrl(imagePath)
  const imageUrl = data.publicUrl

  if (!imageUrl) throw new Error('이미지 public URL 생성에 실패했어요.')

  return { imagePath, imageUrl }
}
