import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import type { Media, Product } from '@/payload-types'

import { discountPercent, PriceTag } from './PriceTag'

export type ProductCardData = Pick<
  Product,
  'id' | 'title' | 'slug' | 'gallery' | 'minPrice' | 'compareAtPrice' | 'totalStock' | 'enableVariants' | 'meta'
>

/** Fields to `select` when listing products for cards. */
export const productCardSelect = {
  title: true,
  slug: true,
  gallery: true,
  minPrice: true,
  compareAtPrice: true,
  totalStock: true,
  enableVariants: true,
  meta: true,
} as const

export function ProductCard({ product, priority }: { product: ProductCardData; priority?: boolean }) {
  const image =
    (product.gallery?.find((g) => typeof g.image === 'object')?.image as Media | undefined) ||
    (typeof product.meta?.image === 'object' ? (product.meta.image as Media) : undefined)
  const outOfStock = (product.totalStock ?? 0) <= 0
  const discount = discountPercent(product.minPrice, product.compareAtPrice)

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-square overflow-hidden bg-card">
        {image?.url ? (
          <Image
            src={image.url}
            alt={image.alt || product.title}
            fill
            priority={priority}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            className="object-contain p-3 transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl text-muted-foreground">📦</div>
        )}
        <div className="absolute start-2 top-2 flex flex-col gap-1">
          {discount > 0 && (
            <span dir="ltr" className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">-{discount}%</span>
          )}
          {outOfStock && (
            <span className="rounded-full bg-ink/80 px-2 py-0.5 text-xs font-bold text-white">نفدت الكمية</span>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug sm:text-base">{product.title}</h3>
        <div className="mt-auto">
          <PriceTag
            amount={product.minPrice}
            compareAt={product.compareAtPrice}
            from={Boolean(product.enableVariants)}
          />
        </div>
      </div>
    </Link>
  )
}

export function ProductGrid({ products }: { products: ProductCardData[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
      {products.map((product, i) => (
        <li key={product.id}>
          <ProductCard product={product} priority={i < 4} />
        </li>
      ))}
    </ul>
  )
}
