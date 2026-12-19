import type { Metadata } from 'next'
import React from 'react'

import { parseListingParams, ProductListing } from '@/components/store/ProductListing'

export const metadata: Metadata = {
  title: 'المتجر - كل المنتجات',
  description: 'تصفح كل منتجات المتجر: شواحن، أغطية، سماعات، بطاريات وإكسسوارات السيارات.',
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function ShopPage({ searchParams }: Props) {
  return <ProductListing params={parseListingParams(await searchParams)} basePath="/shop" />
}
