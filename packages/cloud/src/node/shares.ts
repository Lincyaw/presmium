import { randomBytes, randomUUID } from 'node:crypto'
import { Readable } from 'node:stream'
import type { ReadableStream as NodeReadableStream } from 'node:stream/web'
import type { Hono } from 'hono'
import { contentType } from 'mime-types'
import { Parser } from 'tar'
import type { ReadEntry } from 'tar'
import { CloudError, requireId, requireText } from '../domain/errors.ts'
import type { CloudUser } from './auth.ts'
import type { Database } from './database.ts'
import type { ObjectStorage } from './storage.ts'
import type { Hub } from './hub.ts'

/**
 * A share is a snapshot of one document: its committed source (what a fork copies) and its web form built for the
 * content origin (what a visitor reads at `/p/<slug>/`). Member sites use a temporary base URL bound to a console session.
 */
const SITE_FILE_LIMIT = 64 << 20
const SITE_TOTAL_LIMIT = 512 << 20
const SOURCE_LIMIT = 256 << 20

interface ShareRow { audience: 'members' | 'link', allow_copy: boolean, role?: string, id: string, slug: string, user_id: string, document: string, title: string, state: 'pending' | 'ready' | 'failed', error_code: string | null, created_at: Date, owner_name?: string }
const view = (row: ShareRow, contentUrl: string) => ({ audience: row.audience, allowCopy: row.allow_copy, id: row.id, slug: row.slug, document: row.document, title: row.title, state: row.state, errorCode: row.error_code, createdAt: row.created_at.toISOString(), siteUrl: new URL(`/p/${row.slug}/`, contentUrl).href })
const slugOf = () => randomBytes(16).toString('base64url')
const validSlug = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9_-]{22}$/.test(value)

