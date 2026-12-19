'use client'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Loader2, ShieldCheck } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useMemo, useState, useTransition } from 'react'

import { placeOrder, type CheckoutResult } from '@/app/(app)/checkout/actions'
import { cartItemImage, variantLabel } from '@/components/Cart/CartModal'
import { formatPrice } from '@/lib/currency'
import { MOROCCAN_CITIES } from '@/lib/cities'
import { cn } from '@/utilities/cn'

type Props = {
  delivery: { fee: number; freeFrom: number | null; cityFees: { city: string; fee: number }[] }
  whatsapp?: string | null
}

type FieldErrors = Extract<CheckoutResult, { ok: false }>['fieldErrors']

export function CheckoutForm({ delivery }: Props) {
  const router = useRouter()
  const { cart, clearCart } = useCart()
  const [city, setCity] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [pending, startTransition] = useTransition()

  const items = cart?.items || []
  const subtotal = cart?.subtotal || 0
  const deliveryFee = useMemo(() => {
    if (delivery.freeFrom && subtotal >= delivery.freeFrom) return 0
    const match = delivery.cityFees.find((c) => c.city.trim().toLowerCase() === city.trim().toLowerCase())
    return match ? match.fee : delivery.fee
  }, [city, delivery, subtotal])

  if (!items.length) {
    return (
      <div className="rounded-3xl border border-dashed p-12 text-center">
        <p className="text-lg font-bold">سلتك فارغة</p>
        <Link href="/shop" className="mt-4 inline-block rounded-full bg-ink px-6 py-2.5 font-bold text-white">
          تصفح المنتجات
        </Link>
      </div>
    )
  }

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setError(null)
    setFieldErrors({})
    startTransition(async () => {
      const result = await placeOrder({
        items: items.map((item) => ({
          product: typeof item.product === 'object' ? item.product.id : item.product,
          variant: item.variant ? (typeof item.variant === 'object' ? item.variant.id : item.variant) : null,
          quantity: item.quantity,
        })),
        name: String(form.get('name') || ''),
        phone: String(form.get('phone') || ''),
        city: String(form.get('city') || ''),
        address: String(form.get('address') || ''),
        notes: String(form.get('notes') || ''),
        website: String(form.get('website') || ''),
      })
      if (result.ok) {
        await clearCart().catch(() => {})
        router.push(`/order/${result.token}`)
      } else {
        setError(result.error)
        setFieldErrors(result.fieldErrors || {})
      }
    })
  }

  const inputClass = (invalid?: boolean) =>
    cn(
      'h-12 w-full rounded-xl border bg-white px-4 outline-none transition focus:border-ink',
      invalid && 'border-red-500',
    )

  return (
    <form onSubmit={onSubmit} className="grid gap-8 lg:grid-cols-[1fr_400px]" noValidate>
      <div className="space-y-5 rounded-3xl border p-5 md:p-8">
        <h2 className="text-lg font-extrabold">معلومات التوصيل</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="الاسم الكامل" error={fieldErrors?.name}>
            <input name="name" autoComplete="name" required className={inputClass(!!fieldErrors?.name)} />
          </Field>
          <Field label="رقم الهاتف" error={fieldErrors?.phone}>
            <input
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="06XXXXXXXX"
              dir="ltr"
              required
              className={cn(inputClass(!!fieldErrors?.phone), 'text-right')}
            />
          </Field>
        </div>
        <Field label="المدينة" error={fieldErrors?.city}>
          <input
            name="city"
            list="cities"
            autoComplete="address-level2"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={inputClass(!!fieldErrors?.city)}
          />
          <datalist id="cities">
            {MOROCCAN_CITIES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </Field>
        <Field label="العنوان بالتفصيل (الحي، الشارع، رقم المنزل)" error={fieldErrors?.address}>
          <textarea
            name="address"
            autoComplete="street-address"
            rows={3}
            required
            className={cn(inputClass(!!fieldErrors?.address), 'h-auto py-3')}
          />
        </Field>
        <Field label="ملاحظات (اختياري)">
          <textarea
            name="notes"
            rows={2}
            placeholder="مثلا: أفضل وقت للاتصال..."
            className={cn(inputClass(), 'h-auto py-3')}
          />
        </Field>
        {/* Honeypot (hidden from humans) */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      </div>

      <aside className="h-fit space-y-4 rounded-3xl bg-card p-5 md:p-6 lg:sticky lg:top-40">
        <h2 className="text-lg font-extrabold">ملخص الطلب</h2>
        <ul className="divide-y">
          {items.map((item, i) => {
            const product = typeof item.product === 'object' ? item.product : null
            if (!product) return null
            const variant = typeof item.variant === 'object' ? item.variant : null
            const image = cartItemImage(product, variant)
            const price = variant ? variant.priceInMAD : product.priceInMAD
            return (
              <li key={item.id || i} className="flex items-center gap-3 py-3">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border bg-white">
                  {image?.url && <Image src={image.url} alt="" fill sizes="56px" className="object-contain p-1" />}
                  <span className="absolute -top-0 end-0 rounded-bl-lg bg-ink px-1.5 text-xs font-bold text-white">
                    {item.quantity}
                  </span>
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-1 text-sm font-semibold">{product.title}</span>
                  {variant && <span className="block text-xs text-muted-foreground">{variantLabel(variant)}</span>}
                </span>
                <span className="text-sm font-bold">{formatPrice((price || 0) * item.quantity)}</span>
              </li>
            )
          })}
        </ul>
        <dl className="space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <dt>المجموع الفرعي</dt>
            <dd className="font-semibold">{formatPrice(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>التوصيل {city && <span className="text-muted-foreground">({city})</span>}</dt>
            <dd className="font-semibold">{deliveryFee === 0 ? 'مجاني 🎉' : formatPrice(deliveryFee)}</dd>
          </div>
          {delivery.freeFrom && subtotal < delivery.freeFrom ? (
            <p className="rounded-lg bg-brand/20 px-3 py-2 text-xs">
              أضف {formatPrice(delivery.freeFrom - subtotal)} للحصول على توصيل مجاني
            </p>
          ) : null}
          <div className="flex justify-between border-t pt-3 text-lg">
            <dt className="font-bold">المجموع</dt>
            <dd className="font-extrabold">{formatPrice(subtotal + deliveryFee)}</dd>
          </div>
        </dl>

        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-brand text-lg font-extrabold text-ink transition hover:bg-brand-dark disabled:opacity-60"
        >
          {pending && <Loader2 className="h-5 w-5 animate-spin" />}
          تأكيد الطلب
        </button>
        <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4" /> الدفع نقدًا عند الاستلام. لن تدفع أي شيء الآن.
        </p>
      </aside>
    </form>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-bold">{label}</span>
      {children}
      {error && <span className="block text-xs font-semibold text-red-600">{error}</span>}
    </label>
  )
}
