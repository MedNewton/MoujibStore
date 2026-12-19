import type { PayloadRequest } from 'payload'

type Rel = number | string | { id: number | string } | null | undefined

export type StockLine = {
  product?: Rel
  variant?: Rel
  quantity?: number | null
}

/** Order statuses that keep stock reserved/deducted. */
export const STOCK_HOLDING_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered'] as const

export const holdsStock = (status?: string | null) =>
  !status || (STOCK_HOLDING_STATUSES as readonly string[]).includes(status)

export const relID = (value: Rel): number | string | undefined => {
  if (value === null || value === undefined || value === '') return undefined
  if (typeof value === 'object') return value.id
  return value
}

const lineKey = (line: StockLine) => {
  const variant = relID(line.variant)
  if (variant !== undefined) return `variants:${variant}`
  const product = relID(line.product)
  if (product !== undefined) return `products:${product}`
  return undefined
}

const toMap = (lines: StockLine[] | null | undefined) => {
  const map = new Map<string, number>()
  for (const line of lines || []) {
    const key = lineKey(line)
    if (!key) continue
    map.set(key, (map.get(key) || 0) + Math.max(0, Number(line.quantity) || 0))
  }
  return map
}

/**
 * Moves stock from "what the order currently holds" (`applied`) to "what it should hold" (`target`).
 * Positive difference => stock is deducted, negative => stock is given back.
 * Runs inside the same request/transaction as the order change.
 */
export const syncStock = async ({
  applied,
  req,
  target,
}: {
  applied: StockLine[] | null | undefined
  req: PayloadRequest
  target: StockLine[] | null | undefined
}) => {
  const before = toMap(applied)
  const after = toMap(target)
  const keys = new Set([...before.keys(), ...after.keys()])

  for (const key of keys) {
    const delta = (after.get(key) || 0) - (before.get(key) || 0)
    if (delta === 0) continue

    const [collection, id] = key.split(':') as ['products' | 'variants', string]
    const docID = Number.isNaN(Number(id)) ? id : Number(id)

    const doc = await req.payload
      .findByID({ collection, id: docID, depth: 0, req, select: { inventory: true } })
      .catch(() => null)

    if (!doc) continue

    const current = typeof doc.inventory === 'number' ? doc.inventory : 0
    await req.payload.update({
      collection,
      id: docID,
      data: { inventory: Math.max(0, current - delta) },
      depth: 0,
      req,
      context: { fromOrderStockSync: true },
    })
  }
}
