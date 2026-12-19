import React from 'react'

const Mark = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden>
    <rect width="64" height="64" rx="15" fill="#0E0E10" />
    <path d="M24 23v-3.5a8 8 0 0 1 16 0V23" fill="none" stroke="#FFC21A" strokeWidth="3.6" strokeLinecap="round" />
    <path
      d="M17.2 22h29.6a3 3 0 0 1 3 2.8l1.9 24.4a4 4 0 0 1-4 4.3H16.3a4 4 0 0 1-4-4.3l1.9-24.4a3 3 0 0 1 3-2.8z"
      fill="#FFC21A"
    />
    <path d="M35.2 26.5 25 39.6h6.4l-2.6 10.4L39.4 36h-6.6l2.4-9.5z" fill="#0E0E10" />
  </svg>
)

/** Logo shown on the admin login page. */
export const AdminLogo = () => (
  <div dir="ltr" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <Mark size={56} />
    <div style={{ lineHeight: 1.1 }}>
      <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>
        MoujibStore<span style={{ color: '#FFC21A' }}>.</span>
      </div>
      <div dir="rtl" style={{ fontSize: 14, opacity: 0.7, fontWeight: 600 }}>
        لوحة التحكم - مجيب ستور
      </div>
    </div>
  </div>
)

/** Small icon in the admin navigation. */
export const AdminIcon = () => <Mark size={28} />
