import { ShoppingBag } from 'lucide-react'
import React from 'react'

export const OpenCartButton = React.forwardRef<
  HTMLButtonElement,
  React.ComponentProps<'button'> & { quantity?: number }
>(function OpenCartButton({ quantity, className, ...rest }, ref) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label="سلة المشتريات"
      className="relative flex h-11 items-center gap-2 rounded-xl bg-ink px-3 font-bold text-white transition hover:bg-ink/90"
      {...rest}
    >
      <ShoppingBag className="h-5 w-5" />
      <span className="hidden sm:inline">السلة</span>
      {quantity ? (
        <span className="absolute -top-1.5 -start-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs font-extrabold text-ink">
          {quantity}
        </span>
      ) : null}
    </button>
  )
})
