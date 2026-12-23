/** Where the workspace server mounts the routes of its workspace plugin and its own routes. */
export const WORKSPACE_ROUTES = '/__presmium/presmium.workspace/'
export const SERVER_ROUTES = '/__presmium/presmium.server/'

export interface Endpoint {
  url: string
  serviceToken: string
  root: string
}

export interface WorkspaceRequest {
  method?: string
  body?: unknown
  raw?: ArrayBuffer
  headers?: Record<string, string>
  signal?: AbortSignal
}

/** Shared by the editor and the agent, without pulling the agent's bindings into editor startup. */
export interface WorkspaceConnection {
  ready: Promise<Endpoint>
  request(path: string, init?: WorkspaceRequest): Promise<Response>
  invalidateDocuments?(): void
}

export function workspaceRequest({ url, serviceToken }: Endpoint, path: string, init: WorkspaceRequest = {}): Promise<Response> {
  const json = init.body !== undefined
  return fetch(`${url}${path}`, {
    method: init.method ?? (json || init.raw ? 'POST' : 'GET'),
    headers: { ...json ? { 'Content-Type': 'application/json' } : {}, ...init.headers, ...serviceToken ? { Authorization: `Bearer ${serviceToken}` } : {} },
    ...json ? { body: JSON.stringify(init.body) } : init.raw ? { body: init.raw } : {},
    signal: init.signal,
  })
}
