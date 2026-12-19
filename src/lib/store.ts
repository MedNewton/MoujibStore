import 'server-only'

import configPromise from '@payload-config'
import { getPayload } from 'payload'
import { unstable_cache } from 'next/cache'
import { cache } from 'react'

import type { Category, Media, Product, StoreSetting, Variant } from '@/payload-types'

export const getPayloadClient = cache(async () => getPayload({ config: configPromise }))

/** Store settings, cached for 60s (no need to rebuild anything after an edit). */
export const getSettings = unstable_cache(
  async (): Promise<StoreSetting> => {
    const payload = await getPayloadClient()
    return payload.findGlobal({ slug: 'store-settings', depth: 0 })
  },
  ['store-settings'],
  { revalidate: 60, tags: ['store-settings'] },
)

export const getCategories = unstable_cache(
  async (): Promise<Category[]> => {
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'categories',
      sort: 'sortOrder',
      limit: 100,
      depth: 1,
      pagination: false,
    })
    return docs
  },
  ['categories'],
  { revalidate: 60, tags: ['categories'] },
)

/** Delivery fee for a city (amounts in centimes). */
export const deliveryFeeFor = (settings: StoreSetting, city: string | undefined, subtotal: number) => {
  if (settings.freeDeliveryFrom && subtotal >= settings.freeDeliveryFrom) return 0
  const normalized = (city || '').trim().toLowerCase()
  const match = settings.cityFees?.find((c) => c.city.trim().toLowerCase() === normalized)
  return match ? match.fee : (settings.deliveryFee ?? 0)
}

export const productImage = (product: Product, variant?: Variant | null): Media | undefined => {
  const gallery = product.gallery || []
  if (variant?.options?.length) {
    const optionIDs = variant.options.map((o) => (typeof o === 'object' ? o.id : o))
    const match = gallery.find((g) => {
      const id = typeof g.variantOption === 'object' ? g.variantOption?.id : g.variantOption
      return id !== undefined && id !== null && optionIDs.includes(id)
    })
    if (match && typeof match.image === 'object') return match.image
  }
  const first = gallery.find((g) => typeof g.image === 'object')?.image
  if (first && typeof first === 'object') return first
  return typeof product.meta?.image === 'object' && product.meta.image ? product.meta.image : undefined
}
