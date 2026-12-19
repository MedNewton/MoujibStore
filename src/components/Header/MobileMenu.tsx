'use client'

import { MenuIcon, Phone } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import React, { useEffect, useState } from 'react'

import { Logo } from '@/components/Logo/Logo'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

type Props = {
  categories: { title: string; slug?: string | null }[]
  phone?: string | null
}

export function MobileMenu({ categories, phone }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => setIsOpen(false), [pathname, searchParams])

  const linkClass = 'block rounded-lg px-3 py-2.5 font-semibold hover:bg-card'

  return (
    <Sheet onOpenChange={setIsOpen} open={isOpen}>
      <SheetTrigger
        aria-label="القائمة"
        className="flex h-11 w-11 items-center justify-center rounded-xl border text-ink"
      >
        <MenuIcon className="h-5" />
      </SheetTrigger>
      <SheetContent side="right" className="overflow-y-auto px-4" dir="rtl">
        <SheetHeader className="px-0 pt-4 pb-0 text-start">
          <SheetTitle>
            <Logo />
          </SheetTitle>
          <SheetDescription className="sr-only">قائمة التنقل</SheetDescription>
        </SheetHeader>
        <nav className="flex flex-col gap-1 py-4">
          <Link className={linkClass} href="/">الرئيسية</Link>
          <Link className={linkClass} href="/shop">كل المنتجات</Link>
          <Link className={linkClass} href="/shop?sale=1">🔥 العروض</Link>
          <p className="mt-4 px-3 text-xs font-bold text-muted-foreground">الفئات</p>
          {categories.map((c) => (
            <Link className={linkClass} href={`/category/${c.slug}`} key={c.slug}>
              {c.title}
            </Link>
          ))}
          <p className="mt-4 px-3 text-xs font-bold text-muted-foreground">مساعدة</p>
          <Link className={linkClass} href="/track">تتبع طلبك</Link>
          <Link className={linkClass} href="/contact">اتصل بنا</Link>
          {phone && (
            <a className={`${linkClass} flex items-center gap-2`} href={`tel:${phone}`}>
              <Phone className="h-4" /> <span className="ltr-nums">{phone}</span>
            </a>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  )
}
