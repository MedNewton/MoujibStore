import type { CollectionBeforeValidateHook, CollectionSlug } from 'payload'

/**
 * Turns a name into a URL slug while keeping Arabic letters (Payload's default keeps only
 * Latin letters, so "ساعات ذكية" became "-"). Removes Arabic diacritics and tatweel,
 * lowercases Latin letters and joins words with "-".
 */
export const toSlug = (value: unknown): string =>
  String(value ?? '')
    .normalize('NFKC')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)

/** Synchronous slug generator for `slugField({ slugify })` (Payload requires it to be sync). */
export const arabicSlugify = ({ valueToSlugify }: { valueToSlugify?: unknown }) =>
  toSlug(valueToSlugify) || undefined

/**
 * Collection `beforeValidate` hook: fills in the slug from the name when it is empty and adds
 * -2, -3… when another document already uses it, so two products with the same name can
 * both be saved instead of failing with "value must be unique".
 */
export const ensureUniqueSlug =
  (collection: CollectionSlug): CollectionBeforeValidateHook =>
  async ({ data, operation, originalDoc, req }) => {
    if (!data) return data
    const source = data.slug || (operation === 'create' ? data.title : undefined)
    const base = toSlug(source)
    if (!base) return data

    const ownID = originalDoc?.id
    for (let n = 1; n < 50; n++) {
      const candidate = n === 1 ? base : `${base}-${n}`
      const { totalDocs } = await req.payload.count({
        collection,
        where: {
          and: [{ slug: { equals: candidate } }, ...(ownID ? [{ id: { not_equals: ownID } }] : [])],
        },
        overrideAccess: true,
        req,
      })
      if (totalDocs === 0) {
        data.slug = candidate
        return data
      }
    }
    data.slug = `${base}-${Date.now().toString(36)}`
    return data
  }
