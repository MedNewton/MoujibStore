import type { Metadata } from 'next'
import React from 'react'

import { CheckoutForm } from '@/components/store/CheckoutForm'
import { getSettings } from '@/lib/store'

export const metadata: Metadata = { title: 'إتمام الطلب', robots: { index: false } }

export default async function CheckoutPage() {
  const settings = await getSettings()
  return (
    <div className="container py-8 md:py-12">
      <h1 className="mb-2 text-2xl font-extrabold md:text-3xl">إتمام الطلب</h1>
      <p className="mb-8 text-muted-foreground">
        املأ معلوماتك وسنتصل بك لتأكيد الطلب. الدفع نقدًا عند الاستلام 💵
      </p>
      <CheckoutForm
        delivery={{
          fee: settings.deliveryFee ?? 0,
          freeFrom: settings.freeDeliveryFrom ?? null,
          cityFees: (settings.cityFees || []).map((c) => ({ city: c.city, fee: c.fee })),
        }}
        whatsapp={settings.whatsapp}
      />
    </div>
  )
}
