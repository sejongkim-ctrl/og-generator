'use client'

import { useMemo, useState } from 'react'

export default function HomePage() {
  const [youtubeUrl, setYoutubeUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [shareUrl, setShareUrl] = useState<string | null>(null)

  const canSubmit = useMemo(() => {
    return youtubeUrl.trim().length > 0 && !!file && !loading
  }, [youtubeUrl, file, loading])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setShareUrl(null)

    if (!file) {
      setError('이미지 파일을 업로드해 주세요.')
      return
    }

    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('youtube_url', youtubeUrl)
      fd.append('image', file)

      const res = await fetch('/api/create', { method: 'POST', body: fd })

      // ✅ 여기부터: 서버 응답을 text로 먼저 받고, JSON이면 파싱
      const text = await res.text()
      let data: any = null
      try {
        data = text ? JSON.parse(text) : null
      } catch {
        // JSON이 아니면 그냥 text를 에러로 보여줌
      }

      if (!res.ok) {
        setError(data?.error || text || `HTTP ${res.status}`)
        return
      }

      setShareUrl(data?.shareUrl || null)
      if (!data?.shareUrl) setError('서버는 성공을 반환했지만 shareUrl이 없어요.')
    } catch (err: any) {
      setError(err?.message || '알 수 없는 오류가 발생했어요.')
    } finally {
      setLoading(false)
    }
  }

  async function copy() {
    if (!shareUrl) return
    await navigator.clipboard.writeText(shareUrl)
    alert('링크를 복사했어요!')
  }

  return (
    <main className="container">
      <h1 className="title">Open Graph Generator</h1>
      <p className="muted">
        유튜브 URL + 이미지를 업로드하면 <span className="small">/share/고유ID</span> 링크가 생성돼요. 링크를
        열면 OG 이미지를 보여주고 곧바로 유튜브로 이동합니다.
      </p>

      <form className="form" onSubmit={onSubmit}>
        <label className="label">
          유튜브 URL
          <input
            className="input"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={youtubeUrl}
            onChange={(e) => setYoutubeUrl(e.target.value)}
            required
          />
        </label>

        <label className="label">
          OG 이미지 업로드
          <input
            className="file"
            type="file"
            accept="image/*"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            required
          />
        </label>

        <button className="button" type="submit" disabled={!canSubmit}>
          {loading ? '생성 중…' : '생성'}
        </button>
      </form>

      {error && (
        <div className="result">
          <p className="muted">에러: {error}</p>
        </div>
      )}

      {shareUrl && (
        <div className="result">
          <p className="muted">공유 링크</p>
          <div className="row" style={{ marginTop: 8 }}>
            <a className="link" href={shareUrl} target="_blank" rel="noreferrer">
              {shareUrl}
            </a>
            <button className="button" type="button" onClick={copy}>
              복사
            </button>
          </div>
          <p className="small" style={{ marginTop: 10 }}>
            (테스트) 이 링크를 슬랙/카톡에 붙여넣으면 OG 이미지가 뜨는지 확인해보세요.
          </p>
        </div>
      )}
    </main>
  )
}
