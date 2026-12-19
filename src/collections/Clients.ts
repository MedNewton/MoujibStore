import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { currenciesConfig, MAD } from '@/lib/currency'
import { l } from '@/lib/i18n'

/**
 * Customer cards. Created/updated automatically from orders (matched by phone number),
 * and can also be created by hand.
 */
export const Clients: CollectionConfig = {
  slug: 'clients',
  labels: { singular: l('زبون', 'Client'), plural: l('الزبناء', 'Clients') },
  access: {
    create: adminOnly,
    read: adminOnly,
    update: adminOnly,
    delete: adminOnly,
  },
  admin: {
    group: l('المبيعات', 'Sales'),
    useAsTitle: 'name',
    defaultColumns: ['name', 'phone', 'city', 'ordersCount', 'totalSpent', 'lastOrderAt'],
    listSearchableFields: ['name', 'phone', 'city'],
  },
  defaultSort: '-lastOrderAt',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'name', type: 'text', label: l('الاسم', 'Name'), required: true },
        {
          name: 'phone',
          type: 'text',
          label: l('الهاتف', 'Phone'),
          required: true,
          unique: true,
          index: true,
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'city', type: 'text', label: l('المدينة', 'City') },
        { name: 'email', type: 'email', label: l('البريد الإلكتروني', 'Email') },
      ],
    },
    { name: 'address', type: 'textarea', label: l('العنوان', 'Address') },
    { name: 'notes', type: 'textarea', label: l('ملاحظات', 'Notes') },
    {
      name: 'orders',
      type: 'join',
      collection: 'orders',
      on: 'client',
      label: l('طلبات هذا الزبون', 'Orders'),
      admin: {
        allowCreate: false,
        defaultColumns: ['orderNumber', 'amount', 'status', 'createdAt'],
      },
    },
    {
      name: 'ordersCount',
      type: 'number',
      label: l('عدد الطلبات', 'Orders'),
      defaultValue: 0,
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'totalSpent',
      type: 'number',
      label: l('مجموع المشتريات', 'Total spent'),
      defaultValue: 0,
      admin: {
        readOnly: true,
        position: 'sidebar',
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
    },
    {
      name: 'lastOrderAt',
      type: 'date',
      label: l('آخر طلب', 'Last order'),
      admin: { readOnly: true, position: 'sidebar', date: { pickerAppearance: 'dayAndTime' } },
    },
  ],
  hooks: {
    beforeChange: [
      ({ data }) => {
        if (data.phone) data.phone = String(data.phone).replace(/[^\d+]/g, '')
        return data
      },
    ],
  },
}
