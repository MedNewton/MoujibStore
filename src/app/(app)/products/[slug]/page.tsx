import type { Metadata } from 'next'
import { Banknote, RotateCcw, Truck } from 'lucide-react'
import { draftMode } from 'next/headers'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React, { Suspense } from 'react'

import { Gallery } from '@/components/product/Gallery'
import { PurchasePanel } from '@/components/product/PurchasePanel'
import { RichText } from '@/components/RichText'
import { ProductGrid, productCardSelect } from '@/components/store/ProductCard'
import { discountPercent } from '@/components/store/PriceTag'
import { getPayloadClient, getSettings, productImage } from '@/lib/store'
import type { Category, Media, Product } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'

type Args = { params: Promise<{ slug: string }> }

const queryProductBySlug = async (slug: string) => {
  const { isEnabled: draft } = await draftMode()
  const payload = await getPayloadClient()
  const result = await payload.find({
    collection: 'products',
    depth: 3,
    draft,
    limit: 1,
    overrideAccess: draft,
    pagination: false,
    where: {
      and: [{ slug: { equals: decodeURIComponent(slug) } }, ...(draft ? [] : [{ _status: { equals: 'published' } }])],
    },
    populate: {
      variants: { title: true, priceInMAD: true, inventory: true, options: true },
    },
  })
  return result.docs?.[0] || null
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug } = await params
  const product = await queryProductBySlug(slug)
  if (!product) return {}
  const image = productImage(product)
  return {
    title: product.meta?.title || product.title,
    description: product.meta?.description || product.shortDescription || undefined,
    openGraph: image?.url ? { images: [{ url: image.url, alt: image.alt || product.title }] } : undefined,
  }
}

export default async function ProductPage({ params }: Args) {
  const { slug } = await params
  const [product, settings] = await Promise.all([queryProductBySlug(slug), getSettings()])
  if (!product) return notFound()

  const payload = await getPayloadClient()
  const gallery =
    product.gallery
      ?.filter((item) => typeof item.image === 'object')
      .map((item) => ({ ...item, image: item.image as Media })) || []
  const categories = (product.categories || []).filter((c): c is Category => typeof c === 'object')
  const discount = discountPercent(product.minPrice, product.compareAtPrice)

  // Related: chosen by hand, otherwise products from the same category
  let related = (product.relatedProducts || []).filter((p): p is Product => typeof p === 'object')
  if (!related.length && categories[0]) {
    const res = await payload.find({
      collection: 'products',
      where: {
        and: [
          { _status: { equals: 'published' } },
          { categories: { contains: categories[0].id } },
          { id: { not_equals: product.id } },
        ],
      },
      limit: 4,
      depth: 1,
      select: productCardSelect,
    })
    related = res.docs as Product[]
  }

  const url = `${getServerSideURL()}/products/${product.slug}`
  const image = productImage(product)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.shortDescription || undefined,
    image: image?.url,
    brand: product.brand || undefined,
    sku: product.sku || undefined,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'MAD',
      price: ((product.minPrice || 0) / 100).toFixed(2),
      availability: (product.totalStock || 0) > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url,
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container py-6 md:py-10">
        <nav className="mb-5 text-sm text-muted-foreground" aria-label="breadcrumb">
          <Link href="/" className="hover:text-ink">الرئيسية</Link>
          <span className="mx-2">/</span>
          {categories[0] ? (
            <Link href={`/category/${categories[0].slug}`} className="hover:text-ink">
              {categories[0].title}
            </Link>
          ) : (
            <Link href="/shop" className="hover:text-ink">المتجر</Link>
          )}
          <span className="mx-2">/</span>
          <span className="text-ink">{product.title}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative">
            {discount > 0 && (
              <span dir="ltr" className="absolute start-3 top-3 z-10 rounded-full bg-red-600 px-3 py-1 text-sm font-bold text-white">
                -{discount}%
              </span>
            )}
            <Suspense fallback={<div className="aspect-square rounded-3xl bg-card" />}>
              {gallery.length ? (
                <Gallery gallery={gallery} />
              ) : (
                <div className="flex aspect-square items-center justify-center rounded-3xl bg-card text-7xl">📦</div>
              )}
            </Suspense>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              {product.brand && <p className="text-sm font-bold text-muted-foreground">{product.brand}</p>}
              <h1 className="text-2xl font-extrabold leading-snug md:text-3xl">{product.title}</h1>
              {product.shortDescription && <p className="text-muted-foreground">{product.shortDescription}</p>}
            </div>

            <Suspense fallback={null}>
              <PurchasePanel product={product} whatsapp={settings.whatsapp} productUrl={url} />
            </Suspense>

            <ul className="grid gap-3 rounded-2xl bg-card p-4 text-sm">
              <li className="flex items-center gap-3">
                <Banknote className="h-5 w-5 shrink-0" /> الدفع نقدًا عند الاستلام - لا حاجة لبطاقة بنكية
              </li>
              <li className="flex items-center gap-3">
                <Truck className="h-5 w-5 shrink-0" /> {settings.deliveryInfo || 'التوصيل لجميع المدن المغربية'}
              </li>
              <li className="flex items-center gap-3">
                <RotateCcw className="h-5 w-5 shrink-0" /> تفقد المنتج عند الاستلام قبل الدفع
              </li>
            </ul>
          </div>
        </div>

        {product.description && (
          <section className="mt-12 max-w-3xl">
            <h2 className="mb-4 text-xl font-extrabold">وصف المنتج</h2>
            <RichText data={product.description} enableGutter={false} />
          </section>
        )}

        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-5 text-xl font-extrabold">قد يعجبك أيضًا</h2>
            <ProductGrid products={related} />
          </section>
        )}
      </div>
    </>
  )
}
