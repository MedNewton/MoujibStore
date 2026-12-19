import fs from 'fs'
import path from 'path'
import type { Payload, PayloadRequest } from 'payload'

/**
 * Demo catalogue based on MoujibStore's product list.
 * Prices (in dirhams) and stock levels are PLACEHOLDERS: edit them in the admin.
 * Product photos re-use the category photo until real photos are uploaded.
 */

type DemoProduct = {
  title: string
  keywords: string
  price: number
  compareAt?: number
  stock?: number
  featured?: boolean
  brand?: string
  short?: string
  /** variant type key + options with their own price/stock */
  variants?: {
    type: 'power' | 'iphone' | 'color'
    options: { label: string; price?: number; stock?: number }[]
  }
}

const CATEGORIES: {
  slug: string
  title: string
  description: string
  image: string
  products: DemoProduct[]
}[] = [
  {
    slug: 'chargers',
    title: 'الشواحن وأجهزة الطاقة',
    description: 'شواحن سريعة وأصلية لكل الهواتف، كابلات ومشتركات USB.',
    image: 'chargers.jpg',
    products: [
      {
        title: 'شاحن آيفون 20W',
        keywords: 'Chargeur iPhone, adaptateur, apple',
        price: 149,
        compareAt: 199,
        stock: 15,
        featured: true,
        short: 'شاحن سريع USB-C متوافق مع جميع أجهزة آيفون.',
      },
      {
        title: 'شاحن سامسونج 25W',
        keywords: 'Chargeur Samsung, super fast charging',
        price: 129,
        stock: 12,
        short: 'شحن فائق السرعة لهواتف سامسونج جالاكسي.',
      },
      {
        title: 'شاحن Type-C سريع',
        keywords: 'Chargeur Type-C 20W 25W 45W, chargeur rapide usb-c',
        price: 99,
        featured: true,
        short: 'اختر القوة المناسبة لهاتفك: 20W أو 25W أو 45W.',
        variants: {
          type: 'power',
          options: [
            { label: '20W', price: 99, stock: 10 },
            { label: '25W', price: 119, stock: 8 },
            { label: '45W', price: 179, stock: 4 },
          ],
        },
      },
      {
        title: 'كابل USB-C',
        keywords: 'Câble USB-C, cable type c',
        price: 49,
        stock: 40,
        short: 'كابل متين للشحن ونقل البيانات، طول 1 متر.',
      },
      {
        title: 'كابل لايتنينغ للآيفون',
        keywords: 'Câble Lightning, cable iphone',
        price: 49,
        stock: 35,
        short: 'كابل شحن للآيفون، طول 1 متر.',
      },
      {
        title: 'شاحن سريع',
        keywords: 'Chargeur rapide, fast charger, quick charge',
        price: 99,
        stock: 20,
      },
      {
        title: 'مشترك USB متعدد المنافذ',
        keywords: 'Multiprise USB, multiprise',
        price: 149,
        stock: 6,
      },
    ],
  },
  {
    slug: 'phone-cases',
    title: 'أغطية وحماية الهواتف',
    description: 'كوكات لجميع الموديلات، زجاج حماية للشاشة والكاميرا.',
    image: 'cases.jpg',
    products: [
      {
        title: 'كوك آيفون',
        keywords: 'Coque iPhone, housse, etui',
        price: 79,
        featured: true,
        short: 'اختر موديل الآيفون ديالك.',
        variants: {
          type: 'iphone',
          options: [
            { label: 'iPhone 11', stock: 6 },
            { label: 'iPhone 12', stock: 6 },
            { label: 'iPhone 13', stock: 8 },
            { label: 'iPhone 14', stock: 8 },
            { label: 'iPhone 15', stock: 5 },
            { label: 'iPhone 15 Pro Max', price: 89, stock: 4 },
          ],
        },
      },
      { title: 'كوك سامسونج', keywords: 'Coque Samsung, galaxy', price: 69, stock: 15 },
      { title: 'كوك ريدمي', keywords: 'Coque Redmi, xiaomi', price: 59, stock: 15 },
      { title: 'كوك شفاف', keywords: 'Coque transparente, silicone', price: 49, stock: 25 },
      {
        title: 'كوك مضاد للصدمات',
        keywords: 'Coque anti-choc, antichoc',
        price: 89,
        compareAt: 119,
        featured: true,
        variants: {
          type: 'color',
          options: [
            { label: 'أسود', stock: 6 },
            { label: 'أزرق', stock: 5 },
            { label: 'أحمر', stock: 4 },
            { label: 'أخضر', stock: 3 },
            { label: 'برتقالي', stock: 3 },
          ],
        },
      },
      {
        title: 'زجاج حماية الشاشة',
        keywords: 'Verre trempé, glass, protection ecran',
        price: 39,
        stock: 50,
      },
      { title: 'حماية الكاميرا', keywords: 'Protection caméra, camera lens', price: 39, stock: 30 },
      { title: 'فيلم هيدروجيل', keywords: 'Film hydrogel, protection', price: 59, stock: 20 },
    ],
  },
  {
    slug: 'audio',
    title: 'السماعات والصوتيات',
    description: 'سماعات بلوتوث وسلكية، هيدفون، مكبرات صوت وميكروفونات.',
    image: 'audio.jpg',
    products: [
      {
        title: 'سماعات بلوتوث لاسلكية',
        keywords: 'Écouteurs Bluetooth, airpods, earbuds',
        price: 199,
        compareAt: 249,
        stock: 10,
        featured: true,
        short: 'صوت نقي، بطارية تدوم طويلا وعلبة شحن.',
      },
      { title: 'سماعات سلكية', keywords: 'Écouteurs filaires, kit, kitman', price: 49, stock: 25 },
      { title: 'هيدفون بلوتوث', keywords: 'Casque Bluetooth, headphone', price: 249, stock: 5 },
      {
        title: 'مكبر صوت بلوتوث صغير',
        keywords: 'Mini haut-parleur Bluetooth, speaker, baffle',
        price: 149,
        stock: 7,
        featured: true,
      },
      { title: 'ميكروفون لاسلكي', keywords: 'Microphone sans fil, micro', price: 199, stock: 4 },
    ],
  },
  {
    slug: 'power-banks',
    title: 'البطاريات والطاقة',
    description: 'باور بانك، شواحن لاسلكية وماغ سيف.',
    image: 'power.jpg',
    products: [
      {
        title: 'باور بانك 10000mAh',
        keywords: 'Power Bank 10.000 mAh, batterie externe',
        price: 149,
        stock: 12,
        featured: true,
      },
      {
        title: 'باور بانك 20000mAh',
        keywords: 'Power Bank 20.000 mAh, batterie externe',
        price: 229,
        compareAt: 269,
        stock: 8,
      },
      {
        title: 'باور بانك ماغ سيف',
        keywords: 'Power Bank MagSafe, magnetique',
        price: 249,
        stock: 6,
      },
      {
        title: 'شاحن لاسلكي',
        keywords: 'Chargeur sans fil, wireless charger, induction',
        price: 149,
        stock: 9,
      },
      {
        title: 'حامل شاحن مغناطيسي',
        keywords: 'Support chargeur magnétique, magsafe stand',
        price: 199,
        stock: 4,
      },
    ],
  },
  {
    slug: 'car-accessories',
    title: 'إكسسوارات السيارات',
    description: 'حوامل الهاتف للسيارة، شواحن وكابلات السيارة.',
    image: 'car.jpg',
    products: [
      {
        title: 'حامل الهاتف للسيارة',
        keywords: 'Support téléphone voiture, porte telephone',
        price: 79,
        stock: 14,
      },
      {
        title: 'شاحن سيارة USB',
        keywords: 'Chargeur voiture USB, allume cigare',
        price: 79,
        stock: 12,
      },
      {
        title: 'حامل مغناطيسي للسيارة',
        keywords: 'Support magnétique voiture, aimant',
        price: 99,
        stock: 10,
        featured: true,
      },
      { title: 'كابل السيارة', keywords: 'Câble voiture, cable court', price: 49, stock: 20 },
    ],
  },
]

