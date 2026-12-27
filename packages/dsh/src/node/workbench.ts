import { startupAssets, startupIndex } from './startup.ts'
import { editorAssets } from './routes.ts'
import type { DshContext } from './dsh-types.ts'
import { telemetryRoute } from './telemetry-operations.ts'
import type { PresmiumTelemetry } from './telemetry-operations.ts'
export { readOperations } from './telemetry-operations.ts'

export const name = 'presmium-workbench'
export const inject = ['presmium', 'connection', 'webServer', 'presmiumTelemetry']

const ICON = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#2F5BD3"/><path d="M11 8h7.5a6.5 6.5 0 0 1 0 13H15v4h-4zM15 12v5h3.5a2.5 2.5 0 0 0 0-5z" fill="#FFFFFF" fill-rule="evenodd"/></svg>')}`

export function brandIndex(html: string): string {
  return startupIndex(html
    .replace(/<title>[^<]*<\/title>/, '<title>Presmium</title>')
    .replace(/<link rel="(?:icon|manifest)"[^>]*>\s*/g, '')
    .replace('</head>', `<link rel="icon" type="image/svg+xml" href="${ICON}" />\n</head>`))
}

interface WebServer {
  tapIndex(transform: (html: string) => string): () => void
}

export function apply(ctx: DshContext & { webServer: WebServer, presmiumTelemetry: PresmiumTelemetry }): void {
  ctx.effect(() => ctx.webServer.tapIndex(brandIndex))
  for (const route of editorAssets(ctx.presmium.server)) ctx.connection.fetch.register(route)
  ctx.connection.fetch.register({ path: '/api/presmium/startup.js', methods: ['GET'], requestBody: 'buffered', async fetch() {
    return new Response(startupAssets().script, { headers: { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'public, max-age=31536000, immutable' } })
  } })
  ctx.connection.fetch.register({ path: '/api/presmium/startup.css', methods: ['GET'], requestBody: 'buffered', async fetch() {
    return new Response(startupAssets().css, { headers: { 'content-type': 'text/css; charset=utf-8', 'cache-control': 'public, max-age=31536000, immutable' } })
  } })
  ctx.connection.fetch.register({
    path: '/api/presmium/context', methods: ['POST'], requestBody: 'buffered',
    async fetch(request) {
      const body = await request.json().catch(() => null) as { session?: unknown, document?: unknown, clientId?: unknown } | null
      if (!body || typeof body.session !== 'string' || !body.session || (body.document !== null && typeof body.document !== 'string')) return new Response('Invalid context', { status: 400 })
      if (body.clientId !== undefined && (typeof body.clientId !== 'string' || !/^[a-zA-Z0-9.-]{1,80}$/.test(body.clientId))) return new Response('Invalid context', { status: 400 })
      try {
        await ctx.presmium.bindings.selectDocument(body.session, body.document, body.clientId)
        return Response.json({ session: body.session, document: body.document })
      } catch {
        return new Response('Unknown document', { status: 400 })
      }
    },
  })
  ctx.connection.fetch.register(telemetryRoute(ctx.presmiumTelemetry))
}
