import { existsSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createJiti } from 'jiti'

/**
 * The Vite plugin that publishes a Presmium workspace inside another site (`vite.d.mts`). It loads its TypeScript
 * through jiti, as the `presmium` command does, so that a Vite config imports it from an installed package.
 */
export async function presmium(options) {
  const own = realpathSync(fileURLToPath(new URL('..', import.meta.url)))
  const seed = join(own, 'build', 'viewer')
  if (!process.env.PRESMIUM_VIEWER_SEED && existsSync(seed)) process.env.PRESMIUM_VIEWER_SEED = seed
  const { presmiumPlugin } = await createJiti(import.meta.url).import('./vite-plugin.ts')
  return presmiumPlugin(options, own)
}
