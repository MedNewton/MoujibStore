import Link from 'next/link'
import type { Where } from 'payload'
import React from 'react'

import { getCategories, getPayloadClient } from '@/lib/store'
import { cn } from '@/utilities/cn'

import { ProductGrid, productCardSelect } from './ProductCard'
import { SortSelect } from './SortSelect'

export type ListingParams = {
  q?: string
  category?: string
  sort?: string
  min?: string
  max?: string
  stock?: string
  sale?: string
  page?: string
}

const SORTS: Record<string, string | string[]> = {
  new: '-createdAt',
  'price-asc': 'minPrice',
  'price-desc': '-minPrice',
  name: 'title',
  featured: ['-featured', '-createdAt'],
}

const PAGE_SIZE = 24

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)

export const parseListingParams = (sp: Record<string, string | string[] | undefined>): ListingParams => ({
  q: one(sp.q)?.trim() || undefined,
  category: one(sp.category) || undefined,
  sort: one(sp.sort) || undefined,
  min: one(sp.min) || undefined,
  max: one(sp.max) || undefined,
  stock: one(sp.stock) || undefined,
  sale: one(sp.sale) || undefined,
  page: one(sp.page) || undefined,
})

/** Product listing with filters/sorting/pagination. Used by /shop and /category/[slug]. */
export async function ProductListing({
  params,
  basePath,
  fixedCategory,
}: {
  params: ListingParams
  basePath: string
  /** When set (category page), the category filter is fixed. */
  fixedCategory?: string
}) {
  const payload = await getPayloadClient()
  const categories = await getCategories()
  const categorySlug = fixedCategory || params.category
  const category = categories.find((c) => c.slug === categorySlug)
  const page = Math.max(1, Number(params.page) || 1)
  const minDh = Number(params.min)
  const maxDh = Number(params.max)

  const and: Where[] = [{ _status: { equals: 'published' } }]
  if (params.q) {
    and.push({
      or: [
        { title: { like: params.q } },
        { brand: { like: params.q } },
        { shortDescription: { like: params.q } },
        { searchKeywords: { like: params.q } },
        { sku: { equals: params.q } },
      ],
    })
  }
  if (category) and.push({ categories: { contains: category.id } })
  if (minDh > 0) and.push({ minPrice: { greater_than_equal: Math.round(minDh * 100) } })
  if (maxDh > 0) and.push({ minPrice: { less_than_equal: Math.round(maxDh * 100) } })
  if (params.stock === '1') and.push({ totalStock: { greater_than: 0 } })
  if (params.sale === '1') and.push({ compareAtPrice: { greater_than: 0 } })

  const result = await payload.find({
    collection: 'products',
    where: { and },
    sort: SORTS[params.sort || ''] || SORTS.featured,
    limit: PAGE_SIZE,
    page,
    depth: 1,
    select: productCardSelect,
  })

  const buildHref = (overrides: Partial<ListingParams>) => {
    const next = { ...params, ...overrides }
    if (fixedCategory) delete next.category
    const query = new URLSearchParams(
      Object.entries(next).filter(([, v]) => v !== undefined && v !== '') as [string, string][],
    ).toString()
    return query ? `${basePath}?${query}` : basePath
  }

  const title = category
    ? category.title
    : params.sale === '1'
      ? 'العروض والتخفيضات'
      : params.q
        ? `نتائج البحث عن "${params.q}"`
        : 'كل المنتجات'

  const hasFilters = Boolean(params.min || params.max || params.stock || params.sale || params.q)

  const filters = (
    <form method="get" action={basePath} className="space-y-6">
      {params.q && <input type="hidden" name="q" value={params.q} />}
      {params.sort && <input type="hidden" name="sort" value={params.sort} />}
      {!fixedCategory && (
        <div>
          <h3 className="mb-3 font-bold">الفئات</h3>
          <ul className="space-y-1 text-sm">
            <li>
              <Link
                href={buildHref({ category: undefined, page: undefined })}
                className={cn('block rounded-lg px-2 py-1.5 hover:bg-card', !category && 'bg-card font-bold')}
              >
                الكل
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={buildHref({ category: c.slug || undefined, page: undefined })}
                  className={cn(
                    'block rounded-lg px-2 py-1.5 hover:bg-card',
                    category?.id === c.id && 'bg-card font-bold',
                  )}
                >
                  {c.title}
                </Link>
              </li>
            ))}
          </ul>
          {category && <input type="hidden" name="category" value={category.slug || ''} />}
        </div>
      )}
      {fixedCategory && categories.length > 1 && (
        <div>
          <h3 className="mb-3 font-bold">فئات أخرى</h3>
          <ul className="space-y-1 text-sm">
            {categories
              .filter((c) => c.slug !== fixedCategory)
              .map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`} className="block rounded-lg px-2 py-1.5 hover:bg-card">
                    {c.title}
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      )}
      <div>
        <h3 className="mb-3 font-bold">السعر (درهم)</h3>
        <div className="flex items-center gap-2">
          <input
            name="min"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="من"
            defaultValue={params.min}
            className="h-10 w-full rounded-lg border px-3 text-sm"
          />
          <span className="text-muted-foreground">-</span>
          <input
            name="max"
            type="number"
            min={0}
            inputMode="numeric"
            placeholder="إلى"
            defaultValue={params.max}
            className="h-10 w-full rounded-lg border px-3 text-sm"
          />
        </div>
      </div>
      <div className="space-y-2 text-sm">
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" name="stock" value="1" defaultChecked={params.stock === '1'} className="h-4 w-4 accent-ink" />
          المتوفر فقط
        </label>
        <label className="flex cursor-pointer items-center gap-2">
          <input type="checkbox" name="sale" value="1" defaultChecked={params.sale === '1'} className="h-4 w-4 accent-ink" />
          في تخفيض
        </label>
      </div>
      <div className="flex gap-2">
        <button type="submit" className="h-10 flex-1 rounded-full bg-ink px-4 text-sm font-bold text-white">
          تطبيق
        </button>
        {hasFilters && (
          <Link
            href={fixedCategory ? basePath : category ? `${basePath}?category=${category.slug}` : basePath}
            className="flex h-10 items-center rounded-full border px-4 text-sm font-semibold"
          >
            مسح
          </Link>
        )}
      </div>
    </form>
  )

  return (
    <div className="container py-6 md:py-10">
      <nav className="mb-4 text-sm text-muted-foreground" aria-label="breadcrumb">
        <Link href="/" className="hover:text-ink">الرئيسية</Link>
        <span className="mx-2">/</span>
        <Link href="/shop" className="hover:text-ink">المتجر</Link>
        {category && (
          <>
            <span className="mx-2">/</span>
            <span className="text-ink">{category.title}</span>
          </>
        )}
      </nav>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold md:text-3xl">{title}</h1>
          {category?.description && <p className="mt-1 text-muted-foreground">{category.description}</p>}
          <p className="mt-1 text-sm text-muted-foreground">{result.totalDocs} منتج</p>
        </div>
        <SortSelect value={params.sort || 'featured'} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside>
          <details className="rounded-2xl border p-4 lg:hidden" open={hasFilters}>
            <summary className="cursor-pointer font-bold">الفلاتر والفئات</summary>
            <div className="pt-4">{filters}</div>
          </details>
          <div className="sticky top-40 hidden rounded-2xl border p-4 lg:block">{filters}</div>
        </aside>

        <div>
          {result.docs.length ? (
            <ProductGrid products={result.docs as any} />
          ) : (
            <div className="rounded-2xl border border-dashed p-12 text-center">
              <p className="text-lg font-bold">لا توجد منتجات مطابقة</p>
              <p className="mt-1 text-muted-foreground">جرب كلمات بحث أخرى أو امسح الفلاتر.</p>
              <Link href="/shop" className="mt-4 inline-block rounded-full bg-ink px-5 py-2 text-sm font-bold text-white">
                كل المنتجات
              </Link>
            </div>
          )}

          {result.totalPages > 1 && (
            <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label="الصفحات">
              {Array.from({ length: result.totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={buildHref({ page: p === 1 ? undefined : String(p) })}
                  aria-current={p === page ? 'page' : undefined}
                  className={cn(
                    'flex h-10 min-w-10 items-center justify-center rounded-full border px-3 text-sm font-bold',
                    p === page && 'border-ink bg-ink text-white',
                  )}
                >
                  {p}
                </Link>
              ))}
            </nav>
          )}
        </div>
      </div>
    </div>
  )
}
