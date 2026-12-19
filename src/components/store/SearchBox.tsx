'use client'

import { SearchIcon } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import React from 'react'

export function SearchBox() {
  const router = useRouter()
  const searchParams = useSearchParams()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = (new FormData(e.currentTarget).get('q') as string)?.trim()
    router.push(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop')
  }

  return (
    <form onSubmit={onSubmit} role="search" className="relative w-full max-w-xl">
      <input
        key={searchParams?.get('q')}
        type="search"
        name="q"
        placeholder="ابحث عن منتج: شاحن، كوك، سماعات..."
        autoComplete="off"
        defaultValue={searchParams?.get('q') || ''}
        className="h-11 w-full rounded-full border bg-card pe-11 ps-4 text-sm outline-none transition focus:border-ink focus:bg-white"
      />
      <button
        type="submit"
        aria-label="بحث"
        className="absolute end-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-ink text-white"
      >
        <SearchIcon className="h-4 w-4" />
      </button>
    </form>
  )
}
