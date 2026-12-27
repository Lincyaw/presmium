import { chmodSync, mkdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import type { IncomingMessage } from 'node:http'
import { createHash } from 'node:crypto'
import { previousWebViewPorts, recoverOrigins } from './desktop-legacy.ts'
import type { DshContext } from './dsh-types.ts'

const home = join(process.env.XDG_STATE_HOME || join(homedir(), '.local', 'state'), 'presmium', 'studio')
const MAX_INPUT = 64 << 20
const corrections = 'presmium.transcription-draft.v1:'

function revision(value: string): number {
  try {
    const draft = JSON.parse(value)
    if (typeof draft?.id === 'string' && Number.isSafeInteger(draft.revision)) return draft.revision
  } catch { /* Retain unreadable input separately. */ }
  return -1
}

/** Local app data only. Neither the workspace nor the network address owns an editor's backups. */
function desktopProfile(workspaceId: string, editorPort: number) {
  const dir = join(home, 'desktop')
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const file = join(dir, `${workspaceId}.sqlite`)
  const db = new DatabaseSync(file)
  chmodSync(file, 0o600)
  db.exec(`PRAGMA busy_timeout=2000; PRAGMA synchronous=FULL;
    CREATE TABLE IF NOT EXISTS drafts (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS preferences (key TEXT PRIMARY KEY, value TEXT);
    CREATE TABLE IF NOT EXISTS imported (origin TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS legacy (origin TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS correction_copies (key TEXT, value TEXT, PRIMARY KEY (key,value));`)
  const get = db.prepare('SELECT value FROM drafts WHERE key=?')
  const range = db.prepare('SELECT key,value FROM drafts WHERE key>=? AND key<=? LIMIT ?')
  const add = db.prepare('INSERT OR IGNORE INTO drafts VALUES (?,?)')
  const put = db.prepare('INSERT OR REPLACE INTO drafts VALUES (?,?)')
  const remove = db.prepare('DELETE FROM drafts WHERE key=?')
  const preference = db.prepare('INSERT OR REPLACE INTO preferences VALUES (?,?)')
  const initialPreference = db.prepare('INSERT OR IGNORE INTO preferences VALUES (?,?)')
  // INSERT OR REPLACE assigns a fresh rowid. Preference deletions are tombstones, not DELETEs.
  const previous = db.prepare('SELECT rowid AS version, value FROM preferences WHERE key=?')
  const keepCopy = db.prepare('INSERT OR IGNORE INTO correction_copies VALUES (?,?)')
  const keys = new Set(['presmium.desktop.locale', 'presmium.desktop.appearance', `presmium.desktop.document.v1:${workspaceId}`,
    `presmium.desktop.layout.v1:${workspaceId}`, `presmium.recent-documents:${workspaceId}`, `presmium.favorite-documents:${workspaceId}`,
    `presmium.sidebar-expanded:${workspaceId}`, `presmium.sidebar-by-folder:${workspaceId}`])
  const setting = (name: unknown) => typeof name === 'string' && (keys.has(name)
    || name.startsWith('presmium.transcription.v1:') || name.startsWith(corrections))
  const imported = db.prepare('SELECT 1 FROM imported WHERE origin=?')
  const pending = new Set<string>()
  // Retry occupied origins and discover labels that were unavailable on a previous launch.
  const legacy = new Set(previousWebViewPorts())
  legacy.add(editorPort)
  if (!db.prepare('SELECT 1 FROM legacy LIMIT 1').get()) {
    legacy.add(4319); legacy.add(4320)
    try {
      const { port } = JSON.parse(readFileSync(join(home, 'ports', `${workspaceId}.json`), 'utf8'))
      if (Number.isInteger(port) && port > 1023 && port <= 65535) legacy.add(port)
    } catch { /* Studio used its default address when it had no preference. */ }
  }
  const known = new Set(db.prepare('SELECT origin FROM legacy').all().map(row => row.origin))
  for (const port of legacy) {
    const origin = `http://127.0.0.1:${port}`
    if (!known.has(origin)) {
      db.prepare('INSERT OR IGNORE INTO legacy VALUES (?)').run(origin)
      known.add(origin)
    }
  }
  for (const origin of known) {
    if (typeof origin === 'string' && /^http:\/\/127\.0\.0\.1:\d{4,5}$/.test(origin) && !imported.get(origin)) pending.add(origin)
  }

  function transaction<T>(run: () => T): T {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = run()
      db.exec('COMMIT')
      return result
    } catch (error) { db.exec('ROLLBACK'); throw error }
  }

  async function handle(request: IncomingMessage | AsyncIterable<Uint8Array>, importing?: string) {
    const buffers: Uint8Array[] = []
    let size = 0
    for await (const chunk of request) {
      size += chunk.length
      if (size > MAX_INPUT) throw new Error('profile-request-too-large')
      buffers.push(chunk)
    }
    const { action, key, value, raw, expected, version, markers, prefixes, maxEntries, origin, entries, preferences } = JSON.parse(Buffer.concat(buffers).toString())
    if (importing && (origin !== importing || action !== 'import' && action !== 'imported')) throw new Error('invalid-import')
    if (action === 'preference' && setting(key) && (value === null || typeof value === 'string' && value.length <= 8 << 20)) {
      if (!keys.has(key)) return transaction(() => {
        const current = previous.get(key)
        const actual = current?.version ?? 0
        if ((current?.value ?? null) === value) return { version: actual }
        if (version !== actual) {
          // A delayed write (especially a discard) cannot retire input saved by a newer window.
          if (value !== null) keepCopy.run(key, value)
          return { conflict: true, version: actual, value: current?.value ?? null }
        }
        return { version: preference.run(key, value).lastInsertRowid }
      })
      preference.run(key, value)
      return {}
    }
    if (action === 'import' && pending.has(origin) && Array.isArray(entries) && Array.isArray(preferences)) {
      transaction(() => {
        for (const [name, data] of entries) {
          if (typeof name !== 'string' || typeof data !== 'string') throw new Error('invalid-draft')
          add.run(name, data)
        }
        for (const [name, data] of preferences) if (typeof name === 'string' && (setting(name) || name.startsWith('presmium.document.v2:') || name.startsWith('presmium.document-settled.v1:')) && typeof data === 'string') {
          if (name.startsWith(corrections)) {
            const old = previous.get(name)?.value
            if (typeof old === 'string' && old !== data) {
              // Two historical WebViews can hold different edits of the same correction.
              const newer = revision(data) > revision(old)
              keepCopy.run(name, newer ? old : data)
              if (newer) preference.run(name, data)
              continue
            }
          }
          initialPreference.run(name, data)
        }
      })
      return {}
    }
    if (action === 'imported' && pending.has(origin)) {
      db.prepare('INSERT OR IGNORE INTO imported VALUES (?)').run(origin)
      pending.delete(origin)
      return { imported: origin }
    }
    if (action === 'read' && Array.isArray(prefixes) && prefixes.length <= 16 && prefixes.every(prefix => typeof prefix === 'string' && prefix.startsWith('presmium.'))) {
      const limit = maxEntries ?? 0
      if (!Number.isSafeInteger(limit) || limit < 0) throw new Error('invalid-limit')
      const rows = new Map()
      for (const prefix of prefixes) {
        for (const row of range.iterate(prefix, `${prefix}\uffff`, limit ? limit + 1 : -1)) {
          rows.set(row.key, row.value)
          if (limit && rows.size > limit) throw new Error('document-draft-read-limit')
        }
      }
      return [...rows]
    }
    if (action === 'commit' && Array.isArray(markers) && (key === undefined || typeof key === 'string')) {
      return transaction(() => {
        const foreign = key !== undefined && get.get(key)?.value !== expected
        if (foreign && raw !== undefined) return { committed: false, foreign }
        if (key !== undefined && !foreign) {
          if (raw === undefined) remove.run(key)
          else if (typeof raw === 'string') put.run(key, raw)
          else throw new Error('invalid-draft')
        }
        for (const [name, data] of markers) {
          if (typeof name !== 'string' || typeof data !== 'string') throw new Error('invalid-marker')
          put.run(name, data)
        }
        return { committed: true, foreign }
      })
    }
    throw new Error('invalid-profile-operation')
  }
  return {
    pending, handle,
    preferences: () => db.prepare('SELECT rowid AS version,key,value FROM preferences').all(),
    close: () => db.close(),
  }
}

