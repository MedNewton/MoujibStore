import { cn } from '@/utilities/cn'
import React from 'react'

/** The MoujibStore mark: a shopping bag with a charging bolt. */
export function LogoMark({ className, title = 'MoujibStore' }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={cn('h-10 w-10 shrink-0', className)}
    >
      <rect width="64" height="64" rx="15" fill="#0E0E10" />
      <path
        d="M24 23v-3.5a8 8 0 0 1 16 0V23"
        fill="none"
        stroke="#FFC21A"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M17.2 22h29.6a3 3 0 0 1 3 2.8l1.9 24.4a4 4 0 0 1-4 4.3H16.3a4 4 0 0 1-4-4.3l1.9-24.4a3 3 0 0 1 3-2.8z"
        fill="#FFC21A"
      />
      <path d="M35.2 26.5 25 39.6h6.4l-2.6 10.4L39.4 36h-6.6l2.4-9.5z" fill="#0E0E10" />
    </svg>
  )
}

/** Full logo: mark + "MoujibStore" wordmark + Arabic name. */
export function Logo({
  className,
  tone = 'dark',
  showArabic = true,
}: {
  className?: string
  /** `dark` = dark text (for light backgrounds), `light` = white text (for dark backgrounds) */
  tone?: 'dark' | 'light'
  showArabic?: boolean
}) {
  return (
    <span dir="ltr" className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-display text-[1.35rem] font-extrabold tracking-tight',
            tone === 'light' ? 'text-white' : 'text-ink',
          )}
        >
          Moujib
          <span className={tone === 'light' ? 'text-brand' : 'text-ink'}>Store</span>
          <span className="text-brand">.</span>
        </span>
        {showArabic && (
          <span
            dir="rtl"
            className={cn(
              'mt-0.5 text-[0.7rem] font-semibold',
              tone === 'light' ? 'text-white/70' : 'text-ink/60',
            )}
          >
            مجيب ستور
          </span>
        )}
      </span>
    </span>
  )
}
