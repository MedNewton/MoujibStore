import type { Config, Plugin } from 'payload'

/** Order of the admin sidebar groups (by English label). */
const GROUP_ORDER = ['Sales', 'Catalog', 'Content', 'Settings']

const groupRank = (admin: any) => {
  const group = admin?.group
  const key = typeof group === 'object' && group ? group.en : group
  const index = GROUP_ORDER.indexOf(key)
  return index === -1 ? GROUP_ORDER.length : index
}

/** Sorts collections and globals so the admin sidebar shows the most used sections first. */
export const adminOrderPlugin: Plugin = (config: Config): Config => ({
  ...config,
  collections: [...(config.collections || [])]
    .map((c, i) => ({ c, i }))
    .sort((a, b) => groupRank(a.c.admin) - groupRank(b.c.admin) || a.i - b.i)
    .map(({ c }) => c),
})
