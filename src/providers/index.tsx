'use client'

import { EcommerceProvider } from '@payloadcms/plugin-ecommerce/client/react'
import React from 'react'

import { currenciesConfig } from '@/lib/currency'
import { SonnerProvider } from '@/providers/Sonner'

export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <>
      <SonnerProvider />
      <EcommerceProvider
        enableVariants
        currenciesConfig={currenciesConfig}
        api={{
          cartsFetchQuery: {
            depth: 2,
            populate: {
              products: {
                slug: true,
                title: true,
                gallery: true,
                inventory: true,
                priceInMAD: true,
                enableVariants: true,
                meta: true,
              },
              variants: {
                title: true,
                inventory: true,
                priceInMAD: true,
                options: true,
              },
            },
          },
        }}
      >
        {children}
      </EcommerceProvider>
    </>
  )
}
