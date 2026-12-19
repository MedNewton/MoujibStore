'use client'

import React from 'react'

export default function Error({ reset }: { reset: () => void }) {
  return (
    <div className="container py-24 text-center">
      <h2 className="text-2xl font-extrabold">وقع خطأ مؤقت 😕</h2>
      <p className="mt-2 text-muted-foreground">المرجو إعادة المحاولة بعد لحظات.</p>
      <button
        className="mt-6 rounded-full bg-ink px-6 py-3 font-bold text-white"
        onClick={() => reset()}
        type="button"
      >
        إعادة المحاولة
      </button>
    </div>
  )
}
