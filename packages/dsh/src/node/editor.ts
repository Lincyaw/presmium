import { editorAssets, editorRoutes } from './routes.ts'
import { workspaceRequest } from './server-routes.ts'
import type { Endpoint, WorkspaceConnection } from './server-routes.ts'
import { editorTelemetry } from './telemetry-editor.ts'
import { telemetryRoute } from './telemetry-operations.ts'
import { workspaceEvents } from './workspace-events.ts'

/** No Harness context, profile, model service or session is needed for local editing. */
export function editorGateway(endpoint: Endpoint) {
  const server: WorkspaceConnection = {
    ready: Promise.resolve(endpoint),
    request: (path, init) => workspaceRequest(endpoint, path, init),
  }
  const telemetry = editorTelemetry(endpoint.root)
  const events = workspaceEvents(server)
  const routes = new Map([...editorRoutes(server), telemetryRoute(telemetry)].map(route => [route.path, route]))
  let assetsLoaded = false
  let closing: Promise<void> | undefined
  return {
    events,
    close(): Promise<void> {
      if (!closing) {
        events.close()
        closing = telemetry.close()
      }
      return closing
    },
    async fetch(request: Request): Promise<Response> {
      if (closing) return new Response(null, { status: 503 })
      const path = new URL(request.url).pathname
      if (!assetsLoaded && !routes.has(path)) {
        for (const route of editorAssets(server)) routes.set(route.path, route)
        assetsLoaded = true
      }
      const route = routes.get(path)
      if (!route) return new Response(null, { status: 404 })
      if (!route.methods.some(method => method === request.method)) return new Response(null, { status: 405 })
      return route.fetch(request)
    },
  }
}
