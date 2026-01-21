// app/api/create/route.ts
import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabaseAdmin'

export const runtime = 'nodejs'

const BUCKET = process.env.NEXT_PUBLIC_SUPABASE_BUCKET || 'og-images'

function getSiteBase() {
  const site =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
  return site.replace(/\/$/, '')
}

export async function POST(req: Request) {
  try {
    const form = await req.formData()
    const youtubeUrl = String(form.get('youtube_url') || '').trim()
    const image = form.get('image')

    if (!youtubeUrl) return NextResponse.json({ error: 'youtube_url이 비어있어요.' }, { status: 400 })
    if (!(image instanceof File)) return NextResponse.json({ error: 'image 파일이 비어있어요.' }, { status: 400 })

    const supabase = getSupabaseAdmin()

    // 1) 스토리지 업로드
    const extRaw = image.name.split('.').pop() || 'png'
    const ext = extRaw.toLowerCase().replace(/[^a-z0-9]/g, '') || 'png'
    const path = `og/${crypto.randomUUID()}.${ext}`
    const buffer = Buffer.from(await image.arrayBuffer())

    const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, buffer, {
      contentType: image.type || 'image/png',
      upsert: true,
    })

    if (uploadError) {
      return NextResponse.json({ error: `스토리지 업로드 실패: ${uploadError.message}` }, { status: 500 })
    }

    // 2) DB 저장 (id는 select로 받아옴)
    const { data, error: insertError } = await supabase
      .from('og_shares')
      .insert({ youtube_url: youtubeUrl, image_path: path })
      .select('id')
      .single()

    if (insertError || !data) {
      return NextResponse.json({ error: insertError?.message || 'DB 저장 실패' }, { status: 500 })
    }

    const shareUrl = `${getSiteBase()}/share/${data.id}`
    return NextResponse.json({ shareUrl })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || '서버 오류' }, { status: 500 })
  }
}
