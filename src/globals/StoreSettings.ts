import type { GlobalConfig } from 'payload'

import { adminOnly } from '@/access/adminOnly'
import { currenciesConfig, MAD } from '@/lib/currency'
import { revalidateGlobalTag } from '@/hooks/revalidateStoreCache'
import { l } from '@/lib/i18n'

const priceAdmin = {
  components: {
    Field: {
      path: '@payloadcms/plugin-ecommerce/rsc#PriceInput',
      clientProps: { currenciesConfig, currency: MAD },
    },
  },
}

export const StoreSettings: GlobalConfig = {
  slug: 'store-settings',
  label: l('إعدادات المتجر', 'Store settings'),
  admin: { group: l('الإعدادات', 'Settings') },
  access: { read: () => true, update: adminOnly },
  hooks: { afterChange: [revalidateGlobalTag('store-settings')] },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: l('معلومات عامة', 'General'),
          fields: [
            {
              name: 'storeName',
              type: 'text',
              label: l('اسم المتجر', 'Store name'),
              defaultValue: 'MoujibStore',
              required: true,
            },
            {
              name: 'tagline',
              type: 'text',
              label: l('شعار قصير', 'Tagline'),
              defaultValue: 'كل إكسسوارات هاتفك في مكان واحد',
            },
            {
              name: 'announcement',
              type: 'text',
              label: l('شريط الإعلان (أعلى الموقع)', 'Announcement bar'),
              defaultValue: 'الدفع عند الاستلام 🚚 التوصيل لجميع المدن المغربية',
            },
          ],
        },
        {
          label: l('التواصل', 'Contact'),
          fields: [
            {
              type: 'row',
              fields: [
                { name: 'phone', type: 'text', label: l('رقم الهاتف', 'Phone') },
                {
                  name: 'whatsapp',
                  type: 'text',
                  label: l(
                    'رقم واتساب (بصيغة دولية مثل 2126XXXXXXXX)',
                    'WhatsApp (e.g. 2126XXXXXXXX)',
                  ),
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'email', type: 'email', label: l('البريد الإلكتروني', 'Email') },
                { name: 'city', type: 'text', label: l('المدينة', 'City') },
              ],
            },
            { name: 'address', type: 'textarea', label: l('عنوان المحل', 'Shop address') },
            {
              name: 'mapUrl',
              type: 'text',
              label: l('رابط Google Maps', 'Google Maps link'),
            },
            {
              name: 'openingHours',
              type: 'text',
              label: l('أوقات العمل', 'Opening hours'),
              defaultValue: 'كل يوم من 10:00 إلى 22:00',
            },
            {
              type: 'row',
              fields: [
                { name: 'facebook', type: 'text', label: 'Facebook' },
                { name: 'instagram', type: 'text', label: 'Instagram' },
                { name: 'tiktok', type: 'text', label: 'TikTok' },
              ],
            },
          ],
        },
        {
          label: l('التوصيل', 'Delivery'),
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'deliveryFee',
                  type: 'number',
                  label: l('ثمن التوصيل الافتراضي', 'Default delivery fee'),
                  defaultValue: 3000,
                  admin: priceAdmin,
                },
                {
                  name: 'freeDeliveryFrom',
                  type: 'number',
                  label: l('توصيل مجاني ابتداءً من (اتركه فارغًا لإلغائه)', 'Free delivery from'),
                  admin: priceAdmin,
                },
              ],
            },
            {
              name: 'cityFees',
              type: 'array',
              label: l('أثمنة خاصة ببعض المدن', 'City-specific fees'),
              labels: { singular: l('مدينة', 'City'), plural: l('مدن', 'Cities') },
              admin: {
                description: l(
                  'مثلا: مدينة المحل بثمن أقل. المدن غير المذكورة تأخذ الثمن الافتراضي.',
                  'Cities not listed use the default fee.',
                ),
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'city', type: 'text', label: l('المدينة', 'City'), required: true },
                    {
                      name: 'fee',
                      type: 'number',
                      label: l('ثمن التوصيل', 'Fee'),
                      required: true,
                      admin: priceAdmin,
                    },
                  ],
                },
              ],
            },
            {
              name: 'deliveryInfo',
              type: 'textarea',
              label: l(
                'معلومات التوصيل (تظهر في صفحة المنتج)',
                'Delivery info (shown on product page)',
              ),
              defaultValue: 'التوصيل خلال 24 إلى 72 ساعة. الدفع نقدًا عند الاستلام.',
            },
          ],
        },
      ],
    },
  ],
}
