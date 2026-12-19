import { CheckCircle2 } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'

import { OrderProgress, OrderSummary } from '@/components/store/OrderSummary'
import { WhatsAppIcon } from '@/components/store/WhatsAppIcon'
import { formatPrice } from '@/lib/currency'
import { getPayloadClient, getSettings } from '@/lib/store'
import { whatsappLink } from '@/lib/whatsapp'

export const metadata: Metadata = { title: 'تم تسجيل طلبك', robots: { index: false } }

type Props = { params: Promise<{ token: string }> }

export default async function OrderPage({ params }: Props) {
  const { token } = await params
  const payload = await getPayloadClient()
  const [{ docs }, settings] = await Promise.all([
    payload.find({
      collection: 'orders',
      where: { accessToken: { equals: token } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    }),
    getSettings(),
  ])
  const order = docs[0]
  if (!order) notFound()

  const wa = whatsappLink(
    settings.whatsapp,
    `السلام عليكم، سجلت طلب رقم ${order.orderNumber} باسم ${order.customerName} (${formatPrice(order.amount)}). بغيت نأكدو.`,
  )

  return (
    <div className="container max-w-2xl py-10 md:py-16">
      <div className="mb-8 text-center">
        <CheckCircle2 className="mx-auto mb-4 h-16 w-16 text-green-600" />
        <h1 className="text-2xl font-extrabold md:text-3xl">شكرًا {order.customerName}! تم تسجيل طلبك ✅</h1>
        <p className="mt-2 text-muted-foreground">
          رقم الطلب: <strong className="ltr-nums text-ink">#{order.orderNumber}</strong> · سنتصل بك على الرقم{' '}
          <strong className="ltr-nums text-ink">{order.phone}</strong> لتأكيد الطلب.
        </p>
      </div>

      <div className="space-y-6 rounded-3xl border p-5 md:p-8">
        <OrderProgress status={order.status} />
        <OrderSummary order={order} />
        <div className="rounded-2xl bg-card p-4 text-sm">
          <p className="font-bold">عنوان التوصيل</p>
          <p className="text-muted-foreground">
            {order.address}، {order.city}
          </p>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        {wa && (
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] py-3 font-bold text-white"
          >
            <WhatsAppIcon className="h-5 w-5" /> أكد طلبك عبر واتساب
          </a>
        )}
        <Link href="/shop" className="flex flex-1 items-center justify-center rounded-full border py-3 font-bold">
          متابعة التسوق
        </Link>
      </div>
      <p className="mt-4 text-center text-xs text-muted-foreground">
        احتفظ برقم الطلب لتتبعه من صفحة <Link href="/track" className="underline">تتبع طلبك</Link>.
      </p>
    </div>
  )
}
