'use client'

import React, { useState } from 'react'

export function SeedButton() {
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  return (
    <div className="moujib-dashboard__alert" style={{ cursor: 'default' }}>
      <p style={{ margin: '0 0 0.75rem' }}>
        المتجر فارغ حاليًا. يمكنك تحميل المنتجات التجريبية (الفئات الخمس وحوالي 30 منتجًا من لائحتك) ثم تعديل الأثمنة
        والصور والمخزون.
      </p>
      <button
        type="button"
        className="mj-btn mj-btn--primary"
        disabled={state === 'loading' || state === 'done'}
        onClick={async () => {
          setState('loading')
          const res = await fetch('/api/seed-demo', { method: 'POST', credentials: 'include' })
          const json = await res.json().catch(() => ({}))
          if (res.ok) {
            setState('done')
            setMessage('تم! حدّث الصفحة لرؤية المنتجات.')
            setTimeout(() => window.location.reload(), 1200)
          } else {
            setState('error')
            setMessage(json.error || 'وقع خطأ')
          }
        }}
      >
        {state === 'loading' ? 'جاري التحميل... (قد يستغرق دقيقة)' : '⬇ تحميل المنتجات التجريبية'}
      </button>
      {message && <p style={{ margin: '0.75rem 0 0' }}>{message}</p>}
    </div>
  )
}
