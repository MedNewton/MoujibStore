import React from 'react'

import { ORDER_STATUSES } from '@/collections/Orders'
import { formatPrice } from '@/lib/currency'
import type { Order } from '@/payload-types'
import { cn } from '@/utilities/cn'

const FLOW = ['pending', 'confirmed', 'shipped', 'delivered']

export const statusLabel = (status?: string | null) =>
  ORDER_STATUSES.find((s) => s.value === status)?.label.ar || status || ''

export function OrderProgress({ status }: { status: Order['status'] }) {
  if (status === 'cancelled' || status === 'returned') {
    return (
      <p className="rounded-xl bg-red-50 px-4 py-3 font-bold text-red-700">حالة الطلب: {statusLabel(status)}</p>
    )
  }
  const current = FLOW.indexOf(status || 'pending')
  const labels = ['تم الاستلام', 'مؤكد', 'في الطريق', 'تم التسليم']
  return (
    <ol className="grid grid-cols-4 gap-2 text-center text-xs font-semibold sm:text-sm">
      {labels.map((label, i) => (
        <li key={label} className="space-y-2">
          <span className={cn('block h-2 rounded-full', i <= current ? 'bg-brand' : 'bg-card')} />
          <span className={i <= current ? 'text-ink' : 'text-muted-foreground'}>{label}</span>
        </li>
      ))}
    </ol>
  )
}

export function OrderSummary({ order }: { order: Order }) {
  return (
    <div className="space-y-4">
      <ul className="divide-y rounded-2xl border">
        {order.items?.map((item, i) => (
          <li key={item.id || i} className="flex justify-between gap-4 p-4 text-sm">
            <span>
              <span className="font-bold">{item.quantity} ×</span> {item.title}
            </span>
            <span className="shrink-0 font-semibold">{formatPrice((item.unitPrice || 0) * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt>المجموع الفرعي</dt>
          <dd>{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt>التوصيل</dt>
          <dd>{order.deliveryFee ? formatPrice(order.deliveryFee) : 'مجاني'}</dd>
        </div>
        {order.discount ? (
          <div className="flex justify-between">
            <dt>تخفيض</dt>
            <dd>-{formatPrice(order.discount)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between border-t pt-2 text-base font-extrabold">
          <dt>المجموع (يُدفع عند الاستلام)</dt>
          <dd>{formatPrice(order.amount)}</dd>
        </div>
      </dl>
    </div>
  )
}
