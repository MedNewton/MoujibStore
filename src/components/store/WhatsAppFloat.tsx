import React from 'react'

import { getSettings } from '@/lib/store'
import { whatsappLink } from '@/lib/whatsapp'

import { WhatsAppIcon } from './WhatsAppIcon'

export { WhatsAppIcon }

export async function WhatsAppFloat() {
  const settings = await getSettings()
  const href = whatsappLink(settings.whatsapp, 'السلام عليكم، عندي سؤال على منتج في MoujibStore')
  if (!href) return null
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل معنا عبر واتساب"
      className="fixed bottom-5 left-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105"
    >
      <WhatsAppIcon className="h-7 w-7" />
    </a>
  )
}
