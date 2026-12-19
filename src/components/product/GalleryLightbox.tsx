'use client'

import React from 'react'
import Lightbox from 'yet-another-react-lightbox'
import Counter from 'yet-another-react-lightbox/plugins/counter'
import Thumbnails from 'yet-another-react-lightbox/plugins/thumbnails'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'
import 'yet-another-react-lightbox/styles.css'
import 'yet-another-react-lightbox/plugins/counter.css'
import 'yet-another-react-lightbox/plugins/thumbnails.css'

export type LightboxSlide = { src: string; alt?: string; width?: number; height?: number }

type Props = {
  slides: LightboxSlide[]
  index: number
  onClose: () => void
  onIndexChange: (index: number) => void
}

/** Full-screen photo viewer: swipe/arrows between photos, pinch, double-tap or wheel to zoom. */
export default function GalleryLightbox({ slides, index, onClose, onIndexChange }: Props) {
  const multiple = slides.length > 1
  return (
    <Lightbox
      open
      close={onClose}
      index={index}
      slides={slides}
      on={{ view: ({ index: i }) => onIndexChange(i) }}
      plugins={multiple ? [Zoom, Counter, Thumbnails] : [Zoom]}
      carousel={{ finite: true, padding: 0 }}
      controller={{ closeOnBackdropClick: true, closeOnPullDown: true }}
      zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true, doubleClickMaxStops: 2 }}
      thumbnails={{
        width: 64,
        height: 64,
        border: 1,
        borderRadius: 10,
        padding: 2,
        gap: 8,
        imageFit: 'contain',
      }}
      counter={{ container: { style: { top: 'unset', bottom: 0 } } }}
      render={{
        buttonPrev: multiple ? undefined : () => null,
        buttonNext: multiple ? undefined : () => null,
      }}
      labels={{
        Previous: 'السابق',
        Next: 'التالي',
        Close: 'إغلاق',
        'Zoom in': 'تكبير',
        'Zoom out': 'تصغير',
        Lightbox: 'عارض الصور',
        Carousel: 'الصور',
        Slide: 'صورة',
        'Photo gallery': 'معرض الصور',
        Thumbnails: 'الصور المصغرة',
      }}
      // The viewer is laid out left-to-right (it does not support RTL), so counters and
      // thumbnails read correctly inside the Arabic page.
      styles={{
        root: { direction: 'ltr', '--yarl__color_backdrop': 'rgb(14, 14, 16)' },
        container: { backgroundColor: 'rgb(14, 14, 16)' },
      }}
    />
  )
}
