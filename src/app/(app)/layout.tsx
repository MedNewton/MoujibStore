import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { Cairo } from 'next/font/google'
import React from 'react'

import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { WhatsAppFloat } from '@/components/store/WhatsAppFloat'
import { getSettings } from '@/lib/store'
import { Providers } from '@/providers'
import { getServerSideURL } from '@/utilities/getURL'
import './globals.css'

const cairo = Cairo({
  subsets: ['arabic', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-cairo',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings()
  const name = settings.storeName || 'MoujibStore'
  return {
    metadataBase: new URL(getServerSideURL()),
    title: { default: `${name} | ${settings.tagline || 'إكسسوارات الهواتف'}`, template: `%s | ${name}` },
    description:
      'شواحن، أغطية وحماية الهواتف، سماعات، بطاريات متنقلة وإكسسوارات السيارات. الدفع عند الاستلام والتوصيل لجميع المدن المغربية.',
    icons: { icon: '/favicon.svg', apple: '/brand/apple-touch-icon.png' },
    openGraph: { siteName: name, locale: 'ar_MA', type: 'website', images: ['/brand/og.png'] },
  }
}

export const viewport: Viewport = { themeColor: '#0e0e10' }

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl" data-theme="light" className={cairo.variable}>
      <body className="font-sans antialiased">
        <Providers>
          <LivePreviewListener />
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppFloat />
        </Providers>
      </body>
    </html>
  )
}
