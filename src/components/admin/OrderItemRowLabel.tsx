'use client'
import { useRowLabel } from '@payloadcms/ui'

export const OrderItemRowLabel = () => {
  const { data, rowNumber } = useRowLabel<{ title?: string; quantity?: number }>()
  const index = (rowNumber ?? 0) + 1
  return (
    <span>
      {data?.title ? `${data.quantity ?? 1} × ${data.title}` : `منتج ${index}`}
    </span>
  )
}
