import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'

import { parseListingParams, ProductListing } from '@/components/store/ProductListing'
import { getCategories } from '@/lib/store'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const category = (await getCategories()).find((c) => c.slug === decodeURIComponent(slug))
  return category ? { title: category.title, description: category.description || undefined } : {}
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const decoded = decodeURIComponent(slug)
  const category = (await getCategories()).find((c) => c.slug === decoded)
  if (!category) notFound()

  return (
    <ProductListing
      params={parseListingParams(await searchParams)}
      basePath={`/category/${slug}`}
      fixedCategory={decoded}
    />
  )
}
