// The desktop sidecar. Serve the prebuilt shell while the isolated workspace process starts.
// Only an explicit request from this editor can start the full Studio assistant.
import { createHash, randomBytes } from 'node:crypto'
import { realpathSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { dirname, join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import type { Studio } from '@lincyaw/studio/desktop'
import { desktopProfile } from './profile.ts'
import { recoverOrigins } from './legacy.ts'

const runtime = dirname(process.argv[1]!)
const root = realpathSync(process.argv[2]!)
const workspaceId = createHash('sha256').update(root).digest('hex').slice(0, 32)
const presmium = join(runtime, 'node_modules/@lincyaw/presmium/bin/presmium.mjs')
const assets = join(runtime, 'editor')
const launch = randomBytes(32).toString('base64url')
const session = randomBytes(32).toString('base64url')
const lifetime = new AbortController()
const host = '127.0.0.1'
const types: Record<string, string> = {
  js: 'text/javascript', css: 'text/css', woff2: 'font/woff2', woff: 'font/woff', ttf: 'font/ttf',
  svg: 'image/svg+xml', png: 'image/png', wasm: 'application/wasm',
}

const http = createServer((req, res) => {
  void respond(req, res).catch(() => {
    if (!res.headersSent) res.writeHead(502)
    res.end()
  })
})
function listen(port: number): Promise<number> {
  return new Promise((resolve, reject) => {
    http.once('error', reject)
    http.listen(port, host, () => {
      http.off('error', reject)
      const address = http.address()
      if (!address || typeof address === 'string') return reject(new Error('No desktop listener'))
      resolve(address.port)
    })
  })
}

// Keep local storage and immutable assets on a stable origin. Never take over another listener.
const port = await listen(4319).catch((error: NodeJS.ErrnoException) => {
  if (error.code !== 'EADDRINUSE') throw error
  return listen(0)
})
const authority = `${host}:${port}`
const origin = `http://${authority}`
const cookie = `pm_editor_${port}=${session}`
const index = readFile(join(assets, 'index.html'), 'utf8').then(html => html
  .replace('__PM_WORKSPACE__', workspaceId)
  .replace('<head>', `<head><script>history.replaceState(null,'','/'+location.hash)</script>`))
const studio = import('@lincyaw/studio/desktop')
const profile = desktopProfile(workspaceId, port)
let recovery = profile.pending.size ? readFile(join(assets, 'recovery.js'), 'utf8')
  .then(script => recoverOrigins(profile.pending, origin, script, root, workspaceId, profile.handle)).catch(() => undefined) : undefined
function connect(after?: Promise<void>) {
  const service = Promise.all([studio, after]).then(([module]) => module.startEditorService(root, presmium, origin, lifetime.signal))
  const gateway = Promise.all([service, import('@lincyaw/dsh/editor')]).then(([endpoint, module]) => module.editorGateway(endpoint))
  const history = gateway.then(async proxy => {
    const res = await proxy.fetch(new Request(`${origin}/api/presmium/history/readiness`))
    if (res.status === 404 && (await service).borrowed) return 'legacy'
    if (res.status === 503) return 'failed'
    return res.ok && (await res.json() as { ready?: boolean }).ready ? 'ready' : 'unavailable'
  }).catch(() => 'unavailable')
  return { service, gateway, history }
}
let connection = connect()
let assistant: Promise<Studio> | undefined

/** Keep the editor and its drafts alive while a failed, owned workspace is restarted. */
function replaceWorkspace() {
  const previous = connection
  const drain = Promise.allSettled([
    previous.gateway.then(proxy => proxy.close()),
    previous.service.then(running => running.close()),
    assistant?.then(running => running.close()),
  ]).then(() => {})
  assistant = undefined
  connection = connect(drain)
  followWorkspace(connection, false)
}

function openAssistant(): Promise<Studio> {
  if (assistant) return assistant
  const pending = Promise.all([studio, connection.service]).then(([module]) => {
    lifetime.signal.throwIfAborted()
    return module.startStudio({ dir: root, presmium })
  })
  assistant = pending
  const clear = () => { if (assistant === pending) assistant = undefined }
  void pending.then(async running => {
    await running.ended
    await running.close()
  }).finally(clear).catch(() => {})
  return pending
}

function admitted(req: IncomingMessage): boolean {
  return req.headers.host === authority
    && (!req.headers.origin || req.headers.origin === origin)
    && (!req.headers['sec-fetch-site'] || ['same-origin', 'none'].includes(req.headers['sec-fetch-site']))
    && !!req.headers.cookie?.split(/;\s*/).includes(cookie)
}

http.on('upgrade', (req, socket, head) => {
  if (req.url !== '/api/presmium/events' || req.headers.origin !== origin || !admitted(req)) return socket.destroy()
  void connection.gateway.then(({ events }) => {
    if (!socket.destroyed) events.handler(req, socket, head, { principal: { kind: 'owner' }, signal: lifetime.signal })
  }).catch(() => socket.destroy())
})

async function respond(req: IncomingMessage, res: ServerResponse): Promise<void> {
  res.setHeader('cache-control', 'no-store')
  res.setHeader('x-content-type-options', 'nosniff')
  res.setHeader('referrer-policy', 'no-referrer')
  const path = req.url ?? ''
  if (req.headers.host !== authority || !path.startsWith('/') || path.startsWith('//')) return void res.writeHead(403).end()
  if (req.method === 'GET' && path === '/favicon.svg') return void res.writeHead(200, { 'content-type': 'image/svg+xml' }).end('<svg xmlns="http://www.w3.org/2000/svg"/>')
  // Issue the Strict cookie only when the editor itself is committed, never on a migration redirect.
  const entering = req.method === 'GET' && path === `/?token=${launch}`
  const returning = req.method === 'GET' && path.startsWith('/?resume=') && path === (await recovery)?.finish
  if (entering && recovery && req.headers.accept?.includes('text/html')) {
    const destination = (await recovery)?.start()
    if (destination) return void res.writeHead(302, { location: destination }).end()
  }
  if (returning) {
    (await recovery)?.close()
    recovery = undefined
  }
  if (!entering && !returning && !admitted(req)) return void res.writeHead(403).end()
  if (entering || returning || (req.method === 'GET' && path === '/')) {
    const html = await index
    if (entering || returning) res.setHeader('set-cookie', `${cookie}; HttpOnly; SameSite=Strict; Path=/`)
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'content-security-policy': "frame-ancestors 'none'; base-uri 'none'; object-src 'none'" }).end(html)
    return
  }
  if (req.method === 'GET' && /^\/(?:[\w-]+\/)*[\w.-]+\.\w+$/.test(path) && !path.startsWith('/api/')) {
    const extension = path.slice(path.lastIndexOf('.') + 1)
    if (!Object.hasOwn(types, extension)) return void res.writeHead(404).end()
    const bytes = await readFile(join(assets, path)).catch(() => undefined)
    if (!bytes) return void res.writeHead(404).end()
    res.writeHead(200, { 'content-type': types[extension]!, 'cache-control': 'private, max-age=31536000, immutable' }).end(bytes)
    return
  }
  if (!path.startsWith('/api/presmium/') || !['GET', 'POST'].includes(req.method!)) return void res.writeHead(404).end()
  if (req.method === 'POST' && req.headers.origin !== origin) return void res.writeHead(403).end()
  const json = (data: unknown, status = 200) => { res.writeHead(status, { 'content-type': 'application/json' }).end(JSON.stringify(data)) }
  if (path === '/api/presmium/desktop-profile') {
    if (req.method === 'GET') {
      return json({ root, migrate: profile.pending.has(origin), incomplete: profile.pending.size > 0, preferences: profile.preferences() })
    }
    if (req.headers['content-type']?.split(';')[0] !== 'application/json') return void res.writeHead(415).end()
    return json(await profile.handle(req))
  }
  if (path === '/api/presmium/history/readiness' || path === '/api/presmium/history/retry') {
    const retry = path.endsWith('/retry')
    if (req.method !== (retry ? 'POST' : 'GET')) return void res.writeHead(405).end()
    if (retry) {
      req.resume()
      const current = connection
      const [state, service] = await Promise.all([current.history, current.service.catch(() => undefined)])
      if (connection === current && (state === 'failed' || state === 'unavailable')) {
        if (service?.borrowed && state === 'failed') return json({ ready: false, shared: true }, 503)
        replaceWorkspace()
      }
    }
    const state = await connection.history
    const ready = state === 'ready' || state === 'legacy'
    return json({ ready }, ready ? 200 : 503)
  }
  if (path === '/api/presmium/assistant') {
    if (req.method !== 'POST' || req.headers['content-type']?.split(';')[0] !== 'application/json') return void res.writeHead(405).end()
    req.resume()
    return json({ url: (await openAssistant()).url })
  }
  const controller = new AbortController()
  res.once('close', () => controller.abort())
  const headers = new Headers()
  for (const [key, value] of Object.entries(req.headers)) if (typeof value === 'string') headers.set(key, value)
  const request = new Request(origin + path, {
    method: req.method, headers, signal: controller.signal,
    ...req.method === 'POST' ? { body: req as unknown as BodyInit, duplex: 'half' } : {},
  })
  const response = await (await connection.gateway).fetch(request)
  res.writeHead(response.status, Object.fromEntries(response.headers))
  if (response.body) await pipeline(response.body, res)
  else res.end()
}

