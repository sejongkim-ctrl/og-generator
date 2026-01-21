// lib/supabaseAdmin.ts
import { createClient } from '@supabase/supabase-js'

let _admin: ReturnType<typeof createClient> | null = null

export function getSupabaseAdmin() {
  if (_admin) return _admin

  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url) throw new Error('SUPABASE_URL이 비어있어요. .env.local을 확인해 주세요.')
  if (!serviceKey) throw new Error('SUPABASE_SERVICE_ROLE_KEY가 비어있어요. .env.local을 확인해 주세요.')

  _admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  return _admin
}
