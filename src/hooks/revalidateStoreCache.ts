import type {
  CollectionAfterChangeHook,
  CollectionAfterDeleteHook,
  GlobalAfterChangeHook,
} from 'payload'

import { revalidateTag } from 'next/cache'

/**
 * The storefront caches categories and store settings for 60 seconds. These hooks clear
 * that cache when they are edited in the back office, so the menu, home page and contact
 * details update on the next visit. Skipped for scripts (seed, build), which run outside
 * Next.js and pass `disableRevalidate`.
 */
const clear = (tag: string, context: Record<string, unknown>) => {
  if (context.disableRevalidate) return
  try {
    revalidateTag(tag, { expire: 0 })
  } catch {
    // Not inside a Next.js request (e.g. a CLI script): the 60s cache expiry still applies.
  }
}

export const revalidateTagAfterChange =
  (tag: string): CollectionAfterChangeHook =>
  ({ doc, req: { context } }) => {
    clear(tag, context)
    return doc
  }

export const revalidateTagAfterDelete =
  (tag: string): CollectionAfterDeleteHook =>
  ({ doc, req: { context } }) => {
    clear(tag, context)
    return doc
  }

export const revalidateGlobalTag =
  (tag: string): GlobalAfterChangeHook =>
  ({ doc, req: { context } }) => {
    clear(tag, context)
    return doc
  }
