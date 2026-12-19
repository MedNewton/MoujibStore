'use client'

import { Toaster } from 'sonner'

export const SonnerProvider = () => (
  <Toaster richColors position="top-center" dir="rtl" theme="light" toastOptions={{ style: { fontFamily: 'var(--font-cairo)' } }} />
)
