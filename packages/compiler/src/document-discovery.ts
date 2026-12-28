import { readdirSync, readFileSync } from 'node:fs'
import type { Dirent } from 'node:fs'
import { join, matchesGlob } from 'node:path'

/** The same directory rules apply to the compiler, migrations and Studio's live index.
 * Package staging trees can contain complete copies of documents with their original IDs. */
export class DocumentDiscovery {
  readonly #generated = new Set<string>()
  #excluded: string[] = []

  package(dir: string, manifest: string): void {
    let config
    try { config = JSON.parse(manifest)?.presmium } catch { return }
    // An explicit open of a fixture or template starts a new scan at that folder.
    if (!dir && Array.isArray(config?.excludeDocuments)) {
      this.#excluded = config.excludeDocuments.filter((pattern: unknown) => typeof pattern === 'string' && pattern)
    }
    const paths = config?.generated
    if (!Array.isArray(paths)) return
    for (const path of paths) {
      if (typeof path !== 'string' || path.split('/').some(part => !part || part === '.' || part === '..')) continue
      this.#generated.add(dir ? `${dir}/${path}` : path)
    }
  }

  includes(dir: string, translations = false): boolean {
    const name = dir.slice(dir.lastIndexOf('/') + 1)
    return !name.startsWith('.') && name !== 'node_modules' && name !== 'dist'
      && (translations || name !== 'locales') && !this.#generated.has(dir)
      && !this.#excluded.some(pattern => matchesGlob(dir, pattern))
  }
}

/** Only real files and directories can be edited and tracked in local history.
 * The caller may still select a link as the workspace root itself. */
export function scanEntries(root: string, name: string, translations = false): string[] {
  const scan = new DocumentDiscovery()
  const found: string[] = []
  function walk(dir: string) {
    const folder = join(root, dir)
    let entries: Dirent[]
    try { entries = readdirSync(folder, { withFileTypes: true }) } catch { return }
    if (entries.some(entry => entry.isFile() && entry.name === 'package.json')) {
      try { scan.package(dir, readFileSync(join(folder, 'package.json'), 'utf8')) } catch { /* Optional package metadata. */ }
    }
    for (const entry of entries) {
      const path = dir ? `${dir}/${entry.name}` : entry.name
      if (entry.isDirectory() && scan.includes(path, translations)) walk(path)
      else if (entry.name === name && entry.isFile()) found.push(path)
    }
  }
  walk('')
  return found.sort()
}
