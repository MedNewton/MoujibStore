'use client'

import React from 'react'

/** Last-resort error page (replaces the whole layout when it crashes). Kept dependency-free on purpose. */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, -apple-system, "Segoe UI", Tahoma, sans-serif',
          background: '#fff',
          color: '#0E0E10',
          textAlign: 'center',
          padding: 24,
        }}
      >
        <div style={{ maxWidth: 420 }}>
          <div style={{ fontSize: 56 }}>⚡</div>
          <h1 style={{ fontSize: 24, margin: '12px 0 8px' }}>عذرًا، وقع خطأ غير متوقع</h1>
          <p style={{ color: '#555', margin: 0 }}>أعد تحميل الصفحة. إذا تكرر المشكل تواصل معنا.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 24 }}>
            <button
              onClick={() => (reset ? reset() : window.location.reload())}
              style={{ background: '#0E0E10', color: '#fff', border: 0, borderRadius: 999, padding: '12px 24px', fontWeight: 700, fontSize: 16 }}
            >
              إعادة المحاولة
            </button>
            <a href="/" style={{ border: '1px solid #ddd', borderRadius: 999, padding: '12px 24px', fontWeight: 700, color: '#0E0E10', textDecoration: 'none' }}>
              الرئيسية
            </a>
          </div>
          {(error?.digest || error?.message) && (
            <p dir="ltr" style={{ marginTop: 24, fontSize: 11, color: '#999', wordBreak: 'break-word' }}>
              {error.digest ? `ref: ${error.digest}` : error.message}
            </p>
          )}
        </div>
      </body>
    </html>
  )
}
