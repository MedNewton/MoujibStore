import { Banknote, Headset, ShieldCheck, Truck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { LogoMark } from '@/components/Logo/Logo'
import { ProductGrid, productCardSelect } from '@/components/store/ProductCard'
import { WhatsAppIcon } from '@/components/store/WhatsAppIcon'
import { getCategories, getPayloadClient, getSettings } from '@/lib/store'
import { whatsappLink } from '@/lib/whatsapp'
import type { Media } from '@/payload-types'

export const revalidate = 60

const perks = [
  { icon: Banknote, title: 'الدفع عند الاستلام', text: 'ادفع نقدًا عند وصول طلبك' },
  { icon: Truck, title: 'توصيل لجميع المدن', text: 'خلال 24 إلى 72 ساعة' },
  { icon: ShieldCheck, title: 'منتجات مضمونة', text: 'جودة مختارة بعناية' },
  { icon: Headset, title: 'خدمة الزبناء', text: 'نجيبك بسرعة على واتساب' },
]

export default async function HomePage() {
  const payload = await getPayloadClient()
  const [settings, categories, featured, latest, onSale] = await Promise.all([
    getSettings(),
    getCategories(),
    payload.find({
      collection: 'products',
      where: { and: [{ _status: { equals: 'published' } }, { featured: { equals: true } }] },
      sort: '-updatedAt',
      limit: 8,
      depth: 1,
      select: productCardSelect,
    }),
    payload.find({
      collection: 'products',
      where: { _status: { equals: 'published' } },
      sort: '-createdAt',
      limit: 8,
      depth: 1,
      select: productCardSelect,
    }),
    payload.find({
      collection: 'products',
      where: { and: [{ _status: { equals: 'published' } }, { compareAtPrice: { greater_than: 0 } }] },
      sort: '-updatedAt',
      limit: 4,
      depth: 1,
      select: productCardSelect,
    }),
  ])

  const homeCategories = categories.filter((c) => c.showOnHome !== false)
  const heroImages = homeCategories
    .map((c) => (typeof c.image === 'object' ? (c.image as Media) : null))
    .filter((m): m is Media => Boolean(m?.url))
    .slice(0, 4)
  const wa = whatsappLink(settings.whatsapp, 'السلام عليكم، بغيت نطلب من MoujibStore')

  return (
    <>
      {/* Hero */}
      <section className="container pt-4 md:pt-8">
        <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white md:px-12 md:py-16">
          <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-brand/20 blur-3xl" />
          <div className="relative grid items-center gap-10 md:grid-cols-2">
            <div className="space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold sm:text-sm">
                <span className="h-2 w-2 rounded-full bg-brand" /> الدفع عند الاستلام في كل المغرب
              </span>
              <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
                كل إكسسوارات <span className="text-brand">هاتفك</span>
                <br />
                في مكان واحد
              </h1>
              <p className="max-w-md text-white/75 sm:text-lg">
                شواحن أصلية وسريعة، أغطية وحماية، سماعات بلوتوث، باور بانك وإكسسوارات السيارة. أثمنة مناسبة وتوصيل سريع.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/shop"
                  className="rounded-full bg-brand px-6 py-3 font-extrabold text-ink transition hover:bg-brand-dark"
                >
                  تسوق الآن
                </Link>
                {wa && (
                  <a
                    href={wa}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-white/25 px-6 py-3 font-bold transition hover:bg-white/10"
                  >
                    <WhatsAppIcon className="h-5 w-5" /> اطلب عبر واتساب
                  </a>
                )}
              </div>
            </div>
            <div className="hidden md:block">
              {heroImages.length >= 4 ? (
                <div className="grid grid-cols-2 gap-3">
                  {heroImages.map((img, i) => (
                    <div
                      key={img.id}
                      className={`relative aspect-square overflow-hidden rounded-2xl bg-white ${i % 2 ? 'translate-y-6' : ''}`}
                    >
                      <Image src={img.url!} alt={img.alt || ''} fill sizes="25vw" className="object-contain p-4" priority />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex justify-center">
                  <LogoMark className="h-56 w-56 rotate-[-6deg] drop-shadow-2xl" />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="container mt-6">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {perks.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-center gap-3 rounded-2xl border bg-white p-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/20 text-ink">
                <Icon className="h-5 w-5" />
              </span>
              <span>
                <span className="block text-sm font-bold">{title}</span>
                <span className="block text-xs text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Categories */}
      {homeCategories.length > 0 && (
        <section className="container mt-12">
          <SectionTitle title="تسوق حسب الفئة" href="/shop" />
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {homeCategories.map((c) => {
              const img = typeof c.image === 'object' ? (c.image as Media) : null
              return (
                <li key={c.id}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="group flex h-full flex-col items-center gap-3 rounded-2xl border bg-card p-4 text-center transition hover:border-ink"
                  >
                    <span className="relative block aspect-square w-full overflow-hidden rounded-xl bg-white">
                      {img?.url ? (
                        <Image src={img.url} alt={img.alt || c.title} fill sizes="20vw" className="object-contain p-2 transition group-hover:scale-105" />
                      ) : (
                        <span className="flex h-full items-center justify-center text-3xl">📱</span>
                      )}
                    </span>
                    <span className="font-bold">{c.title}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </section>
      )}

      {featured.docs.length > 0 && (
        <section className="container mt-12">
          <SectionTitle title="منتجات مميزة" href="/shop" />
          <ProductGrid products={featured.docs as any} />
        </section>
      )}

      {onSale.docs.length > 0 && (
        <section className="container mt-12">
          <SectionTitle title="🔥 عروض وتخفيضات" href="/shop?sale=1" />
          <ProductGrid products={onSale.docs as any} />
        </section>
      )}

      {latest.docs.length > 0 && (
        <section className="container mt-12">
          <SectionTitle title="وصل حديثًا" href="/shop?sort=new" />
          <ProductGrid products={latest.docs as any} />
        </section>
      )}

      {/* WhatsApp CTA */}
      {wa && (
        <section className="container mt-14">
          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl bg-brand px-6 py-8 text-ink md:flex-row md:px-10">
            <div>
              <h2 className="text-2xl font-extrabold">ما لقيتيش اللي كتقلب عليه؟</h2>
              <p className="mt-1 font-medium">راسلنا على واتساب ونجيبوه ليك بأحسن ثمن.</p>
            </div>
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 font-bold text-white"
            >
              <WhatsAppIcon className="h-5 w-5" /> راسلنا الآن
            </a>
          </div>
        </section>
      )}
    </>
  )
}

function SectionTitle({ title, href }: { title: string; href?: string }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <h2 className="text-xl font-extrabold md:text-2xl">{title}</h2>
      {href && (
        <Link href={href} className="text-sm font-bold text-muted-foreground hover:text-ink">
          عرض الكل ←
        </Link>
      )}
    </div>
  )
}
