import { createHash, randomUUID } from 'node:crypto'
import { readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { SERVICE_VERSION } from '@lincyaw/kernel/node'
import type { IndexEntry } from './document-index.ts'

export interface FileState { stamp: string, entry?: IndexEntry, head?: unknown }

// Private to the workspace's serve state directory. Bump the format when the derived fields change.
const FORMAT = `index-1:${SERVICE_VERSION}\n`
const MAX_BYTES = 64 << 20
const key = (path: string, stamp: string) => `${stamp}:${JSON.stringify(path)}`

/** Keep the encoded lines until discovery tells us which ones are still useful. Never discover a path from the cache. */
export async function loadIndexCache(file: string): Promise<Map<string, Buffer>> {
  try {
    const info = await stat(file)
    if (!info.isFile() || info.size > MAX_BYTES || info.size < FORMAT.length + 32) return new Map()
    const bytes = await readFile(file)
    const data = bytes.subarray(0, -32)
    if (data.toString('utf8', 0, FORMAT.length) !== FORMAT || !createHash('sha256').update(data).digest().equals(bytes.subarray(-32))) return new Map()
    const entries = new Map<string, Buffer>()
    for (let at = FORMAT.length; at < data.length;) {
      const tab = data.indexOf(9, at), end = data.indexOf(10, at)
      if (tab < at || end <= tab) return new Map()
      entries.set(data.toString('utf8', at, tab), data.subarray(tab + 1, end))
      at = end + 1
    }
    return entries
  } catch { return new Map() }
}

export function cachedFile(cache: Map<string, Buffer>, path: string, stamp: string, dir: string): FileState | undefined {
  const id = key(path, stamp)
  const bytes = cache.get(id)
  if (!bytes) return undefined
  try {
    const { entry, head } = JSON.parse(bytes.toString('utf8'))
    if (entry.dir !== dir || entry.id !== head.id || typeof entry.title !== 'string') return undefined
    const restored = { ...entry, pages: new Map(entry.pages), blocks: new Map(entry.blocks), pageExcerpts: new Map(entry.pageExcerpts) }
    cache.delete(id)
    return { stamp, head, entry: restored }
  } catch { return undefined }
}

/** Stream the snapshot in batches, without holding a second copy of the whole index in memory. */
async function* encode(files: ReadonlyMap<string, FileState>) {
  const hash = createHash('sha256').update(FORMAT)
  let bytes = 32 + FORMAT.length, batch = 0
  const chunks: Buffer[] = []
  yield Buffer.from(FORMAT)
  for (const [path, { entry, head, stamp }] of files) {
    if (!entry || !head) continue
    const value = { head, entry: { ...entry, pages: [...entry.pages], blocks: [...entry.blocks], pageExcerpts: [...entry.pageExcerpts] } }
    const line = Buffer.from(`${key(path, stamp)}\t${JSON.stringify(value)}\n`)
    if (bytes + line.length > MAX_BYTES) continue
    bytes += line.length
    chunks.push(line)
    hash.update(line)
    batch += line.length
    if (batch >= 512 << 10) {
      yield Buffer.concat(chunks)
      chunks.length = 0
      batch = 0
    }
  }
  yield Buffer.concat([...chunks, hash.digest()])
}

/** An interrupted write leaves the previous snapshot intact. */
export async function saveIndexCache(file: string, files: ReadonlyMap<string, FileState>): Promise<void> {
  const temporary = `${file}.${randomUUID()}.tmp`
  try {
    await writeFile(temporary, encode(files), { mode: 0o600, flag: 'wx' })
    await rename(temporary, file)
  } finally { await rm(temporary, { force: true }) }
}
