/**
 * Runs during `pnpm build` (after migrations). Loads the demo catalogue only when the
 * SEED_DEMO_ON_BUILD=1 environment variable is set AND the store has no products yet,
 * so it is safe to leave in the build. It never fails the deployment.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { attachDemoImages, seedDemo } from './seedDemo'

if (process.env.SEED_DEMO_ON_BUILD !== '1') {
  process.exit(0)
}

try {
  const payload = await getPayload({ config })
  const result = await seedDemo({ payload })
  payload.logger.info(`[build seed] ${result.message}`)
  const attached = await attachDemoImages({ payload })
  if (attached) payload.logger.info(`[build seed] Added photos to ${attached} products.`)
} catch (err) {
  console.error('[build seed] Demo seed failed, continuing with the build:', err)
}
process.exit(0)
