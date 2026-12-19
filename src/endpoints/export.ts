import type { Endpoint, PayloadRequest } from 'payload'

import { checkRole } from '@/access/utilities'
import { ORDER_SOURCES, ORDER_STATUSES } from '@/collections/Orders'

const TZ = 'Africa/Casablanca'
const fmtDate = (d?: string | null) =>
  d ? new Intl.DateTimeFormat('fr-MA', { timeZone: TZ, dateStyle: 'short', timeStyle: 'short' }).format(new Date(d)) : ''
const dh = (amount?: number | null) => (typeof amount === 'number' ? (amount / 100).toFixed(2) : '')

const csv = (rows: (string | number | null | undefined)[][]) =>
  // BOM so Excel opens Arabic text correctly; semicolon separator is the default for French/Moroccan Excel.
  '\uFEFF' +
  rows
    .map((row) =>
      row
        .map((cell) => {
          const value = cell === null || cell === undefined ? '' : String(cell)
          return /[";\n,]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
        })
        .join(';'),
    )
    .join('\r\n')

const download = (name: string, body: string) =>
  new Response(body, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${name}-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  })

const guard = (req: PayloadRequest) =>
  req.user && checkRole(['admin'], req.user as any) ? null : Response.json({ error: 'Unauthorized' }, { status: 401 })

export const exportEndpoints: Endpoint[] = [
  {
    path: '/export/orders',
    method: 'get',
    handler: async (req) => {
      const denied = guard(req)
      if (denied) return denied
      const { docs } = await req.payload.find({
        collection: 'orders',
        pagination: false,
        limit: 0,
        depth: 0,
        sort: '-createdAt',
        overrideAccess: true,
      })
      return download(
        'orders',
        csv([
          ['رقم الطلب', 'التاريخ', 'الحالة', 'المصدر', 'الزبون', 'الهاتف', 'المدينة', 'العنوان', 'المنتجات', 'المجموع الفرعي', 'التوصيل', 'التخفيض', 'المجموع (درهم)'],
          ...docs.map((o) => [
            o.orderNumber,
            fmtDate(o.createdAt),
            ORDER_STATUSES.find((s) => s.value === o.status)?.label.ar ?? o.status,
            ORDER_SOURCES.find((s) => s.value === o.source)?.label.ar ?? o.source,
            o.customerName,
            o.phone,
            o.city,
            o.address,
            (o.items || []).map((i) => `${i.quantity} × ${i.title}`).join(' | '),
            dh(o.subtotal),
            dh(o.deliveryFee),
            dh(o.discount),
            dh(o.amount),
          ]),
        ]),
      )
    },
  },
  {
    path: '/export/clients',
    method: 'get',
    handler: async (req) => {
      const denied = guard(req)
      if (denied) return denied
      const { docs } = await req.payload.find({
        collection: 'clients',
        pagination: false,
        limit: 0,
        depth: 0,
        overrideAccess: true,
        select: { name: true, phone: true, city: true, address: true, email: true, ordersCount: true, totalSpent: true, lastOrderAt: true },
      })
      return download(
        'clients',
        csv([
          ['الاسم', 'الهاتف', 'المدينة', 'العنوان', 'البريد', 'عدد الطلبات', 'مجموع المشتريات (درهم)', 'آخر طلب'],
          ...docs.map((c) => [c.name, c.phone, c.city, c.address, c.email, c.ordersCount, dh(c.totalSpent), fmtDate(c.lastOrderAt)]),
        ]),
      )
    },
  },
  {
    path: '/export/products',
    method: 'get',
    handler: async (req) => {
      const denied = guard(req)
      if (denied) return denied
      const [products, variants] = await Promise.all([
        req.payload.find({ collection: 'products', pagination: false, limit: 0, depth: 0, overrideAccess: true, sort: 'title' }),
        req.payload.find({ collection: 'variants', pagination: false, limit: 0, depth: 0, overrideAccess: true }),
      ])
      const rows: (string | number | null | undefined)[][] = [['المنتج', 'النوع', 'المرجع', 'السعر (درهم)', 'المخزون', 'الحالة']]
      for (const p of products.docs) {
        if (p.enableVariants) {
          for (const v of variants.docs.filter((v) => (typeof v.product === 'object' ? v.product.id : v.product) === p.id)) {
            rows.push([p.title, v.title, p.sku, dh(v.priceInMAD), v.inventory, p._status === 'published' ? 'منشور' : 'مسودة'])
          }
        } else {
          rows.push([p.title, '', p.sku, dh(p.priceInMAD), p.inventory, p._status === 'published' ? 'منشور' : 'مسودة'])
        }
      }
      return download('products', csv(rows))
    },
  },
]

export const seedEndpoint: Endpoint = {
  path: '/seed-demo',
  method: 'post',
  handler: async (req) => {
    const denied = guard(req)
    if (denied) return denied
    const { seedDemo } = await import('@/seed/seedDemo')
    const serverURL = new URL(req.url || 'http://localhost').origin
    try {
      const result = await seedDemo({ payload: req.payload, serverURL })
      return Response.json(result)
    } catch (error) {
      req.payload.logger.error({ err: error, msg: 'Seed failed' })
      return Response.json({ error: String(error) }, { status: 500 })
    }
  },
}