/** Only the desktop launcher enables this owner route. The open workspace, never request data, selects the database. */
export function registerDesktopProfile(ctx: DshContext, script: string) {
  let profile: ReturnType<typeof desktopProfile> | undefined
  let recovery: ReturnType<typeof recoverOrigins> | undefined
  ctx.effect(() => () => { profile?.close(); void recovery?.then(pages => pages.close()) })
  ctx.connection.fetch.register({
    path: '/api/presmium/desktop-profile', methods: ['GET', 'POST'], requestBody: 'buffered',
    async fetch(request) {
      const host = request.headers.get('host') ?? new URL(request.url).host
      const origin = 'http://' + host
      const from = request.headers.get('origin'), site = request.headers.get('sec-fetch-site')
      if (!/^127\.0\.0\.1:\d+$/.test(host) || (from || request.method === 'POST') && from !== origin
        || site && site !== 'same-origin' && site !== 'none') return new Response(null, { status: 403 })
      const { root } = await ctx.presmium.server.ready
      const workspaceId = createHash('sha256').update(root).digest('hex').slice(0, 32)
      profile ??= desktopProfile(workspaceId, Number(new URL(origin).port))
      const json = (value: unknown) => Response.json(value, { headers: { 'cache-control': 'no-store' } })
      if (request.method === 'GET') {
        let recover: string | undefined
        if (!recovery && profile.pending.size) {
          recovery = recoverOrigins(profile.pending, origin, readFileSync(script, 'utf8'), root, workspaceId, profile.handle)
          recover = (await recovery).start()
        } else if (recovery) (await recovery).close()
        return json({ root, workspaceId, recover, migrate: profile.pending.has(origin), incomplete: profile.pending.size > 0, preferences: profile.preferences() })
      }
      if (!request.body || request.headers.get('content-type')?.split(';')[0] !== 'application/json') return new Response(null, { status: 415 })
      return json(await profile.handle(request.body))
    },
  })
}
