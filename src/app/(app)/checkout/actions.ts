'use server'

import { formatPrice } from '@/lib/currency'
import { normalizeMoroccanPhone } from '@/lib/phone'
import { deliveryFeeFor, getPayloadClient, getSettings } from '@/lib/store'

export type CheckoutInput = {
  items: { product: number | string; variant?: number | string | null; quantity: number }[]
  name: string
  phone: string
  city: string
  address: string
  notes?: string
  email?: string
  /** Honeypot: must stay empty (bots fill every field). */
  website?: string
}

export type CheckoutResult =
  | { ok: true; token: string; orderNumber: number }
  | { ok: false; error: string; fieldErrors?: Partial<Record<'name' | 'phone' | 'city' | 'address', string>> }

export async function placeOrder(input: CheckoutInput): Promise<CheckoutResult> {
  if (input.website) return { ok: false, error: 'تعذر إرسال الطلب.' }

  const fieldErrors: NonNullable<Extract<CheckoutResult, { ok: false }>['fieldErrors']> = {}
  const name = input.name?.trim()
  const city = input.city?.trim()
  const address = input.address?.trim()
  const phone = normalizeMoroccanPhone(input.phone)

  if (!name || name.length < 2) fieldErrors.name = 'المرجو إدخال الاسم الكامل'
  if (!phone) fieldErrors.phone = 'رقم الهاتف غير صحيح (مثال: 0612345678)'
  if (!city) fieldErrors.city = 'المرجو إدخال المدينة'
  if (!address || address.length < 5) fieldErrors.address = 'المرجو إدخال العنوان بالتفصيل'
  if (Object.keys(fieldErrors).length) {
    return { ok: false, error: 'المرجو تصحيح المعلومات', fieldErrors }
  }

  const items = (input.items || []).filter((i) => i.product && i.quantity > 0)
  if (!items.length) return { ok: false, error: 'السلة فارغة' }

  const payload = await getPayloadClient()
  const settings = await getSettings()

  // Re-check every price and stock level on the server: never trust the browser.
  const lines: { product: number; variant?: number; quantity: number; unitPrice: number; title: string }[] = []
  for (const item of items) {
    const product = await payload
      .findByID({ collection: 'products', id: item.product, depth: 0 })
      .catch(() => null)
    if (!product || product._status !== 'published') {
      return { ok: false, error: 'أحد المنتجات لم يعد متوفرًا. المرجو تحديث السلة.' }
    }

    let unitPrice = product.priceInMAD ?? null
    let stock = product.inventory ?? 0
    let title = product.title

    if (product.enableVariants) {
      if (!item.variant) return { ok: false, error: `المرجو اختيار النوع لـ "${product.title}"` }
      const variant = await payload
        .findByID({ collection: 'variants', id: item.variant, depth: 1 })
        .catch(() => null)
      const variantProduct = typeof variant?.product === 'object' ? variant?.product?.id : variant?.product
      if (!variant || variantProduct !== product.id) {
        return { ok: false, error: `النوع المختار لـ "${product.title}" غير متوفر` }
      }
      unitPrice = variant.priceInMAD ?? unitPrice
      stock = variant.inventory ?? 0
      const label = variant.options
        ?.map((o) => (typeof o === 'object' ? o.label : ''))
        .filter(Boolean)
        .join(' / ')
      title = `${product.title} - ${label || variant.title}`
    }

    if (typeof unitPrice !== 'number') return { ok: false, error: `ثمن "${product.title}" غير متوفر` }
    if (stock < item.quantity) {
      return {
        ok: false,
        error: stock > 0 ? `بقي فقط ${stock} من "${title}" في المخزون` : `"${title}" نفدت كميته`,
      }
    }

    lines.push({
      product: product.id,
      variant: product.enableVariants ? Number(item.variant) : undefined,
      quantity: Math.floor(item.quantity),
      unitPrice,
      title,
    })
  }

  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0)
  const deliveryFee = deliveryFeeFor(settings, city, subtotal)

  try {
    const order = await payload.create({
      collection: 'orders',
      overrideAccess: true,
      data: {
        status: 'pending',
        source: 'website',
        customerName: name!,
        phone: phone!,
        city: city!,
        address: address!,
        customerEmail: input.email?.trim() || undefined,
        customerNotes: input.notes?.trim() || undefined,
        items: lines,
        deliveryFee,
        discount: 0,
        currency: 'MAD',
      },
    })

    payload.logger.info(
      `New order #${order.orderNumber} from ${name} (${city}) - ${formatPrice(order.amount)}`,
    )
    return { ok: true, token: order.accessToken!, orderNumber: order.orderNumber! }
  } catch (error) {
    payload.logger.error({ err: error, msg: 'Checkout failed' })
    return { ok: false, error: 'وقع خطأ أثناء تسجيل الطلب. حاول مرة أخرى أو اطلب عبر واتساب.' }
  }
}
