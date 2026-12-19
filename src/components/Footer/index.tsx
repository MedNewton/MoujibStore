import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

import { Logo } from '@/components/Logo/Logo'
import { getCategories, getPayloadClient, getSettings } from '@/lib/store'

export async function Footer() {
  const [settings, categories, payload] = await Promise.all([getSettings(), getCategories(), getPayloadClient()])
  const pages = await payload.find({
    collection: 'pages',
    where: { and: [{ _status: { equals: 'published' } }, { slug: { not_equals: 'home' } }] },
    select: { title: true, slug: true },
    limit: 10,
    depth: 0,
  })
  const year = new Date().getFullYear()
  const socials = [
    { name: 'Facebook', href: settings.facebook },
    { name: 'Instagram', href: settings.instagram },
    { name: 'TikTok', href: settings.tiktok },
  ].filter((s) => s.href)

  return (
    <footer className="mt-16 bg-ink text-white/80">
      <div className="container grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo tone="light" />
          <p className="text-sm leading-relaxed">
            {settings.tagline}. شواحن، أغطية، سماعات، بطاريات متنقلة وإكسسوارات السيارات بأثمنة مناسبة.
          </p>
          {socials.length > 0 && (
            <div className="flex gap-3 text-sm">
              {socials.map((s) => (
                <a key={s.name} href={s.href!} target="_blank" rel="noopener noreferrer" className="hover:text-brand">
                  {s.name}
                </a>
              ))}
            </div>
          )}
        </div>
        <div>
          <h3 className="mb-4 font-bold text-white">الفئات</h3>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link className="hover:text-brand" href={`/category/${c.slug}`}>
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-bold text-white">معلومات</h3>
          <ul className="space-y-2 text-sm">
            <li><Link className="hover:text-brand" href="/shop">كل المنتجات</Link></li>
            <li><Link className="hover:text-brand" href="/track">تتبع طلبك</Link></li>
            <li><Link className="hover:text-brand" href="/contact">اتصل بنا</Link></li>
            {pages.docs.map((p) => (
              <li key={p.id}>
                <Link className="hover:text-brand" href={`/${p.slug}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="mb-4 font-bold text-white">تواصل معنا</h3>
          <ul className="space-y-3 text-sm">
            {settings.phone && (
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-brand" />
                <a className="ltr-nums hover:text-brand" href={`tel:${settings.phone}`}>{settings.phone}</a>
              </li>
            )}
            {settings.email && (
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-brand" />
                <a className="hover:text-brand" href={`mailto:${settings.email}`}>{settings.email}</a>
              </li>
            )}
            {(settings.address || settings.city) && (
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <span>{[settings.address, settings.city].filter(Boolean).join('، ')}</span>
              </li>
            )}
            {settings.openingHours && (
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand" />
                <span>{settings.openingHours}</span>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-xs sm:flex-row">
          <p>© {year} {settings.storeName}. جميع الحقوق محفوظة.</p>
          <p>💵 الدفع عند الاستلام · 🚚 التوصيل لجميع المدن</p>
        </div>
      </div>
    </footer>
  )
}
