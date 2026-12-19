'use client'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Minus, Plus, ShoppingBag, Zap } from 'lucide-react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React, { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PriceTag } from '@/components/store/PriceTag'
import { WhatsAppIcon } from '@/components/store/WhatsAppIcon'
import { formatPrice } from '@/lib/currency'
import { whatsappLink } from '@/lib/whatsapp'
import type { Product, Variant, VariantOption, VariantType } from '@/payload-types'
import { cn } from '@/utilities/cn'

type Props = {
  product: Product
  whatsapp?: string | null
  productUrl: string
}

const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number | string }).id : v)

export function PurchasePanel({ product, whatsapp, productUrl }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { addItem, cart, isLoading } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [busy, setBusy] = useState(false)

  const variants = useMemo(
    () => (product.variants?.docs || []).filter((v): v is Variant => typeof v === 'object'),
    [product.variants],
  )
  const variantTypes = useMemo(
    () => (product.variantTypes || []).filter((t): t is VariantType => typeof t === 'object'),
    [product.variantTypes],
  )
  const hasVariants = Boolean(product.enableVariants && variants.length && variantTypes.length)

  // Selected option per variant type, from the URL (?type=optionID) so it is shareable.
  const selected: Record<string, string | null> = {}
  for (const type of variantTypes) selected[type.name] = searchParams.get(type.name)

  const selectedVariant = useMemo(() => {
    if (!hasVariants) return undefined
    const fromParam = variants.find((v) => String(v.id) === searchParams.get('variant'))
    if (fromParam) return fromParam
    const chosen = Object.values(selected).filter(Boolean) as string[]
    if (chosen.length !== variantTypes.length) return undefined
    return variants.find((v) => v.options?.every((o) => chosen.includes(String(idOf(o)))))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasVariants, variants, searchParams, variantTypes.length])

  const price = hasVariants ? (selectedVariant?.priceInMAD ?? product.minPrice) : product.priceInMAD
  const stock = hasVariants ? (selectedVariant ? selectedVariant.inventory || 0 : null) : product.inventory || 0
  const inCart =
    cart?.items?.find(
      (item) =>
        idOf(item.product) === product.id && (hasVariants ? idOf(item.variant) === selectedVariant?.id : true),
    )?.quantity || 0
  const available = stock === null ? null : Math.max(0, stock - inCart)
  const canBuy = (!hasVariants || Boolean(selectedVariant)) && (available ?? 0) > 0

  const optionAvailable = (type: VariantType, option: VariantOption) => {
    // An option is available if some in-stock variant has it and matches the other selected options.
    return variants.some(
      (v) =>
        (v.inventory || 0) > 0 &&
        v.options?.some((o) => String(idOf(o)) === String(option.id)) &&
        variantTypes.every((t) => {
          if (t.name === type.name || !selected[t.name]) return true
          return v.options?.some((o) => String(idOf(o)) === selected[t.name])
        }),
    )
  }

  const selectOption = (type: VariantType, option: VariantOption) => {
    const params = new URLSearchParams(searchParams.toString())
    params.delete('variant')
    params.set(type.name, String(option.id))
    router.replace(`${pathname}?${params.toString()}`, { scroll: false })
    setQuantity(1)
  }

  const add = async (goToCheckout: boolean) => {
    if (!canBuy) return
    setBusy(true)
    try {
      await addItem({ product: product.id, variant: selectedVariant?.id }, quantity)
      if (goToCheckout) router.push('/checkout')
      else toast.success('تمت إضافة المنتج إلى السلة 🛍️')
    } catch {
      toast.error('وقع خطأ، حاول مرة أخرى')
    } finally {
      setBusy(false)
    }
  }

  const variantText = selectedVariant
    ? ` (${selectedVariant.options?.map((o) => (typeof o === 'object' ? o.label : '')).join(' / ')})`
    : ''
  const wa = whatsappLink(
    whatsapp,
    `السلام عليكم، بغيت نطلب هاد المنتج:\n${product.title}${variantText}\nالكمية: ${quantity}\nالثمن: ${formatPrice(price)}\n${productUrl}`,
  )

  return (
    <div className="space-y-5">
      <PriceTag amount={price} compareAt={product.compareAtPrice} size="lg" from={hasVariants && !selectedVariant} />

      {hasVariants &&
        variantTypes.map((type) => {
          const options = (type.options?.docs || []).filter(
            (o): o is VariantOption =>
              typeof o === 'object' &&
              variants.some((v) => v.options?.some((vo) => String(idOf(vo)) === String(o.id))),
          )
          if (!options.length) return null
          return (
            <div key={type.id}>
              <p className="mb-2 text-sm font-bold">
                {type.label}
                {selected[type.name] && (
                  <span className="font-normal text-muted-foreground">
                    : {options.find((o) => String(o.id) === selected[type.name])?.label}
                  </span>
                )}
              </p>
              <div className="flex flex-wrap gap-2">
                {options.map((option) => {
                  const active = selected[type.name] === String(option.id)
                  const ok = optionAvailable(type, option)
                  return (
                    <button
                      type="button"
                      key={option.id}
                      onClick={() => selectOption(type, option)}
                      className={cn(
                        'min-w-12 rounded-xl border px-3 py-2 text-sm font-semibold transition',
                        active ? 'border-ink bg-ink text-white' : 'hover:border-ink',
                        !ok && 'text-muted-foreground line-through opacity-60',
                      )}
                      title={ok ? option.label : `${option.label} (غير متوفر)`}
                    >
                      {option.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}

      <div className="text-sm font-semibold">
        {stock === null ? (
          <span className="text-muted-foreground">اختر {variantTypes.map((t) => t.label).join(' و ')} لمعرفة التوفر</span>
        ) : stock <= 0 ? (
          <span className="text-red-600">● نفدت الكمية</span>
        ) : stock <= 5 ? (
          <span className="text-amber-600">● بقي {stock} فقط في المخزون</span>
        ) : (
          <span className="text-green-700">● متوفر في المخزون</span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-12 items-center rounded-full border">
          <button
            type="button"
            aria-label="إنقاص الكمية"
            className="flex h-12 w-12 items-center justify-center disabled:opacity-40"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="w-8 text-center font-bold">{quantity}</span>
          <button
            type="button"
            aria-label="زيادة الكمية"
            className="flex h-12 w-12 items-center justify-center disabled:opacity-40"
            onClick={() => setQuantity((q) => q + 1)}
            disabled={available !== null && quantity >= available}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
        <button
          type="button"
          onClick={() => add(false)}
          disabled={!canBuy || busy || isLoading}
          className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full border-2 border-ink px-5 font-bold transition hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ShoppingBag className="h-5 w-5" /> أضف إلى السلة
        </button>
      </div>

      <button
        type="button"
        onClick={() => add(true)}
        disabled={!canBuy || busy || isLoading}
        className="flex h-13 w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-lg font-extrabold text-ink transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Zap className="h-5 w-5" /> اطلب الآن - الدفع عند الاستلام
      </button>

      {wa && (
        <a
          href={wa}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 font-bold text-white transition hover:brightness-95"
        >
          <WhatsAppIcon className="h-5 w-5" /> اطلب عبر واتساب
        </a>
      )}
    </div>
  )
}
