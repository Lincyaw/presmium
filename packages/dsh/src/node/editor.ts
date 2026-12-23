import { editorAssets, editorRoutes } from './routes.ts'
import { workspaceRequest } from './server-routes.ts'
import type { Endpoint, WorkspaceConnection } from './server-routes.ts'
import { workspaceEvents } from './workspace-events.ts'

/** No Harness context, profile, model service or session is needed for local editing. */
export function editorGateway(endpoint: Endpoint) {
  const server: WorkspaceConnection = {
    ready: Promise.resolve(endpoint),
    request: (path, init) => workspaceRequest(endpoint, path, init),
  }
  const routes = new Map(editorRoutes(server).map(route => [route.path, route]))
  let assetsLoaded = false
  return {
    events: workspaceEvents(server),
    async fetch(request: Request): Promise<Response> {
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
