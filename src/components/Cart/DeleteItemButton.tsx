'use client'

import type { CartItem } from '@/components/Cart'
import { useCart } from '@payloadcms/plugin-ecommerce/client/react'
import { Trash2 } from 'lucide-react'
import React from 'react'

export function DeleteItemButton({ item }: { item: CartItem }) {
  const { isLoading, removeItem } = useCart()
  const itemId = item.id

  return (
    <button
      aria-label="حذف من السلة"
      className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
      disabled={!itemId || isLoading}
      onClick={() => itemId && removeItem(itemId)}
      type="button"
    >
      <Trash2 className="h-4 w-4" />
    </button>
  )
}
