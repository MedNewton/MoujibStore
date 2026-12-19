'use client'

import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { ShoppingBag } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useMemo, useState } from 'react'

import { PriceTag } from '@/components/store/PriceTag'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import type { Media, Product, Variant } from '@/payload-types'

import { DeleteItemButton } from './DeleteItemButton'
import { EditItemQuantityButton } from './EditItemQuantityButton'
import { OpenCartButton } from './OpenCart'

/** Image of a cart line: the variant-specific image when there is one. */
export const cartItemImage = (product: Product, variant?: Variant | null): Media | undefined => {
  if (variant && typeof variant === 'object' && variant.options?.length) {
    const optionIDs = variant.options.map((o) => (typeof o === 'object' ? o.id : o))
    const match = product.gallery?.find((g) => {
      const id = typeof g.variantOption === 'object' ? g.variantOption?.id : g.variantOption
      return id !== undefined && id !== null && optionIDs.includes(id)
    })
    if (match && typeof match.image === 'object') return match.image
  }
  const first = product.gallery?.[0]?.image
  if (first && typeof first === 'object') return first
  return typeof product.meta?.image === 'object' && product.meta?.image ? product.meta.image : undefined
}

export const variantLabel = (variant?: Variant | number | null) =>
  variant && typeof variant === 'object'
    ? variant.options
        ?.map((o) => (typeof o === 'object' ? o.label : null))
        .filter(Boolean)
        .join(' / ') || variant.title
    : null

export function CartModal() {
  const { cart } = useCart()
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => setIsOpen(false), [pathname])

  const totalQuantity = useMemo(
    () => cart?.items?.reduce((quantity, item) => (item.quantity || 0) + quantity, 0) || undefined,
    [cart],
  )

  const isEmpty = !cart?.items?.length

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger asChild>
        <OpenCartButton quantity={totalQuantity} />
      </SheetTrigger>

      <SheetContent side="left" className="flex w-full flex-col sm:max-w-md" dir="rtl">
        <SheetHeader className="border-b text-start">
          <SheetTitle className="text-xl font-extrabold">سلة المشتريات</SheetTitle>
          <SheetDescription>
            {isEmpty ? 'السلة فارغة' : `${totalQuantity} منتج في السلة`}
          </SheetDescription>
        </SheetHeader>

        {isEmpty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <ShoppingBag className="h-16 w-16 text-muted-foreground" />
            <p className="text-lg font-bold">سلتك فارغة</p>
            <Button asChild className="rounded-full">
              <Link href="/shop">تصفح المنتجات</Link>
            </Button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y overflow-auto px-4">
              {cart?.items?.map((item, i) => {
                const product = item.product
                if (typeof product !== 'object' || !product?.slug) return null
                const variant = typeof item.variant === 'object' ? item.variant : null
                const image = cartItemImage(product, variant)
                const price = variant ? variant.priceInMAD : product.priceInMAD

                return (
                  <li className="flex gap-3 py-4" key={item.id || i}>
                    <Link
                      href={`/products/${product.slug}`}
                      className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border bg-card"
                    >
                      {image?.url && (
                        <Image
                          alt={image.alt || product.title}
                          className="h-full w-full object-contain p-1"
                          height={160}
                          src={image.url}
                          width={160}
                        />
                      )}
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <Link href={`/products/${product.slug}`} className="line-clamp-2 font-semibold leading-snug">
                        {product.title}
                      </Link>
                      {variant && <p className="text-sm text-muted-foreground">{variantLabel(variant)}</p>}
                      <div className="mt-auto flex items-center justify-between gap-2">
                        <PriceTag amount={price} size="sm" />
                        <div className="flex items-center gap-1">
                          <div className="flex h-8 items-center rounded-full border">
                            <EditItemQuantityButton item={item} type="minus" />
                            <span className="w-6 text-center text-sm font-bold">{item.quantity}</span>
                            <EditItemQuantityButton item={item} type="plus" />
                          </div>
                          <DeleteItemButton item={item} />
                        </div>
                      </div>
                    </div>
                  </li>
                )
              })}
            </ul>

            <div className="border-t p-4">
              <div className="mb-1 flex items-center justify-between text-base">
                <span className="font-semibold">المجموع</span>
                <PriceTag amount={cart?.subtotal} size="lg" />
              </div>
              <p className="mb-4 text-xs text-muted-foreground">ثمن التوصيل يُحسب في الخطوة التالية حسب المدينة.</p>
              <Button asChild className="h-12 w-full rounded-full bg-brand text-base font-extrabold text-ink hover:bg-brand-dark">
                <Link href="/checkout">إتمام الطلب - الدفع عند الاستلام</Link>
              </Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
