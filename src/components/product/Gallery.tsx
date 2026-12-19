'use client'

import type { Media as MediaType, Product } from '@/payload-types'

import { Media } from '@/components/Media'
import { useSearchParams } from 'next/navigation'
import React, { useEffect } from 'react'

import { Carousel, CarouselApi, CarouselContent, CarouselItem } from '@/components/ui/carousel'
import { DefaultDocumentIDType } from 'payload'

type Props = {
  gallery: NonNullable<Product['gallery']>
}

export const Gallery: React.FC<Props> = ({ gallery }) => {
  const searchParams = useSearchParams()
  const [current, setCurrent] = React.useState(0)
  const [api, setApi] = React.useState<CarouselApi>()

  useEffect(() => {
    if (!api) {
      return
    }
  }, [api])

  useEffect(() => {
    const values = Array.from(searchParams.values())

    if (values && api) {
      const index = gallery.findIndex((item) => {
        if (!item.variantOption) return false

        let variantID: DefaultDocumentIDType

        if (typeof item.variantOption === 'object') {
          variantID = item.variantOption.id
        } else variantID = item.variantOption

        return Boolean(values.find((value) => value === String(variantID)))
      })
      if (index !== -1) {
        setCurrent(index)
        api.scrollTo(index, true)
      }
    }
  }, [searchParams, api, gallery])

  return (
    <div>
      <div className="relative mb-4 aspect-square w-full overflow-hidden rounded-3xl border bg-card">
        <Media
          resource={gallery[current].image}
          fill
          priority
          imgClassName="object-contain p-4"
        />
      </div>

      {gallery.length > 1 && (
      <Carousel setApi={setApi} className="w-full" opts={{ align: 'start', loop: false, direction: 'rtl' }} dir="rtl">
        <CarouselContent>
          {gallery.map((item, i) => {
            if (typeof item.image !== 'object') return null

            return (
              <CarouselItem
                className="basis-1/5"
                key={`${item.image.id}-${i}`}
                onClick={() => setCurrent(i)}
              >
                <button
                  type="button"
                  aria-label={`صورة ${i + 1}`}
                  className={`relative block aspect-square w-full overflow-hidden rounded-xl border bg-card ${i === current ? 'border-ink ring-2 ring-ink' : ''}`}
                >
                  <Media resource={item.image} fill imgClassName="object-contain p-1" />
                </button>
              </CarouselItem>
            )
          })}
        </CarouselContent>
      </Carousel>
      )}
    </div>
  )
}
