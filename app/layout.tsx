import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Open Graph Generator',
  description: 'Upload an image and redirect with OG tags',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
