/**
 * Local usage: `pnpm seed` (uses DATABASE_URL from .env).
 * In production, use the "load demo products" button on the admin dashboard instead.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { seedDemo } from './seedDemo'

const payload = await getPayload({ config })
const result = await seedDemo({ payload })
payload.logger.info(result.message)
process.exit(0)
