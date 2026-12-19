import React from 'react'

import { formatPrice } from '@/lib/currency'
import { cn } from '@/utilities/cn'

type Props = {
  amount?: number | null
  compareAt?: number | null
  className?: string
  size?: 'sm' | 'md' | 'lg'
  from?: boolean
}

/** Price in dirhams, with optional crossed-out old price. */
export function PriceTag({ amount, compareAt, className, size = 'md', from }: Props) {
  if (typeof amount !== 'number') return null
  const onSale = typeof compareAt === 'number' && compareAt > amount
  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-2', className)}>
      {from && <span className="text-xs text-muted-foreground">ابتداءً من</span>}
      <span
        className={cn('font-extrabold text-ink', {
          'text-sm': size === 'sm',
          'text-base': size === 'md',
          'text-2xl': size === 'lg',
        })}
      >
        {formatPrice(amount)}
      </span>
      {onSale && (
        <span className={cn('text-muted-foreground line-through', size === 'lg' ? 'text-base' : 'text-xs')}>
          {formatPrice(compareAt)}
        </span>
      )}
    </span>
  )
}

export const discountPercent = (amount?: number | null, compareAt?: number | null) =>
  typeof amount === 'number' && typeof compareAt === 'number' && compareAt > amount
    ? Math.round((1 - amount / compareAt) * 100)
    : 0
