'use client'

import React, { useActionState } from 'react'

import { sendMessage } from '@/app/(app)/contact/actions'

export function ContactForm() {
  const [state, action, pending] = useActionState(sendMessage, null)

  if (state?.ok) {
    return <p className="rounded-2xl bg-green-50 p-6 text-center font-bold text-green-800">{state.message}</p>
  }

  const input = 'h-12 w-full rounded-xl border bg-white px-4 outline-none focus:border-ink'
  return (
    <form action={action} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" placeholder="الاسم" required className={input} />
        <input name="phone" type="tel" placeholder="رقم الهاتف" required className={input} />
      </div>
      <textarea name="message" rows={5} placeholder="رسالتك..." required className={`${input} h-auto py-3`} />
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {state && !state.ok && <p className="text-sm font-semibold text-red-600">{state.message}</p>}
      <button disabled={pending} className="h-12 rounded-full bg-ink px-8 font-bold text-white disabled:opacity-60">
        {pending ? 'جاري الإرسال...' : 'إرسال'}
      </button>
    </form>
  )
}
