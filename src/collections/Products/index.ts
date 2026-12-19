import { slugField } from 'payload'
import type { DefaultDocumentIDType, Field, Where } from 'payload'
import { generatePreviewPath } from '@/utilities/generatePreviewPath'
import { CollectionOverride } from '@payloadcms/plugin-ecommerce/types'
import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'
import {
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'

import { currenciesConfig, MAD } from '@/lib/currency'
import { l } from '@/lib/i18n'
import { arabicSlugify, ensureUniqueSlug } from '@/utilities/slugify'

/** Walks a field tree and applies `fn` to every named field. */
export const mapFields = (fields: Field[], fn: (field: Field) => Field): Field[] =>
  fields.map((field) => {
    let next = fn(field)
    if ('fields' in next && Array.isArray(next.fields)) {
      next = { ...next, fields: mapFields(next.fields, fn) } as Field
    }
    if (next.type === 'tabs') {
      next = {
        ...next,
        tabs: next.tabs.map((tab) => ({ ...tab, fields: mapFields(tab.fields, fn) })),
      }
    }
    return next
  })

/** Plugin fields tweaks shared by products and variants: price enabled by default, Arabic labels. */
export const localizePluginFields = (fields: Field[]) =>
  mapFields(fields, (field) => {
    if (!('name' in field)) return field
    switch (field.name) {
      case 'priceInMADEnabled':
        return { ...field, defaultValue: true, label: l('تفعيل السعر', 'Enable price') } as Field
      case 'priceInMAD':
        return {
          ...field,
          label: l('السعر (درهم)', 'Price (MAD)'),
          admin: { ...(field as any).admin, description: undefined },
        } as Field
      case 'inventory':
        return {
          ...field,
          label: l('المخزون (الكمية المتوفرة)', 'Stock'),
        } as Field
      case 'enableVariants':
        return {
          ...field,
          label: l('هذا المنتج له أنواع (لون، موديل...)', 'Has variants (color, model...)'),
        } as Field
      case 'variantTypes':
        return { ...field, label: l('أنواع الاختيارات', 'Variant types') } as Field
      case 'variants':
        return { ...field, label: l('الأنواع المتوفرة', 'Variants') } as Field
      default:
        return field
    }
  })

const priceAdmin = {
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
}

export const ProductsCollection: CollectionOverride = ({ defaultCollection }) => ({
  ...defaultCollection,
  labels: { singular: l('منتج', 'Product'), plural: l('المنتجات', 'Products') },
  admin: {
    ...defaultCollection?.admin,
    group: l('المنتجات', 'Catalog'),
    defaultColumns: ['title', 'categories', 'minPrice', 'totalStock', 'featured', '_status'],
    listSearchableFields: ['title', 'brand', 'sku'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'products',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'products',
        req,
      }),
    useAsTitle: 'title',
  },
  // Plain drafts (no autosave): "Publish" saves directly, so stock numbers never go stale in a draft.
  versions: { drafts: true },
  defaultPopulate: {
    ...defaultCollection?.defaultPopulate,
    title: true,
    slug: true,
    variantOptions: true,
    variants: true,
    enableVariants: true,
    gallery: true,
    priceInMAD: true,
    compareAtPrice: true,
    minPrice: true,
    inventory: true,
    totalStock: true,
    meta: true,
  },
  fields: [
    { name: 'title', type: 'text', label: l('اسم المنتج', 'Title'), required: true },
    {
      type: 'tabs',
      tabs: [
        {
          label: l('الوصف والصور', 'Content'),
          fields: [
            {
              name: 'shortDescription',
              type: 'textarea',
              label: l('وصف قصير (يظهر بجانب السعر)', 'Short description'),
            },
            {
              name: 'searchKeywords',
              type: 'text',
              label: l('كلمات بحث إضافية (اختياري)', 'Extra search keywords'),
              admin: {
                description: l(
                  'كلمات يبحث بها الزبناء، مثلا بالفرنسية أو الدارجة: chargeur, coque, kit...',
                  'Words customers may search for (French, Darija...)',
                ),
              },
            },
            {
              name: 'description',
              type: 'richText',
              label: l('الوصف الكامل', 'Description'),
              editor: lexicalEditor({
                features: ({ rootFeatures }) => [
                  ...rootFeatures,
                  HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
                  FixedToolbarFeature(),
                  InlineToolbarFeature(),
                  HorizontalRuleFeature(),
                ],
              }),
              required: false,
            },
            {
              name: 'gallery',
              type: 'array',
              label: l('الصور', 'Images'),
              labels: { singular: l('صورة', 'Image'), plural: l('الصور', 'Images') },
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  label: l('الصورة', 'Image'),
                  required: true,
                },
                {
                  name: 'variantOption',
                  type: 'relationship',
                  relationTo: 'variantOptions',
                  label: l('خاصة باختيار معين (مثلا لون)', 'For a specific option'),
                  admin: {
                    condition: (data) =>
                      data?.enableVariants === true && data?.variantTypes?.length > 0,
                  },
                  filterOptions: ({ data }) => {
                    if (data?.enableVariants && data?.variantTypes?.length) {
                      const variantTypeIDs = data.variantTypes.map((item: any) =>
                        typeof item === 'object' && item?.id ? item.id : item,
                      ) as DefaultDocumentIDType[]
                      return { variantType: { in: variantTypeIDs } } as Where
                    }
                    return { variantType: { in: [] } }
                  },
                },
              ],
            },
          ],
        },
        {
          label: l('السعر والمخزون', 'Price & stock'),
          fields: [
            ...localizePluginFields(defaultCollection.fields),
            {
              name: 'compareAtPrice',
              type: 'number',
              label: l('السعر القديم (قبل التخفيض) - اختياري', 'Compare-at price (optional)'),
              admin: {
                ...priceAdmin,
                description: l(
                  'إذا وضعت سعرًا أعلى من السعر الحالي، سيظهر المنتج "في تخفيض"',
                  'Shown crossed out when higher than the price',
                ),
              },
            },
            {
              type: 'row',
              fields: [
                { name: 'brand', type: 'text', label: l('الماركة', 'Brand') },
                { name: 'sku', type: 'text', label: l('المرجع (SKU)', 'SKU') },
              ],
            },
            {
              name: 'lowStockThreshold',
              type: 'number',
              label: l('تنبيه عندما يقل المخزون عن', 'Low stock alert below'),
              defaultValue: 3,
            },
            {
              name: 'relatedProducts',
              type: 'relationship',
              label: l('منتجات مشابهة', 'Related products'),
              filterOptions: ({ id }) => (id ? { id: { not_in: [id] } } : { id: { exists: true } }),
              hasMany: true,
              relationTo: 'products',
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({ hasGenerateFn: true }),
            MetaImageField({ relationTo: 'media' }),
            MetaDescriptionField({}),
            PreviewField({
              hasGenerateFn: true,
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'categories',
      type: 'relationship',
      label: l('الفئات', 'Categories'),
      admin: { position: 'sidebar', sortOptions: 'title' },
      hasMany: true,
      relationTo: 'categories',
    },
    {
      name: 'featured',
      type: 'checkbox',
      label: l('منتج مميز (يظهر في الصفحة الرئيسية)', 'Featured on home page'),
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'minPrice',
      type: 'number',
      label: l('السعر', 'Price'),
      index: true,
      admin: {
        ...priceAdmin,
        position: 'sidebar',
        readOnly: true,
        description: l('يُحسب تلقائيًا (أقل سعر)', 'Computed automatically (lowest price)'),
      },
    },
    {
      name: 'totalStock',
      type: 'number',
      label: l('المخزون الإجمالي', 'Total stock'),
      index: true,
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: l('يُحسب تلقائيًا', 'Computed automatically'),
      },
    },
    slugField({ slugify: arabicSlugify }),
  ],
  hooks: {
    ...defaultCollection.hooks,
    beforeValidate: [
      ...(defaultCollection.hooks?.beforeValidate || []),
      ensureUniqueSlug('products'),
    ],
    beforeChange: [
      ...(defaultCollection.hooks?.beforeChange || []),
      async ({ data, originalDoc, req }) => {
        const merged = { ...originalDoc, ...data }
        const id = originalDoc?.id

        if (merged.enableVariants && id) {
          const variants = await req.payload.find({
            collection: 'variants',
            where: { product: { equals: id } },
            depth: 0,
            limit: 0,
            pagination: false,
            req,
            overrideAccess: true,
            select: { priceInMAD: true, priceInMADEnabled: true, inventory: true },
          })
          const prices = variants.docs
            .filter((v) => v.priceInMADEnabled !== false && typeof v.priceInMAD === 'number')
            .map((v) => v.priceInMAD as number)
          data.minPrice = prices.length ? Math.min(...prices) : (merged.priceInMAD ?? null)
          data.totalStock = variants.docs.reduce((sum, v) => sum + (v.inventory || 0), 0)
        } else {
          data.minPrice = merged.priceInMAD ?? null
          data.totalStock = merged.inventory ?? 0
        }
        return data
      },
    ],
  },
})
