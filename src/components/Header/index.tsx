import Link from 'next/link'
import React, { Suspense } from 'react'

import { Cart } from '@/components/Cart'
import { OpenCartButton } from '@/components/Cart/OpenCart'
import { Logo } from '@/components/Logo/Logo'
import { SearchBox } from '@/components/store/SearchBox'
import { getCategories, getSettings } from '@/lib/store'

import { MobileMenu } from './MobileMenu'

export async function Header() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()])

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      {settings.announcement && (
        <div className="bg-ink px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">
          {settings.announcement}
        </div>
      )}
      <div className="border-b">
        <div className="container flex items-center gap-3 py-3 md:gap-6">
          <div className="md:hidden">
            <Suspense fallback={null}>
              <MobileMenu
                categories={categories.map((c) => ({ title: c.title, slug: c.slug }))}
                phone={settings.phone}
              />
            </Suspense>
          </div>
          <Link href="/" aria-label="الصفحة الرئيسية" className="shrink-0">
            <Logo />
          </Link>
          <div className="hidden flex-1 md:block">
            <Suspense fallback={null}>
              <SearchBox />
            </Suspense>
          </div>
          <div className="ms-auto flex items-center gap-2 md:ms-0">
            {settings.phone && (
              <a
                href={`tel:${settings.phone}`}
                className="hidden flex-col items-end text-xs leading-tight lg:flex"
              >
                <span className="text-muted-foreground">للطلب عبر الهاتف</span>
                <span className="ltr-nums font-bold">{settings.phone}</span>
              </a>
            )}
            <Suspense fallback={<OpenCartButton />}>
              <Cart />
            </Suspense>
          </div>
        </div>
        <div className="container pb-3 md:hidden">
          <Suspense fallback={null}>
            <SearchBox />
          </Suspense>
        </div>
        <nav className="hidden border-t md:block" aria-label="الفئات">
          <ul className="container no-scrollbar flex items-center gap-1 overflow-x-auto py-1.5 text-sm font-semibold">
            <li>
              <Link className="block rounded-full px-3 py-1.5 hover:bg-card" href="/shop">
                كل المنتجات
              </Link>
            </li>
            {categories.map((category) => (
              <li key={category.id}>
                <Link
                  className="block whitespace-nowrap rounded-full px-3 py-1.5 hover:bg-card"
                  href={`/category/${category.slug}`}
                >
                  {category.title}
                </Link>
              </li>
            ))}
            <li>
              <Link
                className="block whitespace-nowrap rounded-full bg-brand/20 px-3 py-1.5 text-ink hover:bg-brand/40"
                href="/shop?sale=1"
              >
                🔥 العروض
              </Link>
            </li>
            <li className="ms-auto">
              <Link className="block whitespace-nowrap rounded-full px-3 py-1.5 hover:bg-card" href="/track">
                تتبع طلبك
              </Link>
            </li>
            <li>
              <Link className="block whitespace-nowrap rounded-full px-3 py-1.5 hover:bg-card" href="/contact">
                اتصل بنا
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}
