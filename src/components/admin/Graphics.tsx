import React from 'react'

import { MarkShapes } from '@/components/Logo/MarkShapes'

const Mark = ({ size }: { size: number }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden
  >
    <MarkShapes />
  </svg>
)

/** Logo shown on the admin login page. */
export const AdminLogo = () => (
  <div dir="ltr" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
    <Mark size={56} />
    <div style={{ lineHeight: 1.1 }}>
      <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.02em' }}>
        Mobix <span style={{ fontWeight: 600, opacity: 0.75 }}>Tech</span>
        <span style={{ color: '#FFC21A' }}>.</span>
      </div>
      <div dir="rtl" style={{ fontSize: 14, opacity: 0.7, fontWeight: 600 }}>
        لوحة التحكم - موبيكس تك
      </div>
    </div>
  </div>
)

/** Small icon in the admin navigation. */
export const AdminIcon = () => <Mark size={28} />
