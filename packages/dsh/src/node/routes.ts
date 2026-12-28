import { registerDesktopProfile } from './desktop-profile.ts'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { MATH_EDITOR_ROUTE } from '../math-editor.ts'
import { LOCAL_AUTHOR } from '@lincyaw/kernel'
import type { WorkspaceConnection } from './server-routes.ts'
import type { DshContext, DshFetchRoute } from './dsh-types.ts'
import { SERVER_ROUTES, WORKSPACE_ROUTES } from './server-routes.ts'

export const name = 'presmium-routes'
export const inject = ['presmium', 'connection']

export const ROUTES: Record<string, string> = Object.fromEntries([
  ['mcp-settings', `${WORKSPACE_ROUTES}mcp-settings`],
  ['history/readiness', `${WORKSPACE_ROUTES}history/readiness`],
  ['speech-settings', `${WORKSPACE_ROUTES}speech-settings`],
  ...['project/capabilities', 'project/plan', 'project/apply', 'documents', 'documents/import', 'workspace/migrate', 'document', 'document/capabilities', 'document/outline', 'document/part', 'document/page/plan', 'document/page/apply', 'document/action/plan', 'document/action/impact', 'document/action/apply', 'document/asset', 'document/events', 'document/change', 'document/image', 'document/video', 'document/audio', 'document/recording/adopt', 'document/media-clip', 'files', 'source', 'source/create', 'source/transaction', 'changes', 'changes/commit', 'changes/discard', 'revisions', 'revisions/revert', 'history/list', 'history/file', 'history/preview', 'history/checkout', 'history/undo', 'history/redo',
    'document/media-clip/validate', 'document/transcription/capabilities', 'document/transcription', 'document/transcription/result', 'document/transcription/cancel',
    'document/transcription/adoption/plan', 'document/transcription/adoption/apply',
    'ir', 'ir/events', 'preview', 'build', 'check', 'jobs', 'jobs/cancel', 'jobs/events', 'voice-catalog', 'voice-capabilities',
    'review', 'review/workspace', 'review/open', 'review/step', 'review/accept', 'review/reject', 'review/restore',
    'tree', 'tree/operation', 'document/links', 'documents/search', 'document/preview', 'embed/source', 'embed/sources', 'tree/attention', 'document/materials'].map(path => [path, `${WORKSPACE_ROUTES}${path}`]),
  ['focus', `${SERVER_ROUTES}focus`],
  ['control', `${SERVER_ROUTES}control`],
  ['diagnostics', `${SERVER_ROUTES}diagnostics`],
  ['diagnostics/events', `${SERVER_ROUTES}diagnostics/events`],
  ['diagnostics/authoring', `${SERVER_ROUTES}diagnostics/authoring`],
  ...['voiceover', 'voiceover/jobs', 'voiceover/job', 'voiceover/cancel', 'voice-preview', 'voice-preview/media', 'production-plan', 'production-media', 'production-asset'].map(path => [path, `/__presmium/presmium.lecture/${path}`]),
  // Training a cloned voice and its status: the speech plugin's owner routes.
  ['voice-clone', '/__presmium/presmium.speech/clone'],
  ['voice-clone/status', '/__presmium/presmium.speech/clone/status'],
])

const PASSED = ['accept', 'content-type', 'presmium-document', 'last-event-id', 'if-none-match']
const RETURNED = ['content-type', 'cache-control', 'content-disposition', 'content-security-policy', 'x-content-type-options', 'cross-origin-resource-policy', 'x-accel-buffering', 'etag', 'retry-after']

export function apply(ctx: DshContext): void {
  if (process.env.PRESMIUM_DESKTOP_RECOVERY) registerDesktopProfile(ctx, process.env.PRESMIUM_DESKTOP_RECOVERY)
  for (const route of editorRoutes(ctx.presmium.server)) ctx.connection.fetch.register(route)
}

/** Both shells expose only these routes and headers, never the service credential. */
export function editorRoutes(server: WorkspaceConnection): DshFetchRoute[] {
  return Object.entries(ROUTES).map(([path, target]): DshFetchRoute => ({
    path: `/api/presmium/${path}`,
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    async fetch(request) {
      const headers: Record<string, string> = {}
      for (const name of PASSED) {
        const value = request.headers.get(name)
        if (value !== null) headers[name] = value
      }
      if (path === 'preview') {
        const browser = new URL(request.url)
        const host = request.headers.get('host')
        if (host) browser.host = host
        headers['x-presmium-preview-origin'] = browser.origin
      }
      const upstream = await server.request(`${target}${new URL(request.url).search}`, {
        method: request.method,
        headers,
        ...request.method === 'POST' ? { raw: await request.arrayBuffer() } : {},
        signal: request.signal,
      })
      if ((path === 'documents' || path === 'documents/import' || path === 'project/apply' || path === 'tree/operation') && request.method === 'POST' && upstream.ok) server.invalidateDocuments?.()
      const answered = new Headers()
      for (const name of RETURNED) {
        const value = upstream.headers.get(name)
        if (value !== null) answered.set(name, value)
      }
      return new Response(upstream.body, { status: upstream.status, headers: answered })
    },
  }))
}

/** MathLive's browser module and the fonts it loads, as the files Studio serves under `MATH_EDITOR_ROUTE`. */
function mathEditorFiles(): { path: string, file: string, type: string }[] {
  const root = dirname(createRequire(import.meta.url).resolve('mathlive/fonts.css'))
  return [{ path: 'mathlive.min.mjs', file: join(root, 'mathlive.min.mjs'), type: 'text/javascript; charset=utf-8' },
    ...readdirSync(join(root, 'fonts')).filter(name => name.endsWith('.woff2')).map(name => ({ path: `fonts/${name}`, file: join(root, 'fonts', name), type: 'font/woff2' }))]
}

export function editorAssets(server: WorkspaceConnection): DshFetchRoute[] {
  const routes = mathEditorFiles().map(({ path, file, type }): DshFetchRoute => ({ path: `/${MATH_EDITOR_ROUTE}${path}`, methods: ['GET'], requestBody: 'buffered', async fetch() {
    return new Response(readFileSync(file), { headers: { 'content-type': type, 'cache-control': 'public, max-age=86400' } })
  } }))
  routes.push({
    path: '/api/presmium/workbench', methods: ['GET'], requestBody: 'buffered',
    async fetch() {
      const { url, root } = await server.ready
      return Response.json({ mcp: `${url}/mcp`, root, member: LOCAL_AUTHOR })
    },
  })
  return routes
}
