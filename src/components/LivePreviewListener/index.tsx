'use client'
import { RefreshRouteOnSave as PayloadLivePreview } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'
import React, { useEffect, useState } from 'react'

/**
 * Refreshes the page when a document is saved in the admin's live preview.
 * Only mounts inside the preview iframe/popup, and always posts to this site's own origin:
 * an empty or wrong origin makes `postMessage` throw and would crash every page.
 */
export const LivePreviewListener: React.FC = () => {
  const router = useRouter()
  const [origin, setOrigin] = useState<string | null>(null)

  useEffect(() => {
    const inPreview = window.parent !== window || Boolean(window.opener)
    if (inPreview) setOrigin(window.location.origin)
  }, [])

  if (!origin) return null
  return <PayloadLivePreview refresh={router.refresh} serverURL={origin} />
}
