import { postgresAdapter } from '@payloadcms/db-postgres'
import {
  BoldFeature,
  EXPERIMENTAL_TableFeature,
  IndentFeature,
  ItalicFeature,
  LinkFeature,
  OrderedListFeature,
  UnderlineFeature,
  UnorderedListFeature,
  lexicalEditor,
} from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'

import { ar } from '@payloadcms/translations/languages/ar'
import sharp from 'sharp'

import { Categories } from '@/collections/Categories'
import { Clients } from '@/collections/Clients'
import { StoreSettings } from '@/globals/StoreSettings'
import { exportEndpoints, seedEndpoint } from '@/endpoints/export'
import { Media } from '@/collections/Media'
import { Pages } from '@/collections/Pages'
import { Users } from '@/collections/Users'
import { plugins } from './plugins'
import { arabicAdmin } from './plugins/arabicAdmin'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    components: {
      graphics: {
        Logo: '@/components/admin/Graphics#AdminLogo',
        Icon: '@/components/admin/Graphics#AdminIcon',
      },
      // Sales dashboard shown at the top of the admin home page.
      beforeDashboard: ['@/components/admin/Dashboard#Dashboard'],
    },
    user: Users.slug,
    // Built-in avatar (no external Gravatar requests)
    avatar: 'default',
    meta: {
      titleSuffix: ' - MoujibStore',
      icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/favicon.svg' }],
    },
  },
  i18n: {
    // Admin panel always in Arabic, whatever language the phone or browser uses.
    fallbackLanguage: 'ar',
    supportedLanguages: { ar },
  },
  collections: [Users, Pages, Categories, Media, Clients],
  db: postgresAdapter({
    pool: {
      // Vercel's Neon integration sets DATABASE_URL (pooled) / POSTGRES_URL.
      connectionString:
        process.env.DATABASE_URL || process.env.POSTGRES_URL || process.env.DATABASE_URI || '',
    },
    // Schema changes are applied with migrations in production (see `pnpm build`).
    push: process.env.NODE_ENV !== 'production',
  }),
  editor: lexicalEditor({
    features: () => {
      return [
        UnderlineFeature(),
        BoldFeature(),
        ItalicFeature(),
        OrderedListFeature(),
        UnorderedListFeature(),
        LinkFeature({
          enabledCollections: ['pages'],
          fields: ({ defaultFields }) => {
            const defaultFieldsWithoutUrl = defaultFields.filter((field) => {
              if ('name' in field && field.name === 'url') return false
              return true
            })

            return [
              ...defaultFieldsWithoutUrl,
              {
                name: 'url',
                type: 'text',
                admin: {
                  condition: ({ linkType }) => linkType !== 'internal',
                },
                label: ({ t }) => t('fields:enterURL'),
                required: true,
              },
            ]
          },
        }),
        IndentFeature(),
        EXPERIMENTAL_TableFeature(),
      ]
    },
  }),
  //email: nodemailerAdapter(),
  endpoints: [...exportEndpoints, seedEndpoint],
  globals: [StoreSettings],
  // arabicAdmin must stay last: it translates the labels the other plugins add.
  plugins: [...plugins, arabicAdmin],
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  // Sharp is now an optional dependency -
  // if you want to resize images, crop, set focal point, etc.
  // make sure to install it and pass it to the config.
  sharp,
})
