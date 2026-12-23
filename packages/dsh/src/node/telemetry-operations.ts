import { randomUUID } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'
import type { DshFetchRoute, DshOtelScalar } from './dsh-types.ts'

export interface TelemetryConfig {
  url?: string
  headers?: string
  user?: string
}

export interface OperationClient {
  id: string
  browser?: string
  locale?: string
}

export interface OperationRecord {
  name: string
  time: number
  seq: number
  attributes: Record<string, DshOtelScalar>
}

export interface PresmiumTelemetry {
  readonly enabled: boolean
  operations(client: OperationClient, records: readonly OperationRecord[]): void
}

export const disabledTelemetry: PresmiumTelemetry = { enabled: false, operations() {} }
export const DRAIN_MS = 3000

/** `key=value,key=value`, values percent-encoded, as in OTEL_EXPORTER_OTLP_HEADERS. */
export function parseHeaders(text: string | undefined): Record<string, string> {
  const headers: Record<string, string> = {}
  for (const pair of (text ?? '').split(',')) {
    const at = pair.indexOf('=')
    if (at <= 0) continue
    headers[pair.slice(0, at).trim().toLowerCase()] = decodeURIComponent(pair.slice(at + 1).trim())
  }
  return headers
}

/** The standalone editor shares Studio's installation id without launching its host. */
function installationId(): string {
  const state = process.env.XDG_STATE_HOME || join(process.env.HOME || homedir(), '.local', 'state')
  const file = join(process.env.DSH_HOME || join(state, 'presmium', 'studio'), 'telemetry-installation')
  try {
    if (existsSync(file)) return readFileSync(file, 'utf8').trim()
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 })
    const id = randomUUID()
    writeFileSync(file, `${id}\n`, { flag: 'wx', mode: 0o600 })
    return id
  } catch {
    return randomUUID()
  }
}

export function telemetryOptions(config: TelemetryConfig) {
  if (!config.url) return
  const url = URL.parse(config.url)
  if (!url || !['http:', 'https:'].includes(url.protocol) || url.username || url.password) return
  let headers: Record<string, string>
  try {
    headers = Object.fromEntries(new Headers(parseHeaders(config.headers)))
  } catch {
    return
  }
  const exporter = { url: url.href, headers }
  const { version } = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8')) as { version: string }
  const resourceAttributes = { 'service.name': 'presmium-studio', 'service.version': version, 'presmium.installation.id': installationId(), ...config.user ? { 'user.id': config.user } : {} }
  return { exporter, scope: { name: '@lincyaw/dsh', version }, resourceAttributes }
}

export function operationEvent(client: OperationClient, record: OperationRecord, workspace?: string) {
  return {
    eventName: `presmium.workbench.${record.name}`,
    body: record.name,
    timestamp: record.time,
    attributes: {
      ...record.attributes,
      'presmium.operation': record.name,
      'presmium.seq': record.seq,
      'presmium.client.id': client.id,
      ...client.browser ? { 'presmium.browser.id': client.browser } : {},
      ...client.locale ? { 'presmium.locale': client.locale } : {},
      ...workspace ? { 'presmium.workspace': workspace } : {},
    },
  }
}

const OPERATION = /^[a-z][a-z0-9.-]{0,63}$/
const MAX_TIME_MS = 18_446_744_073_709 // OTLP timeUnixNano is an unsigned 64-bit integer.
const RECORDS = 500
const ATTRIBUTES = 64
const TEXT = 100_000

const text = (value: unknown, limit: number): string | undefined => (typeof value === 'string' && value ? value.slice(0, limit) : undefined)

/** The page's report of the author's operations, kept to names, times and scalar attributes of bounded size. */
export function readOperations(body: unknown): { client: OperationClient, records: OperationRecord[] } | undefined {
  if (!body || typeof body !== 'object') return undefined
  const { client, records } = body as { client?: Record<string, unknown>, records?: unknown }
  const id = text(client?.id, 64)
  if (!id || !Array.isArray(records) || records.length > RECORDS) return undefined
  const read: OperationRecord[] = []
  for (const record of records as Record<string, unknown>[]) {
    if (!record || typeof record.name !== 'string' || !OPERATION.test(record.name)
      || typeof record.time !== 'number' || !Number.isSafeInteger(record.time) || record.time < 0 || record.time > MAX_TIME_MS
      || typeof record.seq !== 'number' || !Number.isSafeInteger(record.seq) || record.seq < 0) return undefined
    if (record.attributes !== undefined && (!record.attributes || typeof record.attributes !== 'object' || Array.isArray(record.attributes))) return undefined
    const attributes: Record<string, DshOtelScalar> = {}
    for (const [key, value] of Object.entries(record.attributes ?? {}).slice(0, ATTRIBUTES)) {
      if (typeof value === 'string') attributes[key.slice(0, 128)] = value.slice(0, TEXT)
      else if ((typeof value === 'number' && Number.isFinite(value)) || typeof value === 'boolean') attributes[key.slice(0, 128)] = value
    }
    read.push({ name: record.name, time: record.time, seq: record.seq, attributes })
  }
  const browser = text(client?.browser, 64)
  const locale = text(client?.locale, 32)
  return { client: { id, ...browser ? { browser } : {}, ...locale ? { locale } : {} }, records: read }
}

export function telemetryRoute(telemetry: PresmiumTelemetry): DshFetchRoute {
  return {
    path: '/api/presmium/telemetry',
    methods: ['GET', 'POST'],
    requestBody: 'buffered',
    async fetch(request) {
      if (request.method === 'GET') return Response.json({ enabled: telemetry.enabled })
      if (!telemetry.enabled) return new Response(null, { status: 204 })
      const read = readOperations(await request.json().catch(() => null))
      if (!read) return new Response('Invalid operations', { status: 400 })
      telemetry.operations(read.client, read.records)
      return new Response(null, { status: 204 })
    },
  }
}
