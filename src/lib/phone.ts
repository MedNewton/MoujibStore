/** Normalizes a Moroccan phone number to 0XXXXXXXXX. Returns null when invalid. */
export const normalizeMoroccanPhone = (input: string): string | null => {
  const digits = (input || '').replace(/[^\d+]/g, '').replace(/^00/, '+')
  const local = digits.replace(/^\+?212/, '0')
  return /^0[5-7]\d{8}$/.test(local) ? local : null
}
