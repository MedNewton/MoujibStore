import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { Plugin } from 'payload'
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types'
import { FixedToolbarFeature, HeadingFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { ecommercePlugin } from '@payloadcms/plugin-ecommerce'

import { Page, Product } from '@/payload-types'
import { getServerSideURL } from '@/utilities/getURL'
import { localizePluginFields, ProductsCollection } from '@/collections/Products'
import { OrdersCollection } from '@/collections/Orders'
import { adminOrPublishedStatus } from '@/access/adminOrPublishedStatus'
import { adminOnlyFieldAccess } from '@/access/adminOnlyFieldAccess'
import { customerOnlyFieldAccess } from '@/access/customerOnlyFieldAccess'
import { isAdmin } from '@/access/isAdmin'
import { isDocumentOwner } from '@/access/isDocumentOwner'
import { currenciesConfig } from '@/lib/currency'
import { l } from '@/lib/i18n'

import { adminOrderPlugin } from './adminOrder'

const generateTitle: GenerateTitle<Product | Page> = ({ doc }) => {
  return doc?.title ? `${doc.title} | MoujibStore` : 'MoujibStore'
}

const generateURL: GenerateURL<Product | Page> = ({ doc, collectionSlug }) => {
  const url = getServerSideURL()
  if (!doc?.slug) return url
  return collectionSlug === 'products' ? `${url}/products/${doc.slug}` : `${url}/${doc.slug}`
}

export const plugins: Plugin[] = [
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  formBuilderPlugin({
    fields: {
      payment: false,
    },
    formSubmissionOverrides: {
      labels: { singular: l('رسالة', 'Submission'), plural: l('رسائل التواصل', 'Form submissions') },
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
      },
      admin: {
        group: l('المبيعات', 'Sales'),
      },
    },
    formOverrides: {
      labels: { singular: l('نموذج', 'Form'), plural: l('النماذج', 'Forms') },
      access: {
        delete: isAdmin,
        read: isAdmin,
        update: isAdmin,
        create: isAdmin,
      },
      admin: {
        group: l('المحتوى', 'Content'),
        hidden: true,
      },
      fields: ({ defaultFields }) => {
        return defaultFields.map((field) => {
          if ('name' in field && field.name === 'confirmationMessage') {
            return {
              ...field,
              editor: lexicalEditor({
                features: ({ rootFeatures }) => {
                  return [
                    ...rootFeatures,
                    FixedToolbarFeature(),
                    HeadingFeature({ enabledHeadingSizes: ['h1', 'h2', 'h3', 'h4'] }),
                  ]
                },
              }),
            }
          }
          return field
        })
      },
    },
  }),
  ecommercePlugin({
    access: {
      adminOnlyFieldAccess,
      adminOrPublishedStatus,
      customerOnlyFieldAccess,
      isAdmin,
      isDocumentOwner,
    },
    currencies: currenciesConfig,
    customers: {
      slug: 'users',
    },
    addresses: {
      addressesCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: { ...defaultCollection.admin, hidden: true },
      }),
      supportedCountries: [{ label: 'المغرب', value: 'MA' }],
    },
    carts: {
      cartsCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: { ...defaultCollection.admin, hidden: true },
      }),
    },
    orders: {
      ordersCollectionOverride: OrdersCollection,
    },
    // Cash on delivery: orders are created by our own checkout, no online payment provider.
    // The (unused) transactions collection is kept hidden because the plugin's types rely on it.
    transactions: {
      transactionsCollectionOverride: ({ defaultCollection }) => ({
        ...defaultCollection,
        admin: { ...defaultCollection.admin, hidden: true },
      }),
    },
    products: {
      productsCollectionOverride: ProductsCollection,
      variants: {
        variantsCollectionOverride: ({ defaultCollection }) => ({
          ...defaultCollection,
          labels: { singular: l('نوع', 'Variant'), plural: l('أنواع المنتجات', 'Variants') },
          versions: { drafts: true },
          fields: localizePluginFields(defaultCollection.fields),
          hooks: {
            ...defaultCollection.hooks,
            afterChange: [
              ...(defaultCollection.hooks?.afterChange || []),
              async ({ doc, req }) => {
                // Keep the product's computed price / stock in sync.
                const productID = typeof doc.product === 'object' ? doc.product?.id : doc.product
                if (!productID) return doc
                await req.payload.update({
                  collection: 'products',
                  id: productID,
                  data: {},
                  depth: 0,
                  req,
                  overrideAccess: true,
                  context: { fromVariantSync: true },
                })
                return doc
              },
            ],
          },
        }),
        variantTypesCollectionOverride: ({ defaultCollection }) => ({
          ...defaultCollection,
          labels: {
            singular: l('نوع اختيار (لون، موديل...)', 'Variant type'),
            plural: l('أنواع الاختيارات (لون، موديل...)', 'Variant types'),
          },
          admin: { ...defaultCollection.admin, group: l('المنتجات', 'Catalog') },
        }),
        variantOptionsCollectionOverride: ({ defaultCollection }) => ({
          ...defaultCollection,
          labels: {
            singular: l('اختيار (أحمر، iPhone 15...)', 'Variant option'),
            plural: l('الاختيارات (أحمر، iPhone 15...)', 'Variant options'),
          },
          admin: { ...defaultCollection.admin, group: l('المنتجات', 'Catalog') },
        }),
      },
    },
  }),
  vercelBlobStorage({
    // Only active when the Blob store is connected (BLOB_READ_WRITE_TOKEN is set by Vercel).
    // Without it (local dev) files are stored on disk in /public/media.
    enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
    // Keep the storage columns in the schema even without the token, so migrations generated
    // locally match production (where the Blob store is connected).
    alwaysInsertFields: true,
    // Serve images straight from the Blob CDN (faster, no serverless function per image).
    collections: { media: { disablePayloadAccessControl: true } },
    token: process.env.BLOB_READ_WRITE_TOKEN,
    // Upload straight from the browser to Blob: avoids Vercel's 4.5MB request limit for phone photos.
    clientUploads: true,
  }),
  adminOrderPlugin,
]
