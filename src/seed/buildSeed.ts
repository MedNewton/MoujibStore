/**
 * Runs during `pnpm build` (after migrations). Loads the demo catalogue only when the
 * SEED_DEMO_ON_BUILD=1 environment variable is set AND the store has no products yet,
 * so it is safe to leave in the build. It also re-uploads demo photos that are missing
 * from the Blob store. It never fails the deployment.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { attachDemoImages, repairMissingDemoBlobs, seedDemo } from './seedDemo'

const seedRequested = process.env.SEED_DEMO_ON_BUILD === '1'
if (!seedRequested && !process.env.BLOB_READ_WRITE_TOKEN) {
  process.exit(0)
}

try {
  const payload = await getPayload({ config })
  if (seedRequested) await seedAndAttach(payload)
  const restored = await repairMissingDemoBlobs({ payload })
  if (restored) payload.logger.info(`[build seed] Restored ${restored} missing demo photos.`)
} catch (err) {
  console.error('[build seed] Demo seed failed, continuing with the build:', err)
}
process.exit(0)

async function seedAndAttach(payload: Awaited<ReturnType<typeof getPayload>>) {
  const result = await seedDemo({ payload })
  payload.logger.info(`[build seed] ${result.message}`)
  const attached = await attachDemoImages({ payload })
  if (attached) payload.logger.info(`[build seed] Added photos to ${attached} products.`)
}