function stop(code = 0) {
  if (lifetime.signal.aborted) return
  lifetime.abort()
  http.close()
  http.closeAllConnections()
  // On forced quit, exiting closes both watchdog pipes, including for a launch still in flight.
  setTimeout(() => process.exit(code), 6000).unref()
  void Promise.allSettled([
    recovery?.then(pages => pages?.close()),
    connection.gateway.then(proxy => proxy.close()),
    assistant?.then(running => running.close()),
    connection.service.then(running => running.close()),
  ]).then(() => { profile.close(); process.exit(code) })
}
process.once('SIGTERM', () => stop())
process.once('SIGINT', () => stop())
if (process.env.PRESMIUM_STUDIO_PARENT_PIPE === '1') {
  delete process.env.PRESMIUM_STUDIO_PARENT_PIPE
  process.stdin.once('end', () => stop()).once('error', () => stop())
  process.stdin.resume()
}
function followWorkspace(current: typeof connection, initial: boolean) {
  void Promise.all([index, current.gateway, current.service]).then(async ([, , running]) => {
    console.log(`editor-ready ${Math.round(performance.now())}ms`)
    await running.ended
    if (lifetime.signal.aborted || current !== connection) return
    if (running.borrowed) replaceWorkspace()
    else stop(1)
  }).catch(error => {
    if (lifetime.signal.aborted || current !== connection) return
    console.error(`Editor startup failed: ${error instanceof Error ? error.message : 'unknown error'}`)
    if (initial) stop(1)
  })
}
followWorkspace(connection, true)
console.log(`studio  ${origin}/?token=${launch}`)
