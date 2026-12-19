'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import React from 'react'

const OPTIONS = [
  { value: 'featured', label: 'المقترحة' },
  { value: 'new', label: 'الأحدث' },
  { value: 'price-asc', label: 'السعر: من الأقل للأعلى' },
  { value: 'price-desc', label: 'السعر: من الأعلى للأقل' },
  { value: 'name', label: 'الاسم' },
]

export function SortSelect({ value }: { value: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  return (
    <label className="flex items-center gap-2 text-sm">
      <span className="text-muted-foreground">ترتيب حسب</span>
      <select
        value={value}
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString())
          if (e.target.value === 'featured') params.delete('sort')
          else params.set('sort', e.target.value)
          params.delete('page')
          const qs = params.toString()
          router.push(qs ? `${pathname}?${qs}` : pathname)
        }}
        className="h-10 rounded-full border bg-white px-3 font-semibold"
      >
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}
