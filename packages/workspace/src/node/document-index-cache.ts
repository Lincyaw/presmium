import { createHash, randomUUID } from 'node:crypto'
import { readFile, rename, rm, stat, writeFile } from 'node:fs/promises'
import { SERVICE_VERSION } from '@lincyaw/kernel/node'
import type { IndexEntry } from './document-index.ts'

export interface FileState { stamp: string, entry?: IndexEntry, head?: unknown }

// Private to the workspace's serve state directory. Bump the format when the derived fields change.
const FORMAT = `index-2:${SERVICE_VERSION}\n`
const MAX_BYTES = 64 << 20
// The last two SHA-256 digests cover omitted keys, then the entire snapshot including that digest.
const TRAILER_BYTES = 64
const key = (path: string, stamp: string) => `${stamp}:${JSON.stringify(path)}`

export interface IndexCache {
  entries: Map<string, Buffer>
  omitted: Buffer
  misses: string[]
}

function fingerprint(keys: string[]): Buffer {
  const hash = createHash('sha256')
  // A live index can acquire files in a different order from the next discovery.
  for (const id of keys.sort()) hash.update(id).update('\n')
  return hash.digest()
}

/** Leftover entries were deleted, replaced or invalid. A known omission needs parsing, but not another save. */
export function cacheChanged(cache: IndexCache): boolean {
  return cache.entries.size > 0 || !fingerprint(cache.misses).equals(cache.omitted)
}

/** Keep the encoded lines until discovery tells us which ones are still useful. Never discover a path from the cache. */
export async function loadIndexCache(file: string): Promise<IndexCache | undefined> {
  try {
    const info = await stat(file)
    if (!info.isFile() || info.size > MAX_BYTES || info.size < FORMAT.length + TRAILER_BYTES) return
    const bytes = await readFile(file)
    const data = bytes.subarray(0, -TRAILER_BYTES)
    if (bytes.length !== info.size || data.toString('utf8', 0, FORMAT.length) !== FORMAT || !createHash('sha256').update(bytes.subarray(0, -32)).digest().equals(bytes.subarray(-32))) return
    const entries = new Map<string, Buffer>()
    for (let at = FORMAT.length; at < data.length;) {
      const tab = data.indexOf(9, at), end = data.indexOf(10, at)
      if (tab < at || end <= tab) return
      entries.set(data.toString('utf8', at, tab), data.subarray(tab + 1, end))
      at = end + 1
    }
    return { entries, omitted: bytes.subarray(-TRAILER_BYTES, -32), misses: [] }
  } catch { return undefined }
}

export function cachedFile(cache: IndexCache, path: string, stamp: string, dir: string): FileState | undefined {
  const id = key(path, stamp)
  const bytes = cache.entries.get(id)
  if (!bytes) { cache.misses.push(id); return undefined }
  try {
    const { entry, head } = JSON.parse(bytes.toString('utf8'))
    if (entry.dir !== dir || entry.id !== head.id || typeof entry.title !== 'string') return undefined
    const restored = { ...entry, pages: new Map(entry.pages), blocks: new Map(entry.blocks), pageExcerpts: new Map(entry.pageExcerpts) }
    cache.entries.delete(id)
    return { stamp, head, entry: restored }
  } catch { return undefined }
}

/** Stream the snapshot in batches, without holding a second copy of the whole index in memory. */
async function* encode(files: ReadonlyMap<string, FileState>) {
  const hash = createHash('sha256').update(FORMAT)
  let bytes = TRAILER_BYTES + FORMAT.length, batch = 0
  const omitted: string[] = []
  const chunks: Buffer[] = []
  yield Buffer.from(FORMAT)
  for (const [path, { entry, head, stamp }] of files) {
    const id = key(path, stamp)
    if (!entry || !head) { omitted.push(id); continue }
    const value = { head, entry: { ...entry, pages: [...entry.pages], blocks: [...entry.blocks], pageExcerpts: [...entry.pageExcerpts] } }
    let text: string
    try { text = `${id}\t${JSON.stringify(value)}\n` }
    catch (error) {
      // A single entry can exceed even V8's string length limit.
      if (!(error instanceof RangeError)) throw error
      omitted.push(id)
      continue
    }
    if (bytes + Buffer.byteLength(text) > MAX_BYTES) { omitted.push(id); continue }
    const line = Buffer.from(text)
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
  const skipped = fingerprint(omitted)
  yield Buffer.concat([...chunks, skipped, hash.update(skipped).digest()])
}

/** An interrupted write leaves the previous snapshot intact. */
export async function saveIndexCache(file: string, files: ReadonlyMap<string, FileState>): Promise<void> {
  const temporary = `${file}.${randomUUID()}.tmp`
  try {
    await writeFile(temporary, encode(files), { mode: 0o600, flag: 'wx' })
    await rename(temporary, file)
  } finally { await rm(temporary, { force: true }) }
}
