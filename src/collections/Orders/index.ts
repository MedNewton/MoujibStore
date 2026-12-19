import type { CollectionConfig, Field } from 'payload'
import type { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'

import { currenciesConfig, MAD } from '@/lib/currency'
import { l } from '@/lib/i18n'

import { holdsStock, relID, syncStock } from './stock'

export const ORDER_STATUSES = [
  { value: 'pending', label: l('جديد - في انتظار التأكيد', 'New - awaiting confirmation') },
  { value: 'confirmed', label: l('مؤكد', 'Confirmed') },
  { value: 'shipped', label: l('تم الشحن', 'Shipped') },
  { value: 'delivered', label: l('تم التسليم', 'Delivered') },
  { value: 'cancelled', label: l('ملغى', 'Cancelled') },
  { value: 'returned', label: l('مرتجع', 'Returned') },
]

export const ORDER_SOURCES = [
  { value: 'website', label: l('الموقع', 'Website') },
  { value: 'whatsapp', label: l('واتساب', 'WhatsApp') },
  { value: 'phone', label: l('هاتف', 'Phone') },
  { value: 'store', label: l('في المحل', 'In store') },
  { value: 'social', label: l('فيسبوك / إنستغرام', 'Facebook / Instagram') },
  { value: 'other', label: l('أخرى', 'Other') },
]

/** Admin price input (enter "150" for 150 DH, stored as 15000 centimes). */
const priceField = (
  name: string,
  label: ReturnType<typeof l>,
  { admin, ...extra }: { admin?: Record<string, unknown>; [key: string]: unknown } = {},
): Field =>
  ({
    name,
    type: 'number',
    label,
    min: 0,
    ...extra,
    admin: {
      ...admin,
      components: {
        Cell: {
          path: '@payloadcms/plugin-ecommerce/client#PriceCell',
          clientProps: { currenciesConfig, currency: MAD },
        },
        Field: {
          path: '@payloadcms/plugin-ecommerce/rsc#PriceInput',
          clientProps: { currenciesConfig, currency: MAD },
        },
      },
    },
  }) as Field

export const OrdersCollection: CollectionOverride = ({ defaultCollection }) => {
  const config: CollectionConfig = {
    ...defaultCollection,
    labels: { singular: l('طلب', 'Order'), plural: l('الطلبات / المبيعات', 'Orders / Sales') },
    admin: {
      ...defaultCollection.admin,
      group: l('المبيعات', 'Sales'),
      useAsTitle: 'orderNumber',
      defaultColumns: [
        'orderNumber',
        'customerName',
        'phone',
        'city',
        'amount',
        'status',
        'source',
        'createdAt',
      ],
      listSearchableFields: ['customerName', 'phone', 'city'],
      description: l(
        'كل الطلبات: من الموقع أو المسجلة يدويًا (واتساب، هاتف، في المحل). المخزون يُخصم تلقائيًا ويُرجَع عند الإلغاء أو الإرجاع.',
        'All orders: from the website or entered manually. Stock is deducted automatically and restored on cancel/return.',
      ),
    },
    defaultSort: '-createdAt',
    fields: [
      {
        name: 'orderNumber',
        type: 'number',
        label: l('رقم الطلب', 'Order #'),
        unique: true,
        index: true,
        admin: { readOnly: true, position: 'sidebar' },
      },
      {
        name: 'status',
        type: 'select',
        interfaceName: 'OrderStatus',
        label: l('الحالة', 'Status'),
        defaultValue: 'pending',
        required: true,
        options: ORDER_STATUSES,
        admin: { position: 'sidebar' },
      },
      {
        name: 'source',
        type: 'select',
        label: l('مصدر الطلب', 'Source'),
        defaultValue: ({ user }) => (user ? 'store' : 'website'),
        options: ORDER_SOURCES,
        admin: { position: 'sidebar' },
      },
      {
        type: 'tabs',
        tabs: [
          {
            label: l('الزبون والتوصيل', 'Customer & delivery'),
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'customerName',
                    type: 'text',
                    label: l('اسم الزبون', 'Customer name'),
                    required: true,
                  },
                  {
                    name: 'phone',
                    type: 'text',
                    label: l('الهاتف', 'Phone'),
                    required: true,
                    index: true,
                  },
                ],
              },
              {
                type: 'row',
                fields: [
                  { name: 'city', type: 'text', label: l('المدينة', 'City') },
                  {
                    name: 'customerEmail',
                    type: 'email',
                    label: l('البريد الإلكتروني (اختياري)', 'Email (optional)'),
                  },
                ],
              },
              { name: 'address', type: 'textarea', label: l('العنوان', 'Address') },
              {
                name: 'customerNotes',
                type: 'textarea',
                label: l('ملاحظات الزبون', 'Customer notes'),
              },
              {
                name: 'client',
                type: 'relationship',
                relationTo: 'clients',
                label: l('بطاقة الزبون', 'Client'),
                admin: {
                  readOnly: true,
                  description: l(
                    'تُربط تلقائيًا حسب رقم الهاتف',
                    'Linked automatically by phone number',
                  ),
                },
              },
            ],
          },
          {
            label: l('المنتجات', 'Items'),
            fields: [
              {
                name: 'items',
                type: 'array',
                label: l('المنتجات', 'Items'),
                labels: { singular: l('منتج', 'Item'), plural: l('المنتجات', 'Items') },
                minRows: 1,
                required: true,
                admin: {
                  initCollapsed: false,
                  components: { RowLabel: '@/components/admin/OrderItemRowLabel#OrderItemRowLabel' },
                },
                fields: [
                  {
                    type: 'row',
                    fields: [
                      {
                        name: 'product',
                        type: 'relationship',
                        relationTo: 'products',
                        label: l('المنتج', 'Product'),
                        required: true,
                      },
                      {
                        name: 'variant',
                        type: 'relationship',
                        relationTo: 'variants',
                        label: l('النوع / الخيار', 'Variant'),
                        filterOptions: ({ siblingData }) => {
                          const product = relID((siblingData as any)?.product)
                          return product ? { product: { equals: product } } : false
                        },
                      },
                    ],
                  },
                  {
                    type: 'row',
                    fields: [
                      {
                        name: 'quantity',
                        type: 'number',
                        label: l('الكمية', 'Quantity'),
                        defaultValue: 1,
                        min: 1,
                        required: true,
                      },
                      priceField('unitPrice', l('سعر الوحدة', 'Unit price'), {
                        admin: {
                          description: l(
                            'اتركه فارغًا لاستعمال سعر المنتج',
                            'Leave empty to use the product price',
                          ),
                        },
                      }),
                    ],
                  },
                  {
                    name: 'title',
                    type: 'text',
                    label: l('اسم المنتج وقت البيع', 'Title at time of sale'),
                    admin: { readOnly: true },
                  },
                ],
              },
            ],
          },
          {
            label: l('ملاحظات داخلية', 'Internal notes'),
            fields: [
              {
                name: 'internalNotes',
                type: 'textarea',
                label: l('ملاحظات (لا يراها الزبون)', 'Notes (not visible to customer)'),
              },
            ],
          },
        ],
      },
      priceField('subtotal', l('المجموع الفرعي', 'Subtotal'), {
        admin: { position: 'sidebar', readOnly: true },
      }),
      priceField('deliveryFee', l('ثمن التوصيل', 'Delivery fee'), {
        defaultValue: 0,
        admin: { position: 'sidebar' },
      }),
      priceField('discount', l('تخفيض', 'Discount'), {
        defaultValue: 0,
        admin: { position: 'sidebar' },
      }),
      priceField('amount', l('المجموع', 'Total'), {
        admin: { position: 'sidebar', readOnly: true },
      }),
      {
        name: 'currency',
        type: 'text',
        defaultValue: 'MAD',
        admin: { hidden: true },
      },
      {
        // Kept for compatibility with the ecommerce plugin (customer accounts).
        name: 'customer',
        type: 'relationship',
        relationTo: 'users',
        admin: { hidden: true },
      },
      {
        name: 'accessToken',
        type: 'text',
        unique: true,
        index: true,
        admin: { hidden: true },
        hooks: {
          beforeValidate: [
            ({ value, operation }) =>
              operation === 'create' || !value ? crypto.randomUUID() : value,
          ],
        },
      },
      {
        // Whether this order's items are currently deducted from stock.
        name: 'stockApplied',
        type: 'checkbox',
        defaultValue: false,
        admin: { hidden: true },
      },
    ],
    hooks: {
      beforeChange: [
        async ({ data, operation, originalDoc, req }) => {
          // 1. Order number
          if (operation === 'create' && !data.orderNumber) {
            const last = await req.payload.find({
              collection: 'orders',
              sort: '-orderNumber',
              limit: 1,
              depth: 0,
              req,
              select: { orderNumber: true },
              overrideAccess: true,
            })
            data.orderNumber = Math.max(1000, last.docs[0]?.orderNumber || 0) + 1
          }

          // 2. Item snapshots (title + unit price) and totals
          let subtotal = 0
          for (const item of data.items || []) {
            const productID = relID(item.product)
            const variantID = relID(item.variant)
            if (productID && (item.unitPrice == null || !item.title)) {
              const product = await req.payload
                .findByID({ collection: 'products', id: productID, depth: 0, req })
                .catch(() => null)
              const variant = variantID
                ? await req.payload
                    .findByID({ collection: 'variants', id: variantID, depth: 0, req })
                    .catch(() => null)
                : null
              if (item.unitPrice == null) {
                item.unitPrice = (variant as any)?.priceInMAD ?? (product as any)?.priceInMAD ?? 0
              }
              if (!item.title && product) {
                item.title = variant?.title ? `${product.title} - ${variant.title}` : product.title
              }
            }
            subtotal += (Number(item.unitPrice) || 0) * (Number(item.quantity) || 0)
          }
          data.subtotal = subtotal
          data.amount = Math.max(
            0,
            subtotal + (Number(data.deliveryFee) || 0) - (Number(data.discount) || 0),
          )
          data.currency = 'MAD'

          // 3. Link / create the client card (by phone)
          if (data.phone) {
            const phone = String(data.phone).replace(/[^\d+]/g, '')
            data.phone = phone
            const existing = await req.payload.find({
              collection: 'clients',
              where: { phone: { equals: phone } },
              limit: 1,
              depth: 0,
              req,
              overrideAccess: true,
            })
            if (existing.docs[0]) {
              data.client = existing.docs[0].id
            } else {
              const client = await req.payload.create({
                collection: 'clients',
                data: {
                  name: data.customerName,
                  phone,
                  city: data.city,
                  address: data.address,
                  email: data.customerEmail,
                },
                req,
                overrideAccess: true,
              })
              data.client = client.id
            }
          }

          // 4. Stock: deduct/restore the difference between what is held and what should be held
          const applied = originalDoc?.stockApplied ? originalDoc.items : []
          const shouldHold = holdsStock(data.status ?? originalDoc?.status)
          const target = shouldHold ? data.items ?? originalDoc?.items : []
          await syncStock({ applied, req, target })
          data.stockApplied = shouldHold

          return data
        },
      ],
      afterChange: [
        async ({ doc, previousDoc, req }) => {
          const ids = new Set([relID(doc.client), relID(previousDoc?.client)].filter(Boolean))
          for (const id of ids) await refreshClientStats(id!, req)
        },
      ],
      afterDelete: [
        async ({ doc, req }) => {
          if (doc.stockApplied) await syncStock({ applied: doc.items, req, target: [] })
          const id = relID(doc.client)
          if (id) await refreshClientStats(id, req)
        },
      ],
    },
  }

  return config
}

const refreshClientStats = async (id: number | string, req: any) => {
  const orders = await req.payload.find({
    collection: 'orders',
    where: { client: { equals: id } },
    limit: 0,
    pagination: false,
    depth: 0,
    req,
    overrideAccess: true,
    select: { amount: true, status: true, createdAt: true },
  })
  const counted = orders.docs.filter((o: any) => !['cancelled', 'returned'].includes(o.status))
  await req.payload.update({
    collection: 'clients',
    id,
    data: {
      ordersCount: counted.length,
      totalSpent: counted.reduce((sum: number, o: any) => sum + (o.amount || 0), 0),
      lastOrderAt: orders.docs.reduce(
        (latest: string | undefined, o: any) => (!latest || o.createdAt > latest ? o.createdAt : latest),
        undefined,
      ),
    },
    req,
    overrideAccess: true,
    depth: 0,
  })
}
