import { slugField } from 'payload'
import type { CollectionConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { revalidateTagAfterChange, revalidateTagAfterDelete } from '@/hooks/revalidateStoreCache'
import { l } from '@/lib/i18n'
import { arabicSlugify, ensureUniqueSlug } from '@/utilities/slugify'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: l('فئة', 'Category'), plural: l('الفئات', 'Categories') },
  access: {
    create: adminOnly,
    delete: adminOnly,
    read: () => true,
    update: adminOnly,
  },
  admin: {
    useAsTitle: 'title',
    group: l('المنتجات', 'Catalog'),
    defaultColumns: ['title', 'sortOrder', 'showOnHome'],
  },
  defaultSort: 'sortOrder',
  hooks: {
    beforeValidate: [ensureUniqueSlug('categories')],
    afterChange: [revalidateTagAfterChange('categories')],
    afterDelete: [revalidateTagAfterDelete('categories')],
  },
  fields: [
    { name: 'title', type: 'text', label: l('اسم الفئة', 'Title'), required: true },
    { name: 'description', type: 'textarea', label: l('وصف قصير', 'Short description') },
    { name: 'image', type: 'upload', relationTo: 'media', label: l('صورة', 'Image') },
    {
      name: 'sortOrder',
      type: 'number',
      label: l('الترتيب', 'Sort order'),
      defaultValue: 0,
      admin: { position: 'sidebar' },
    },
    {
      name: 'showOnHome',
      type: 'checkbox',
      label: l('إظهار في الصفحة الرئيسية', 'Show on home page'),
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    slugField({ position: undefined, slugify: arabicSlugify }),
  ],
}
