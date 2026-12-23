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
  .replace('<head>', `<head><script>if (location.search) history.replaceState(null,'','/'+location.hash)</script>`))
const studio = import('@lincyaw/studio/desktop')
function connect() {
  const service = studio.then(module => module.startEditorService(root, presmium, origin, lifetime.signal))
  const gateway = Promise.all([service, import('@lincyaw/dsh/editor')]).then(([endpoint, module]) => module.editorGateway(endpoint))
  return { service, gateway }
}
let connection = connect()
let assistant: Promise<Studio> | undefined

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
  // Commit the shell itself on the launch navigation. Its subrequests are now same-origin;
  // a redirect here would lose the Strict cookie on cross-site launches from the WebView.
  const entering = req.method === 'GET' && path === `/?token=${launch}`
  if (!entering && !admitted(req)) return void res.writeHead(403).end()
  if (entering || (req.method === 'GET' && path === '/')) {
    const html = await index
    if (entering) res.setHeader('set-cookie', `${cookie}; HttpOnly; SameSite=Strict; Path=/`)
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
  if (path === '/api/presmium/assistant') {
    if (req.method !== 'POST' || req.headers['content-type']?.split(';')[0] !== 'application/json') return void res.writeHead(405).end()
    req.resume()
    const { url } = await openAssistant()
    res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ url }))
    return
  }
  if (path === '/api/presmium/telemetry') {
    res.writeHead(200, { 'content-type': 'application/json' }).end('{"enabled":false}')
    return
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
    connection.gateway.then(({ events }) => events.close()),
    assistant?.then(running => running.close()),
    connection.service.then(running => running.close()),
  ]).then(() => process.exit(code))
}
process.once('SIGTERM', () => stop())
process.once('SIGINT', () => stop())
if (process.env.PRESMIUM_STUDIO_PARENT_PIPE === '1') {
  delete process.env.PRESMIUM_STUDIO_PARENT_PIPE
  process.stdin.once('end', () => stop()).once('error', () => stop())
  process.stdin.resume()
}
async function followWorkspace() {
  for (;;) {
    const [, gateway, running] = await Promise.all([index, connection.gateway, connection.service])
    console.log(`editor-ready ${Math.round(performance.now())}ms`)
    await running.ended
    if (lifetime.signal.aborted || !running.borrowed) return
    // A closing window may have owned the shared service. Re-elect under the same
    // lease, reconnect event streams and never replay an in-flight write.
    gateway.events.close()
    await running.close()
    if (lifetime.signal.aborted) return
    connection = connect()
  }
}
void followWorkspace().then(() => stop(1), error => {
  if (lifetime.signal.aborted) return
  console.error(`Editor startup failed: ${error instanceof Error ? error.message : 'unknown error'}`)
  stop(1)
})
console.log(`studio  ${origin}/?token=${launch}`)
