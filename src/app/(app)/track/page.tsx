import type { Metadata } from 'next'
import React from 'react'

import { OrderProgress, OrderSummary, statusLabel } from '@/components/store/OrderSummary'
import { normalizeMoroccanPhone } from '@/lib/phone'
import { getPayloadClient } from '@/lib/store'

export const metadata: Metadata = { title: 'تتبع طلبك' }

type Props = { searchParams: Promise<{ order?: string; phone?: string }> }

export default async function TrackPage({ searchParams }: Props) {
  const { order: orderNumber, phone } = await searchParams
  const searched = Boolean(orderNumber && phone)
  let order = null

  if (searched) {
    const normalized = normalizeMoroccanPhone(phone!) || phone!.replace(/[^\d+]/g, '')
    const payload = await getPayloadClient()
    const { docs } = await payload.find({
      collection: 'orders',
      where: {
        and: [{ orderNumber: { equals: Number(orderNumber) || -1 } }, { phone: { equals: normalized } }],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    order = docs[0] || null
  }

  return (
    <div className="container max-w-2xl py-10 md:py-16">
      <h1 className="text-2xl font-extrabold md:text-3xl">تتبع طلبك</h1>
      <p className="mt-2 text-muted-foreground">أدخل رقم الطلب ورقم الهاتف الذي استعملته عند الطلب.</p>

      <form method="get" className="mt-6 grid gap-3 rounded-3xl border p-5 sm:grid-cols-[1fr_1fr_auto]">
        <input
          name="order"
          inputMode="numeric"
          placeholder="رقم الطلب (مثلا 1001)"
          defaultValue={orderNumber}
          required
          className="h-12 rounded-xl border px-4"
        />
        <input
          name="phone"
          type="tel"
          inputMode="tel"
          placeholder="رقم الهاتف"
          defaultValue={phone}
          required
          className="h-12 rounded-xl border px-4"
        />
        <button className="h-12 rounded-full bg-ink px-6 font-bold text-white">بحث</button>
      </form>

      {searched &&
        (order ? (
          <div className="mt-6 space-y-6 rounded-3xl border p-5 md:p-8">
            <p className="text-lg font-bold">
              الطلب <span className="ltr-nums">#{order.orderNumber}</span>: {statusLabel(order.status)}
            </p>
            <OrderProgress status={order.status} />
            <OrderSummary order={order} />
          </div>
        ) : (
          <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 font-semibold text-red-700">
            لم نجد طلبًا بهذه المعلومات. تأكد من رقم الطلب ورقم الهاتف.
          </p>
        ))}
    </div>
  )
}