const VARIANT_TYPES = {
  power: { name: 'power', label: 'القوة' },
  iphone: { name: 'iphone-model', label: 'موديل الآيفون' },
  color: { name: 'color', label: 'اللون' },
} as const

const dh = (value: number) => Math.round(value * 100)

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, '-')
    .replace(/(^-|-$)/g, '')

/**
 * Options for creating a media document. The storage plugin caches the uploaded file on
 * `req.context`, and Payload keeps the context object we pass by reference, so a shared
 * context (or a shared req) makes every upload after the first one silently reuse or skip
 * the first file. Each media create therefore gets its own fresh context and no req.
 */
const mediaCtx = () => ({ overrideAccess: true, context: { disableRevalidate: true } })

/**
 * Re-uploads demo photos whose media document exists but whose file is missing from the
 * Vercel Blob store (an earlier seed saved the documents without uploading the files).
 * Only files that ship in public/seed are checked, so this is cheap and never touches
 * photos added in the back office. Returns the number of files restored.
 */
export async function repairMissingDemoBlobs({ payload }: { payload: Payload }) {
  const token = process.env.BLOB_READ_WRITE_TOKEN
  if (!token) return 0
  const seedDir = path.resolve(process.cwd(), 'public/seed')
  const seedFiles = CATEGORIES.map((c) => c.image).filter((f) =>
    fs.existsSync(path.join(seedDir, f)),
  )
  if (!seedFiles.length) return 0

  const { docs } = await payload.find({
    collection: 'media',
    where: { filename: { in: seedFiles } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
  })
  const { put } = await import('@vercel/blob')
  let restored = 0
  for (const doc of docs) {
    if (!doc.url?.startsWith('https://') || !doc.filename) continue
    const head = await fetch(doc.url, { method: 'HEAD' }).catch(() => null)
    if (head?.ok) continue
    const data = fs.readFileSync(path.join(seedDir, doc.filename))
    const pathname = new URL(doc.url).pathname.replace(/^\/+/, '')
    await put(pathname, data, {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: doc.mimeType || 'image/jpeg',
      token,
    })
    payload.logger.info(`[build seed] Restored missing photo ${pathname}`)
    restored++
  }
  return restored
}

async function loadImage(file: string, serverURL?: string) {
  const local = path.resolve(process.cwd(), 'public/seed', file)
  if (fs.existsSync(local)) {
    const data = fs.readFileSync(local)
    return { data, mimetype: 'image/jpeg', name: file, size: data.length }
  }
  const res = await fetch(`${serverURL}/seed/${file}`)
  if (!res.ok) throw new Error(`Could not load seed image ${file}`)
  const data = Buffer.from(await res.arrayBuffer())
  return { data, mimetype: 'image/jpeg', name: file, size: data.length }
}

export async function seedDemo({
  payload,
  req,
  serverURL,
}: {
  payload: Payload
  req?: PayloadRequest
  serverURL?: string
}) {
  const existing = await payload.count({ collection: 'products', overrideAccess: true })
  if (existing.totalDocs > 0) {
    return { created: 0, message: 'Products already exist, nothing was seeded.' }
  }

  const ctx = { req, overrideAccess: true, context: { disableRevalidate: true } }
  let created = 0

  await payload.updateGlobal({
    slug: 'store-settings',
    data: {
      storeName: 'MoujibStore',
      tagline: 'كل إكسسوارات هاتفك في مكان واحد',
      announcement: 'الدفع عند الاستلام 💵 التوصيل لجميع المدن المغربية 🚚',
      openingHours: 'كل يوم من 10:00 إلى 22:00',
      deliveryFee: dh(30),
      freeDeliveryFrom: dh(400),
      deliveryInfo: 'التوصيل خلال 24 إلى 72 ساعة حسب المدينة. الدفع نقدًا عند الاستلام.',
    },
    ...ctx,
  })

  // Variant types and options
  const typeIDs: Record<string, number> = {}
  const optionIDs: Record<string, number> = {}
  for (const [key, def] of Object.entries(VARIANT_TYPES)) {
    const type = await payload.create({ collection: 'variantTypes', data: { ...def }, ...ctx })
    typeIDs[key] = type.id
  }
  for (const category of CATEGORIES) {
    for (const product of category.products) {
      if (!product.variants) continue
      for (const option of product.variants.options) {
        const id = `${product.variants.type}:${option.label}`
        if (optionIDs[id]) continue
        const created = await payload.create({
          collection: 'variantOptions',
          data: {
            label: option.label,
            value: slugify(option.label),
            variantType: typeIDs[product.variants.type],
          },
          ...ctx,
        })
        optionIDs[id] = created.id
      }
    }
  }

  for (const [index, category] of CATEGORIES.entries()) {
    // Images are optional: on Vercel without a Blob store the upload cannot be saved,
    // so the demo still loads (without pictures) instead of failing.
    const image = await (async () =>
      payload.create({
        collection: 'media',
        data: { alt: category.title },
        file: await loadImage(category.image, serverURL),
        ...mediaCtx(),
      }))().catch((err) => {
      payload.logger.warn(`Seed image ${category.image} skipped: ${err?.message ?? err}`)
      return null
    })
    const cat = await payload.create({
      collection: 'categories',
      data: {
        title: category.title,
        slug: category.slug,
        description: category.description,
        image: image?.id,
        sortOrder: index + 1,
        showOnHome: true,
      },
      ...ctx,
    })

    for (const product of category.products) {
      const hasVariants = Boolean(product.variants)
      const doc = await payload.create({
        collection: 'products',
        data: {
          title: product.title,
          slug: slugify(product.keywords.split(',')[0]),
          shortDescription: product.short,
          searchKeywords: product.keywords,
          categories: [cat.id],
          gallery: image ? [{ image: image.id }] : [],
          featured: Boolean(product.featured),
          brand: product.brand,
          priceInMADEnabled: true,
          priceInMAD: dh(product.price),
          compareAtPrice: product.compareAt ? dh(product.compareAt) : undefined,
          inventory: hasVariants ? 0 : (product.stock ?? 10),
          enableVariants: hasVariants,
          variantTypes: hasVariants ? [typeIDs[product.variants!.type]] : [],
          _status: 'published',
        },
        ...ctx,
      })

      if (product.variants) {
        for (const option of product.variants.options) {
          await payload.create({
            collection: 'variants',
            data: {
              product: doc.id,
              options: [optionIDs[`${product.variants.type}:${option.label}`]],
              priceInMADEnabled: true,
              priceInMAD: dh(option.price ?? product.price),
              inventory: option.stock ?? 5,
              _status: 'published',
            },
            ...ctx,
          })
        }
      }
      created++
    }
  }

  await payload.create({
    collection: 'pages',
    data: {
      title: 'سياسة التوصيل والإرجاع',
      slug: 'delivery-returns',
      _status: 'published',
      hero: { type: 'none' },
      layout: [
        {
          blockType: 'content',
          columns: [
            {
              size: 'full',
              richText: richText([
                ['h2', 'التوصيل'],
                [
                  'p',
                  'نوصل لجميع المدن المغربية خلال 24 إلى 72 ساعة. نتصل بك أولًا لتأكيد الطلب والعنوان.',
                ],
                ['h2', 'الدفع'],
                ['p', 'الدفع نقدًا عند الاستلام. يمكنك تفقد المنتج قبل الدفع.'],
                ['h2', 'الإرجاع والاستبدال'],
                ['p', 'إذا كان المنتج معيبًا أو غير مطابق، تواصل معنا خلال 7 أيام لاستبداله.'],
              ]),
            },
          ],
        },
      ],
    } as any,
    ...ctx,
  })

  return { created, message: `Seeded ${created} products in ${CATEGORIES.length} categories.` }
}

/** Minimal Lexical rich text builder for headings/paragraphs. */
function richText(blocks: ['h2' | 'p', string][]) {
  return {
    root: {
      type: 'root',
      direction: 'rtl',
      format: '',
      indent: 0,
      version: 1,
      children: blocks.map(([tag, text]) => ({
        type: tag === 'p' ? 'paragraph' : 'heading',
        ...(tag === 'p' ? { textFormat: 0, textStyle: '' } : { tag }),
        direction: 'rtl',
        format: '',
        indent: 0,
        version: 1,
        children: [
          { type: 'text', text, detail: 0, format: 0, mode: 'normal', style: '', version: 1 },
        ],
      })),
    },
  } as any
}

/**
 * Repair step for stores seeded without pictures (e.g. image storage was unavailable):
 * gives each demo category with no image its photo, and uses it for that category's
 * products that have no gallery. Never touches categories or products that already have images.
 */
export async function attachDemoImages({
  payload,
  serverURL,
}: {
  payload: Payload
  serverURL?: string
}) {
  const ctx = { overrideAccess: true, context: { disableRevalidate: true } }
  let attached = 0

  for (const category of CATEGORIES) {
    const found = await payload.find({
      collection: 'categories',
      where: { slug: { equals: category.slug } },
      limit: 1,
      depth: 0,
      ...ctx,
    })
    const cat = found.docs[0]
    if (!cat || cat.image) continue

    const image = await payload.create({
      collection: 'media',
      data: { alt: category.title },
      file: await loadImage(category.image, serverURL),
      ...mediaCtx(),
    })
    await payload.update({
      collection: 'categories',
      id: cat.id,
      data: { image: image.id },
      ...ctx,
    })

    const products = await payload.find({
      collection: 'products',
      where: { categories: { contains: cat.id } },
      limit: 200,
      depth: 0,
      draft: true,
      ...ctx,
    })
    for (const product of products.docs) {
      if (product.gallery?.length) continue
      await payload.update({
        collection: 'products',
        id: product.id,
        data: { gallery: [{ image: image.id }], _status: product._status ?? 'published' },
        ...ctx,
      })
      attached++
    }
  }
  return attached
}