async function body(response: Response, limit: number): Promise<Buffer> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of Readable.fromWeb(response.body as NodeReadableStream)) {
    size += chunk.length
    if (size > limit) throw new CloudError(413, 'share-too-large')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

/** The plain files of a gzipped tar, by their relative paths. */
async function files(response: Response): Promise<Map<string, Buffer>> {
  const found = new Map<string, Buffer>(), pending: Promise<void>[] = []
  let total = 0, failure: CloudError | undefined
  const parser = new Parser({
    onReadEntry(entry: ReadEntry) {
      const path = entry.path.replace(/^\.\//, '')
      if (entry.type !== 'File' || !path || path.split('/').some(part => !part || part === '.' || part === '..') || entry.size > SITE_FILE_LIMIT || (total += entry.size) > SITE_TOTAL_LIMIT) {
        if (entry.type === 'File' && total > SITE_TOTAL_LIMIT) failure = new CloudError(413, 'share-too-large')
        entry.resume()
        return
      }
      pending.push(entry.concat().then(bytes => { found.set(path, Buffer.from(bytes)) }))
    },
  })
  await new Promise<void>((done, fail) => {
    parser.on('end', () => done())
    parser.on('error', fail)
    Readable.fromWeb(response.body as NodeReadableStream).on('error', fail).pipe(parser)
  })
  await Promise.all(pending)
  if (failure) throw failure
  return found
}

export class Shares {
  readonly db: Database
  readonly storage: ObjectStorage
  readonly hub: Hub
  readonly contentUrl: string
  constructor(db: Database, storage: ObjectStorage, hub: Hub, contentUrl: string) { this.db = db; this.storage = storage; this.hub = hub; this.contentUrl = contentUrl }

  async list(user: CloudUser) {
    return (await this.db.query<ShareRow>('SELECT * FROM shares WHERE user_id = $1 AND revoked_at IS NULL ORDER BY created_at DESC', [user.id])).rows.map(row => view(row, this.contentUrl))
  }

  /** Records the share at once; the snapshot is made in the owner's Studio in the background. */
  async create(user: CloudUser, document: unknown, title: unknown, audience: unknown = 'link', allowCopy: unknown = true) {
    if ((audience !== 'members' && audience !== 'link') || typeof allowCopy !== 'boolean') throw new CloudError(400, 'share-invalid')
    const dir = requireText(document, 'document-invalid', 200)
    // The document's folder relative to the workspace; nested documents live in subfolders (`docs/<name>`).
    if (dir.split('/').some(part => !part || part.startsWith('.') || /[\\\0]/.test(part))) throw new CloudError(400, 'document-invalid')
    const name = this.hub.name(user)
    const row = (await this.db.query<ShareRow>(`INSERT INTO shares (id, slug, user_id, document, title, state, audience, allow_copy) VALUES ($1, $2, $3, $4, $5, 'pending', $6, $7) RETURNING *`,
      [randomUUID(), slugOf(), user.id, dir, requireText(title ?? dir, 'document-invalid', 200), audience, allowCopy])).rows[0]!
    void this.#snapshot(row, name).catch(async error => {
      const code = error instanceof CloudError ? error.code : 'share-failed'
      process.stderr.write(`share ${row.id}: ${error instanceof Error ? error.message : String(error)}\n`)
      await this.db.query(`UPDATE shares SET state = 'failed', error_code = $2, updated_at = now() WHERE id = $1`, [row.id, code]).catch(() => {})
    })
    return view(row, this.contentUrl)
  }

  async #snapshot(row: ShareRow, name: string): Promise<void> {
    await this.hub.running(name)
    const made = await (await this.hub.control(name, `/snapshots?${new URLSearchParams({ document: row.document, base: `/p/${row.slug}/` })}`, { method: 'POST', timeoutMs: 20 * 60_000 })).json() as { id: string }
    if (!/^[a-f0-9]{32}$/.test(made.id)) throw new CloudError(502, 'studio-control-failed')
    const prefix = `shares/${row.id}/`
    const source = await body(await this.hub.control(name, `/snapshots/${made.id}/source`, { timeoutMs: 5 * 60_000 }), SOURCE_LIMIT)
    await this.storage.put(`${prefix}source.tar.gz`, source, 'application/gzip')
    const site = await files(await this.hub.control(name, `/snapshots/${made.id}/site`, { timeoutMs: 5 * 60_000 }))
    if (!site.has('index.html')) throw new CloudError(502, 'share-site-missing')
    const entries = [...site]
    for (let at = 0; at < entries.length; at += 8) {
      await Promise.all(entries.slice(at, at + 8).map(([path, bytes]) => this.storage.put(`${prefix}site/${path}`, bytes, contentType(path.split('/').at(-1)!) || 'application/octet-stream')))
    }
    await this.db.query(`UPDATE shares SET state = 'ready', error_code = NULL, updated_at = now() WHERE id = $1`, [row.id])
  }

  async revoke(user: CloudUser, id: string): Promise<void> {
    const row = (await this.db.query<ShareRow>('UPDATE shares SET revoked_at = now() WHERE id = $1 AND user_id = $2 AND revoked_at IS NULL RETURNING *', [requireId(id), user.id])).rows[0]
    if (row) await this.storage.removePrefix(`shares/${row.id}/`).catch(error => process.stderr.write(`share ${row.id} cleanup: ${error instanceof Error ? error.message : String(error)}\n`))
  }

  async #shared(slug: string, user?: CloudUser): Promise<ShareRow> {
    if (!validSlug(slug)) throw new CloudError(404, 'share-not-found')
    const row = (await this.db.query<ShareRow>(`SELECT h.*, COALESCE(u.display_name,u.name) AS owner_name, m.role
      FROM shares h JOIN users u ON u.id=h.user_id
      LEFT JOIN workspace_members m ON m.owner_id=h.user_id AND m.member_id=$2
      WHERE h.slug=$1 AND h.revoked_at IS NULL`, [slug, user?.id ?? null])).rows[0]
    if (!row) throw new CloudError(404, 'share-not-found')
    if (row.audience === 'members' && row.user_id !== user?.id && !row.role) {
      throw new CloudError(user ? 403 : 401, 'membership-required')
    }
    return row
  }

  #canCopy(row: ShareRow, user?: CloudUser) {
    return row.allow_copy && (row.audience === 'link' || row.user_id === user?.id || row.role === 'editor')
  }

  async describe(slug: string, user?: CloudUser, session?: string) {
    const row = await this.#shared(slug, user)
    let base = slug
    if (row.audience === 'members' && row.state === 'ready') {
      if (!session || !user) throw new CloudError(403, 'browser-only')
      base = slugOf()
      await this.db.query('DELETE FROM share_views WHERE expires_at <= now()')
      const inserted = await this.db.query(`INSERT INTO share_views(view_key, share_id, viewer_id, session_hash, expires_at)
        SELECT $1,$2,user_id,id_hash,LEAST(expires_at, now()+interval '1 hour')
        FROM sessions WHERE user_id=$3 AND id_hash=$4 AND expires_at>now()`, [base, row.id, user.id, session])
      if (!inserted.rowCount) throw new CloudError(401, 'auth-required')
    }
    return { slug: row.slug, title: row.title, owner: row.owner_name ?? '', state: row.state, allowCopy: this.#canCopy(row, user),
      createdAt: row.created_at.toISOString(), siteUrl: new URL(`/p/${base}/`, this.contentUrl).href }
  }

  async #site(base: string) {
    if (!validSlug(base)) return undefined
    return (await this.db.query<ShareRow>(`SELECT h.* FROM shares h WHERE h.slug=$1 AND h.audience='link' AND h.revoked_at IS NULL
      UNION ALL SELECT h.* FROM share_views v JOIN shares h ON h.id=v.share_id
      WHERE v.view_key=$1 AND v.expires_at>now() AND h.audience='members' AND h.revoked_at IS NULL
      AND (v.viewer_id=h.user_id OR EXISTS (SELECT 1 FROM workspace_members m
        WHERE m.owner_id=h.user_id AND m.member_id=v.viewer_id))`, [base])).rows[0]
  }

  /** Copies the shared source into the signed-in user's own Studio as a new document, committed there. */
  async fork(slug: string, user: CloudUser): Promise<{ document: string, id: string }> {
    const row = await this.#shared(slug, user)
    if (!this.#canCopy(row, user)) throw new CloudError(403, 'view-only')
    if (row.state !== 'ready') throw new CloudError(409, 'share-not-ready')
    const source = await this.storage.get(`shares/${row.id}/source.tar.gz`)
    if (!source) throw new CloudError(404, 'share-not-found')
    const name = this.hub.name(user)
    await this.hub.running(name, user)
    const answer = await (await this.hub.control(name, `/imports?${new URLSearchParams({ title: row.title })}`, { method: 'POST', body: source.body as unknown as BodyInit, headers: { 'content-type': 'application/gzip' }, timeoutMs: 5 * 60_000 })).json() as { document: string, id: string }
    if (typeof answer.document !== 'string' || typeof answer.id !== 'string') throw new CloudError(502, 'studio-control-failed')
    return answer
  }

  /**
   * The shared site on the content origin: plain files, no cookies, no scripts from the console. When the content
   * shares the console's origin, every response is a sandbox without allow-same-origin: the author's pages run as an
   * opaque origin that can read no cookie or storage of this origin and whose requests to the console and Studio are
   * cross-origin and credential-less. Their own files are then cross-origin too, so they are served with CORS.
   */
  routes(app: Hono, contentHost: string, sandboxed: boolean): void {
    if (sandboxed) {
      app.use('/p/*', async (c, next) => {
        await next()
        c.res.headers.set('Content-Security-Policy', 'sandbox allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads')
        c.res.headers.set('Access-Control-Allow-Origin', '*')
      })
    }
    app.get('/p/:slug/*', async c => {
      if (c.req.header('host')?.toLowerCase() !== contentHost) return c.text('Not found', 404)
      const slug = c.req.param('slug')
      const row = await this.#site(slug)
      if (!row || row.state !== 'ready') return c.text('Not found', 404)
      let path = decodeURIComponent(new URL(c.req.url).pathname.slice(`/p/${slug}/`.length))
      if (!path || path.endsWith('/')) path += 'index.html'
      if (path.split('/').some(part => !part || part === '.' || part === '..')) return c.text('Not found', 404)
      const object = await this.storage.get(`shares/${row.id}/site/${path}`) ?? (path.includes('.') ? undefined : await this.storage.get(`shares/${row.id}/site/${path}/index.html`))
      if (!object) return c.text('Not found', 404)
      const restricted = row.audience === 'members'
      // The snapshot contains absolute paths, including the base embedded in viewer scripts.
      const data = restricted && /^(text\/|application\/(javascript|json|xml)|image\/svg)/i.test(object.contentType)
        ? (await new Response(object.body).text()).replaceAll(row.slug, slug)
        : object.body
      return new Response(data, { headers: { 'Content-Type': object.contentType, 'Cache-Control': restricted ? 'private, no-store' : 'public, max-age=60', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer' } })
    })
  }
}
