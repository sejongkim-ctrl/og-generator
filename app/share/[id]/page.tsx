import type { Metadata } from 'next'
import Script from 'next/script'
import { notFound } from 'next/navigation'
import { getShare } from '@/lib/getShare'

type Props = {
  params: { id: string }
}

function getSiteBase() {
  const site =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')
  return site.replace(/\/$/, '')
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const share = await getShare(params.id)
  if (!share) {
    return { title: 'Not Found', robots: { index: false, follow: false } }
  }

  const site = getSiteBase()
  return {
    metadataBase: new URL(site),
    title: 'Redirecting…',
    description: 'Opening YouTube…',
    robots: { index: false, follow: false },
    openGraph: {
      type: 'website',
      url: `${site}/share/${share.id}`,
      title: 'Open Graph Preview',
      description: 'Redirecting to YouTube',
      images: [{ url: share.imageUrl }],
    },
    twitter: {
      card: 'summary_large_image',
      images: [share.imageUrl],
    },
  }
}

export default async function SharePage({ params }: Props) {
  const share = await getShare(params.id)
  if (!share) notFound()

  return (
    <main className="container">
      <h1 className="title">유튜브로 이동 중…</h1>
      <p className="muted">자동으로 이동되지 않으면 아래 링크를 눌러주세요.</p>
      <a className="link" href={share.youtubeUrl}>
        {share.youtubeUrl}
      </a>

      <noscript>
        <p className="muted" style={{ marginTop: 12 }}>
          자바스크립트가 꺼져있어요. 위 링크를 눌러 이동해 주세요.
        </p>
      </noscript>

      <Script id="redirect" strategy="afterInteractive">
        {`window.location.replace(${JSON.stringify(share.youtubeUrl)});`}
      </Script>
    </main>
  )
}
