export function normalizeYouTubeUrl(input: string): string {
  let u: URL
  try {
    u = new URL(input)
  } catch {
    throw new Error('유효한 URL 형식이 아니에요.')
  }

  const host = u.hostname.replace(/^www\./, '')

  // youtu.be/VIDEO_ID
  if (host === 'youtu.be') {
    const id = u.pathname.replace('/', '').trim()
    if (!id) throw new Error('유튜브 영상 ID를 찾을 수 없어요.')
    return `https://www.youtube.com/watch?v=${id}`
  }

  // youtube.com
  if (host.endsWith('youtube.com')) {
    // /watch?v=...
    if (u.pathname === '/watch') {
      const id = u.searchParams.get('v')
      if (!id) throw new Error('유튜브 v 파라미터가 없어요.')
      return `https://www.youtube.com/watch?v=${id}`
    }

    // /shorts/VIDEO_ID
    if (u.pathname.startsWith('/shorts/')) {
      const parts = u.pathname.split('/')
      const id = parts[2]
      if (!id) throw new Error('유튜브 shorts ID를 찾을 수 없어요.')
      return `https://www.youtube.com/watch?v=${id}`
    }
  }

  throw new Error('지원하지 않는 유튜브 URL 형식이에요.')
}
