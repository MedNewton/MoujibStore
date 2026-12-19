import { Clock, Mail, MapPin, Phone } from 'lucide-react'
import type { Metadata } from 'next'
import React from 'react'

import { ContactForm } from '@/components/store/ContactForm'
import { WhatsAppIcon } from '@/components/store/WhatsAppIcon'
import { getSettings } from '@/lib/store'
import { whatsappLink } from '@/lib/whatsapp'

export const metadata: Metadata = { title: 'اتصل بنا' }

export default async function ContactPage() {
  const settings = await getSettings()
  const wa = whatsappLink(settings.whatsapp, 'السلام عليكم')
  const cards = [
    settings.phone && { icon: Phone, title: 'الهاتف', value: settings.phone, href: `tel:${settings.phone}`, ltr: true },
    wa && { icon: WhatsAppIcon, title: 'واتساب', value: 'راسلنا مباشرة', href: wa },
    settings.email && { icon: Mail, title: 'البريد الإلكتروني', value: settings.email, href: `mailto:${settings.email}` },
    (settings.address || settings.city) && {
      icon: MapPin,
      title: 'العنوان',
      value: [settings.address, settings.city].filter(Boolean).join('، '),
      href: settings.mapUrl || undefined,
    },
    settings.openingHours && { icon: Clock, title: 'أوقات العمل', value: settings.openingHours },
  ].filter(Boolean) as {
    icon: React.ComponentType<{ className?: string }>
    title: string
    value: string
    href?: string
    ltr?: boolean
  }[]

  return (
    <div className="container py-10 md:py-16">
      <h1 className="text-2xl font-extrabold md:text-4xl">اتصل بنا</h1>
      <p className="mt-2 max-w-xl text-muted-foreground">
        عندك سؤال على منتج، بغيتي تعرف واش متوفر، ولا بغيتي تطلب بالهاتف؟ نحن هنا لمساعدتك.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1.2fr]">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          {cards.map(({ icon: Icon, title, value, href, ltr }) => {
            const content = (
              <>
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/20">
                  <Icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-sm text-muted-foreground">{title}</span>
                  <span className={`block font-bold ${ltr ? 'ltr-nums' : ''}`}>{value}</span>
                </span>
              </>
            )
            return (
              <li key={title}>
                {href ? (
                  <a
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 rounded-2xl border p-4 transition hover:border-ink"
                  >
                    {content}
                  </a>
                ) : (
                  <div className="flex items-center gap-4 rounded-2xl border p-4">{content}</div>
                )}
              </li>
            )
          })}
        </ul>
        <div className="rounded-3xl border p-5 md:p-8">
          <h2 className="mb-4 text-lg font-extrabold">أرسل لنا رسالة</h2>
          <ContactForm />
        </div>
      </div>
    </div>
  )
}
