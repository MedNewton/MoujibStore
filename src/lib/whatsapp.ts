/** Builds a wa.me link. `number` should be in international format (e.g. 2126XXXXXXXX). */
export const whatsappLink = (number: string | null | undefined, text?: string) => {
  const digits = (number || '').replace(/\D/g, '').replace(/^00/, '')
  if (!digits) return undefined
  const normalized = digits.startsWith('0') ? `212${digits.slice(1)}` : digits
  return `https://wa.me/${normalized}${text ? `?text=${encodeURIComponent(text)}` : ''}`
}
