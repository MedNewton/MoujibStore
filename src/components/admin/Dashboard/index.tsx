import type { Payload } from 'payload'
import React from 'react'

import { formatPrice } from '@/lib/currency'
import { SeedButton } from './SeedButton'
import './index.scss'

const TZ = 'Africa/Casablanca'
const dayKey = (date: Date | string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(
    new Date(date),
  )
const COUNTED = (status?: string | null) => !['cancelled', 'returned'].includes(status || '')

type Props = { payload: Payload }

export async function Dashboard({ payload }: Props) {
  const now = new Date()
  const today = dayKey(now)
  const monthPrefix = today.slice(0, 7)
  const since = new Date(now.getTime() - 31 * 24 * 3600 * 1000)

  const [recent, pending, lowProducts, lowVariants, productCount] = await Promise.all([
    payload.find({
      collection: 'orders',
      where: { createdAt: { greater_than_equal: since.toISOString() } },
      pagination: false,
      limit: 0,
      depth: 0,
      overrideAccess: true,
      select: { amount: true, status: true, createdAt: true, items: true },
    }),
    payload.count({ collection: 'orders', where: { status: { equals: 'pending' } }, overrideAccess: true }),
    payload.find({
      collection: 'products',
      where: { totalStock: { less_than_equal: 10 } },
      sort: 'totalStock',
      limit: 50,
      depth: 0,
      overrideAccess: true,
      select: { title: true, totalStock: true, lowStockThreshold: true, enableVariants: true },
    }),
    payload.find({
      collection: 'variants',
      where: { inventory: { less_than_equal: 2 } },
      sort: 'inventory',
      limit: 20,
      depth: 1,
      overrideAccess: true,
      select: { title: true, inventory: true, product: true },
    }),
    payload.count({ collection: 'products', overrideAccess: true }),
  ])

  const orders = recent.docs.filter((o) => COUNTED(o.status))
  const todays = orders.filter((o) => dayKey(o.createdAt) === today)
  const month = orders.filter((o) => dayKey(o.createdAt).startsWith(monthPrefix))
  const sum = (list: typeof orders) => list.reduce((s, o) => s + (o.amount || 0), 0)

  // Revenue for the last 14 days
  const days: { key: string; label: string; total: number }[] = []
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getTime() - i * 24 * 3600 * 1000)
    const key = dayKey(d)
    days.push({
      key,
      label: key.slice(8),
      total: sum(orders.filter((o) => dayKey(o.createdAt) === key)),
    })
  }
  const maxDay = Math.max(1, ...days.map((d) => d.total))

  // Best sellers (last 30 days)
  const sold = new Map<string, { title: string; qty: number; revenue: number }>()
  for (const order of orders) {
    for (const item of order.items || []) {
      const key = item.title || String(typeof item.product === 'object' ? item.product?.id : item.product)
      const entry = sold.get(key) || { title: key, qty: 0, revenue: 0 }
      entry.qty += item.quantity || 0
      entry.revenue += (item.unitPrice || 0) * (item.quantity || 0)
      sold.set(key, entry)
    }
  }
  const bestSellers = [...sold.values()].sort((a, b) => b.qty - a.qty).slice(0, 5)

  const lowStock = [
    ...lowProducts.docs
      .filter((p) => !p.enableVariants && (p.totalStock ?? 0) <= (p.lowStockThreshold ?? 3))
      .map((p) => ({ id: p.id, href: `/admin/collections/products/${p.id}`, title: p.title, stock: p.totalStock ?? 0 })),
    ...lowVariants.docs.map((v) => {
      const product = typeof v.product === 'object' ? v.product : null
      return {
        id: `v${v.id}`,
        href: `/admin/collections/products/${product?.id ?? ''}`,
        title: `${product?.title ?? ''} - ${v.title ?? ''}`,
        stock: v.inventory ?? 0,
      }
    }),
  ].slice(0, 10)

  return (
    <div className="moujib-dashboard" dir="rtl">
      <div className="moujib-dashboard__header">
        <h2>مرحبا 👋 هذا ملخص متجرك</h2>
        <div className="moujib-dashboard__actions">
          <a className="mj-btn mj-btn--primary" href="/admin/collections/orders/create">
            + تسجيل بيع جديد
          </a>
          <a className="mj-btn" href="/admin/collections/products/create">
            + إضافة منتج
          </a>
          <a className="mj-btn" href="/" target="_blank">
            عرض المتجر ↗
          </a>
        </div>
      </div>

      {productCount.totalDocs === 0 && <SeedButton />}

      {pending.totalDocs > 0 && (
        <a
          className="moujib-dashboard__alert"
          href="/admin/collections/orders?where[status][equals]=pending"
        >
          🔔 لديك <strong>{pending.totalDocs}</strong> طلب جديد في انتظار التأكيد — اتصل بالزبون لتأكيده
        </a>
      )}

      <div className="moujib-dashboard__stats">
        <Stat label="مبيعات اليوم" value={formatPrice(sum(todays)) || '0 درهم'} hint={`${todays.length} طلب`} />
        <Stat label="مبيعات هذا الشهر" value={formatPrice(sum(month)) || '0 درهم'} hint={`${month.length} طلب`} />
        <Stat
          label="متوسط قيمة الطلب (30 يوم)"
          value={orders.length ? formatPrice(Math.round(sum(orders) / orders.length)) : '—'}
          hint={`${orders.length} طلب`}
        />
        <Stat label="طلبات في الانتظار" value={String(pending.totalDocs)} hint="تحتاج تأكيد" />
      </div>

      <div className="moujib-dashboard__grid">
        <section className="mj-card">
          <h3>المبيعات - آخر 14 يوم</h3>
          <div className="mj-chart">
            {days.map((d) => (
              <div className="mj-chart__col" key={d.key} title={`${d.label}: ${formatPrice(d.total) || '0'}`}>
                <div className="mj-chart__bar" style={{ height: `${(d.total / maxDay) * 100}%` }} />
                <span className="mj-chart__label">{d.label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="mj-card">
          <h3>الأكثر مبيعًا (30 يوم)</h3>
          {bestSellers.length === 0 ? (
            <p className="mj-muted">لا توجد مبيعات بعد.</p>
          ) : (
            <ol className="mj-list">
              {bestSellers.map((p) => (
                <li key={p.title}>
                  <span>{p.title}</span>
                  <span className="mj-muted">
                    {p.qty} قطعة · {formatPrice(p.revenue)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="mj-card">
          <h3>⚠️ مخزون منخفض</h3>
          {lowStock.length === 0 ? (
            <p className="mj-muted">كل المنتجات متوفرة بكمية كافية.</p>
          ) : (
            <ul className="mj-list">
              {lowStock.map((p) => (
                <li key={p.id}>
                  <a href={p.href}>{p.title}</a>
                  <span className={p.stock === 0 ? 'mj-badge mj-badge--danger' : 'mj-badge'}>
                    {p.stock === 0 ? 'نفد' : `${p.stock} متبقية`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mj-card">
          <h3>تصدير البيانات (Excel / CSV)</h3>
          <div className="mj-exports">
            <a className="mj-btn" href="/api/export/orders">
              ⬇ تحميل كل الطلبات
            </a>
            <a className="mj-btn" href="/api/export/clients">
              ⬇ تحميل لائحة الزبناء
            </a>
            <a className="mj-btn" href="/api/export/products">
              ⬇ تحميل المنتجات والمخزون
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}

const Stat = ({ label, value, hint }: { label: string; value: string; hint?: string }) => (
  <div className="mj-stat">
    <span className="mj-stat__label">{label}</span>
    <strong className="mj-stat__value">{value}</strong>
    {hint && <span className="mj-stat__hint">{hint}</span>}
  </div>
)
