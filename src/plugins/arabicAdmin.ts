import type { Block, CollectionConfig, Config, Field, GlobalConfig, Plugin, Tab } from 'payload'

/**
 * The admin panel is Arabic-only, but the plugins (ecommerce, SEO, forms) and the page
 * builder declare their field labels in English. This plugin runs last and translates every
 * remaining English label, tab, block name, select option and help text, so the whole back
 * office reads in Arabic. Labels that already have an Arabic version are left untouched.
 */

// Field labels, by field name (used when the label is a plain English string or missing).
const FIELD_LABELS: Record<string, string> = {
  accessToken: 'رمز الوصول',
  addresses: 'العناوين',
  appearance: 'المظهر',
  blockName: 'اسم القسم',
  caption: 'تعليق',
  cart: 'السلة',
  columns: 'الأعمدة',
  currency: 'العملة',
  customer: 'حساب الزبون',
  description: 'الوصف',
  enableIntro: 'إضافة مقدمة',
  enableLink: 'إضافة رابط',
  facebook: 'فيسبوك',
  field: 'الحقل',
  form: 'النموذج',
  generateSlug: 'إنشاء الرابط تلقائيًا',
  hero: 'الواجهة',
  image: 'صورة المشاركة',
  instagram: 'إنستغرام',
  introContent: 'نص المقدمة',
  label: 'الاسم الظاهر',
  layout: 'محتوى الصفحة',
  link: 'الرابط',
  links: 'الروابط',
  media: 'صورة / فيديو',
  name: 'المعرّف',
  newTab: 'فتح في نافذة جديدة',
  options: 'الاختيارات',
  orders: 'الطلبات',
  overview: 'نظرة عامة',
  preview: 'معاينة',
  product: 'المنتج',
  publishedOn: 'تاريخ النشر',
  reference: 'الصفحة المرتبطة',
  richText: 'النص',
  size: 'الحجم',
  slug: 'رابط الصفحة (slug)',
  stockApplied: 'تم خصم المخزون',
  style: 'النمط',
  submissionData: 'البيانات المرسلة',
  tiktok: 'تيك توك',
  title: 'العنوان',
  type: 'النوع',
  url: 'رابط مخصص',
  value: 'القيمة',
  variantType: 'نوع الاختيار',
}

// Labels that depend on the collection (same field name, different meaning).
const FIELD_LABELS_BY_COLLECTION: Record<string, Record<string, string>> = {
  variantTypes: { label: 'الاسم', name: 'المعرّف (بالإنجليزية، بدون مسافات)' },
  variantOptions: { label: 'الاسم', value: 'القيمة (بالإنجليزية، بدون مسافات)' },
  variants: { options: 'الاختيارات', title: 'الاسم' },
}

const TAB_LABELS: Record<string, string> = {
  Content: 'المحتوى',
  Hero: 'الواجهة',
  SEO: 'محركات البحث (SEO)',
}

const BLOCK_LABELS: Record<string, [string, string]> = {
  archive: ['قائمة', 'قوائم'],
  banner: ['شريط تنبيه', 'أشرطة تنبيه'],
  carousel: ['عرض متحرك', 'عروض متحركة'],
  code: ['كود', 'أكواد'],
  content: ['نص', 'نصوص'],
  cta: ['دعوة لاتخاذ إجراء', 'دعوات لاتخاذ إجراء'],
  formBlock: ['نموذج', 'نماذج'],
  mediaBlock: ['صورة', 'صور'],
  threeItemGrid: ['شبكة منتجات', 'شبكات منتجات'],
}

const OPTION_LABELS: Record<string, string> = {
  'Custom URL': 'رابط مخصص',
  Default: 'عادي',
  Error: 'خطأ',
  Full: 'كامل العرض',
  Half: 'نصف العرض',
  'High Impact': 'كبيرة',
  Info: 'معلومة',
  'Internal link': 'صفحة من الموقع',
  'Low Impact': 'صغيرة',
  'Medium Impact': 'متوسطة',
  None: 'بدون',
  'One Third': 'ثلث العرض',
  Outline: 'بإطار',
  Success: 'نجاح',
  'Two Thirds': 'ثلثا العرض',
  Warning: 'تحذير',
}

const DESCRIPTIONS: Record<string, string> = {
  'Choose how the link should be rendered.': 'اختر شكل عرض الرابط.',
  'Maximum upload file size: 12MB. Recommended file size for images is <500KB.':
    'الحد الأقصى للحجم 12MB، ويُفضّل أقل من 500KB.',
  'Used for administrative purposes, not shown to customers. This is populated by default.':
    'للاستعمال الداخلي فقط ولا يظهر للزبناء. يُملأ تلقائيًا.',
  'should be defaulted or dynamic based on label': 'تُملأ تلقائيًا من الاسم.',
}

const hasArabic = (value: unknown) =>
  Boolean(value && typeof value === 'object' && 'ar' in (value as Record<string, unknown>))

const translateFields = (fields: Field[] | undefined, collection: string): Field[] | undefined =>
  fields?.map((field) => translateField(field, collection))

function translateField(field: Field, collection: string): Field {
  // Fields are a large union type; this walker only reads/writes a few shared keys.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const f = { ...field } as any

  if ('name' in f && typeof f.name === 'string' && f.label !== false && !hasArabic(f.label)) {
    const label = FIELD_LABELS_BY_COLLECTION[collection]?.[f.name] ?? FIELD_LABELS[f.name]
    if (label && (typeof f.label === 'string' || f.label === undefined)) f.label = label
  }

  const description = f.admin?.description
  if (typeof description === 'string' && DESCRIPTIONS[description]) {
    f.admin = { ...f.admin, description: DESCRIPTIONS[description] }
  }

  if ((f.type === 'select' || f.type === 'radio') && Array.isArray(f.options)) {
    f.options = f.options.map((option: any) =>
      typeof option === 'object' && typeof option.label === 'string' && OPTION_LABELS[option.label]
        ? { ...option, label: OPTION_LABELS[option.label] }
        : option,
    )
  }

  if (f.type === 'tabs') {
    f.tabs = f.tabs.map((tab: Tab) => {
      const t = { ...tab }
      if (typeof t.label === 'string' && TAB_LABELS[t.label]) t.label = TAB_LABELS[t.label]
      t.fields = translateFields(t.fields, collection) as Field[]
      return t
    })
  }

  if ('fields' in f && Array.isArray(f.fields)) {
    f.fields = translateFields(f.fields, collection) as Field[]
  }

  if (f.type === 'blocks' && Array.isArray(f.blocks)) {
    f.blocks = f.blocks.map((block: Block) => {
      const names = BLOCK_LABELS[block.slug]
      return {
        ...block,
        ...(names && !hasArabic(block.labels?.singular)
          ? { labels: { singular: names[0], plural: names[1] } }
          : {}),
        fields: translateFields(block.fields, collection) as Field[],
      }
    })
  }

  return f as Field
}

export const arabicAdmin: Plugin = (config: Config): Config => ({
  ...config,
  collections: config.collections?.map((collection): CollectionConfig => ({
    ...collection,
    admin: { ...collection.admin, hideAPIURL: true },
    fields: translateFields(collection.fields, collection.slug) as Field[],
  })),
  globals: config.globals?.map((global): GlobalConfig => ({
    ...global,
    admin: { ...global.admin, hideAPIURL: true },
    fields: translateFields(global.fields, global.slug) as Field[],
  })),
})
