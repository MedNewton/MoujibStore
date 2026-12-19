import { cn } from '@/utilities/cn'
import React from 'react'

import { MarkShapes } from './MarkShapes'

/** The Mobix Tech mark: a phone with a charging bolt. */
export function LogoMark({
  className,
  title = 'Mobix Tech',
}: {
  className?: string
  title?: string
}) {
  return (
    <svg
      viewBox="0 0 64 64"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={title}
      className={cn('h-10 w-10 shrink-0', className)}
    >
      <MarkShapes />
    </svg>
  )
}

/** Full logo: mark + "Mobix Tech" wordmark + Arabic name. */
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
          Mobix
          <span
            className={cn('ms-1 font-semibold', tone === 'light' ? 'text-brand' : 'text-ink/70')}
          >
            Tech
          </span>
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
            موبيكس تك
          </span>
        )}
      </span>
    </span>
  )
}
