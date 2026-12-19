'use client'

import type { Media as MediaType, Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { Expand } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useSearchParams } from 'next/navigation'
import React, { useCallback, useEffect, useMemo, useState } from 'react'

import { Carousel, CarouselApi, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { DefaultDocumentIDType } from 'payload'

import type { LightboxSlide } from './GalleryLightbox'

// The full-screen viewer is only downloaded when a customer opens a photo.
const GalleryLightbox = dynamic(() => import('./GalleryLightbox'), { ssr: false })

type Props = {
  gallery: NonNullable<Product['gallery']>
}

type GalleryItem = NonNullable<Product['gallery']>[number] & { image: MediaType }

export const Gallery: React.FC<Props> = ({ gallery }) => {
  const searchParams = useSearchParams()
  const items = useMemo(
    () => gallery.filter((item): item is GalleryItem => typeof item.image === 'object'),
    [gallery],
  )
  const [current, setCurrent] = useState(0)
  const [mainApi, setMainApi] = useState<CarouselApi>()
  const [thumbApi, setThumbApi] = useState<CarouselApi>()
  const [viewerOpen, setViewerOpen] = useState(false)

  const slides: LightboxSlide[] = useMemo(
    () =>
      items
        .filter((item) => item.image.url)
        .map((item) => ({
          src: item.image.url as string,
          alt: item.image.alt || '',
          width: item.image.width ?? undefined,
          height: item.image.height ?? undefined,
        })),
    [items],
  )

  // Keep the selected photo, the thumbnails and the main carousel in step.
  useEffect(() => {
    if (!mainApi) return
    const onSelect = () => setCurrent(mainApi.selectedScrollSnap())
    onSelect()
    mainApi.on('select', onSelect).on('reInit', onSelect)
    return () => {
      mainApi.off('select', onSelect).off('reInit', onSelect)
    }
  }, [mainApi])

  useEffect(() => {
    thumbApi?.scrollTo(current)
  }, [thumbApi, current])

  const goTo = useCallback(
    (index: number, jump = false) => {
      setCurrent(index)
      mainApi?.scrollTo(index, jump)
    },
    [mainApi],
  )

  // Choosing a variant (colour, size…) shows the photo linked to it.
  useEffect(() => {
    if (!mainApi) return
    const values = Array.from(searchParams.values())
    const index = items.findIndex((item) => {
      if (!item.variantOption) return false
      const variantID: DefaultDocumentIDType =
        typeof item.variantOption === 'object' ? item.variantOption.id : item.variantOption
      return values.includes(String(variantID))
    })
    if (index !== -1) goTo(index)
  }, [searchParams, mainApi, items, goTo])

  // Embla swallows the click that ends a swipe, so this only fires on a real tap.
  const openViewer = () => {
    if (slides.length) setViewerOpen(true)
  }

  if (!items.length) return null
  const multiple = items.length > 1

  return (
    <div>
      <div className="relative mb-4 overflow-hidden rounded-3xl border bg-card">
        <Carousel
          setApi={setMainApi}
          opts={{ direction: 'rtl', loop: false, watchDrag: multiple }}
          dir="rtl"
        >
          <CarouselContent className="ms-0">
            {items.map((item, i) => (
              <CarouselItem key={`${item.image.id}-${i}`} className="ps-0">
                <button
                  type="button"
                  onClick={openViewer}
                  aria-label={`تكبير الصورة ${i + 1}`}
                  className="relative block aspect-square w-full cursor-zoom-in"
                >
                  <Media
                    resource={item.image}
                    fill
                    priority={i === 0}
                    size="(max-width: 768px) 100vw, 50vw"
                    imgClassName="object-contain p-4"
                  />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        <button
          type="button"
          onClick={openViewer}
          aria-label="عرض الصور بالحجم الكامل"
          className="absolute bottom-3 left-3 flex size-10 items-center justify-center rounded-full bg-background/90 shadow-sm ring-1 ring-border backdrop-blur transition hover:bg-background"
        >
          <Expand className="size-5" />
        </button>

        {multiple && (
          <span
            className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-ink/80 px-3 py-1 text-xs font-bold text-white tabular-nums"
            dir="ltr"
          >
            {current + 1} / {items.length}
          </span>
        )}
      </div>

      {multiple && (
        <Carousel
          setApi={setThumbApi}
          className="w-full"
          opts={{ align: 'start', loop: false, direction: 'rtl', dragFree: true }}
          dir="rtl"
        >
          <CarouselContent className="-ms-2">
            {items.map((item, i) => (
              <CarouselItem className="basis-1/5 ps-2" key={`thumb-${item.image.id}-${i}`}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`صورة ${i + 1}`}
                  aria-current={i === current}
                  className={`relative block aspect-square w-full overflow-hidden rounded-xl border bg-card transition ${
                    i === current ? 'border-2 border-ink' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <Media resource={item.image} fill size="96px" imgClassName="object-contain p-1" />
                </button>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      )}

      {viewerOpen && (
        <GalleryLightbox
          slides={slides}
          index={Math.min(current, slides.length - 1)}
          onClose={() => setViewerOpen(false)}
          onIndexChange={(i) => goTo(i, true)}
        />
      )}
    </div>
  )
}
