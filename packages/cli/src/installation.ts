import { createRequire } from 'node:module'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

/** Resolve an optional command from the owning installation, CLI or current project. */
export function resolveInstalled(name: string, bundled: string): string | undefined {
  for (const from of [pathToFileURL(join(bundled, 'package.json')).href, import.meta.url, pathToFileURL(join(process.cwd(), 'package.json')).href]) {
    try { return createRequire(from).resolve(name) } catch {}
  }
  return undefined
}
