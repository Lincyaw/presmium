export type Locale = 'zh-CN' | 'en'

export interface User { id: string, emailVerified: boolean, locale?: Locale, name?: string, email?: string }
export interface SessionAnswer { user: User | null, csrfToken?: string | null, mcpUrl?: string }
export type StudioState = 'stopped' | 'starting' | 'running' | 'stopping'
export interface Studio { state: StudioState, url: string }
/** How far the Studio's start has come (the console's progress screen). */
export type StudioStage = 'stopped' | 'stopping' | 'container' | 'workspace' | 'studio' | 'ready'
/** One document of the workspace's document tree, listed depth first; `depth` 0 is a top-level document. */
export interface WorkspaceDocument { document: string, id: string, title: string, depth: number, parent: string | null, url: string }
export interface Share { audience: 'link' | 'members', allowCopy: boolean, id: string, slug: string, document: string, title: string, state: 'pending' | 'ready' | 'failed', errorCode: string | null, createdAt: string, siteUrl: string }
export interface SharedDocument { allowCopy: boolean, slug: string, title: string, owner: string, state: Share['state'], createdAt: string, siteUrl: string }
export interface AccessToken { documentId: string | null, id: string, name: string, createdAt: string, expiresAt: string | null, lastUsedAt: string | null }

let csrfToken: string | undefined
export function setCsrfToken(value: string | undefined | null): void { csrfToken = value ?? undefined }

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  constructor(status: number, code: string) { super(code); this.name = 'ApiError'; this.status = status; this.code = code }
}

/** All user text comes from the catalog; server messages are never displayed verbatim. */
export async function request<T>(path: string, options: { method?: 'GET' | 'POST' | 'DELETE', body?: unknown, signal?: AbortSignal } = {}): Promise<T> {
  const method = options.method ?? 'GET'
  const response = await fetch(path, {
    method, credentials: 'same-origin', signal: options.signal,
    headers: { Accept: 'application/json', ...options.body === undefined ? {} : { 'Content-Type': 'application/json' }, ...method === 'GET' || !csrfToken ? {} : { 'X-CSRF-Token': csrfToken } },
    ...options.body === undefined ? {} : { body: JSON.stringify(options.body) },
  })
  const answer = await response.json().catch(() => undefined) as Record<string, unknown> | undefined
  if (!response.ok) throw new ApiError(response.status, typeof answer?.error === 'string' ? answer.error : 'request-failed')
  if (answer === undefined) throw new ApiError(502, 'invalid-response')
  return answer as T
}

export function dateLabel(value: string | null | undefined, locale: Locale): string {
  if (!value) return '—'
  const date = new Date(value)
  return Number.isNaN(date.valueOf()) ? '—' : new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}
