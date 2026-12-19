import Link from 'next/link'
import React from 'react'

export default function NotFound() {
  return (
    <div className="container py-24 text-center">
      <p className="text-7xl font-extrabold text-brand">404</p>
      <h1 className="mt-4 text-2xl font-extrabold">الصفحة غير موجودة</h1>
      <p className="mt-2 text-muted-foreground">ربما تم حذف هذا المنتج أو تغيير رابطه.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href="/" className="rounded-full bg-ink px-6 py-3 font-bold text-white">الرئيسية</Link>
        <Link href="/shop" className="rounded-full border px-6 py-3 font-bold">تصفح المنتجات</Link>
      </div>
    </div>
  )
}
