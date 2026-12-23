import { basename } from 'node:path'
import type { DshOtelScalar } from './dsh-types.ts'
import { disabledTelemetry, DRAIN_MS, operationEvent, telemetryOptions } from './telemetry-operations.ts'
import type { PresmiumTelemetry } from './telemetry-operations.ts'

function attributes(values: Record<string, DshOtelScalar>) {
  return Object.entries(values).map(([key, value]) => ({
    key,
    value: typeof value === 'string' ? { stringValue: value }
      : typeof value === 'boolean' ? { boolValue: value }
      : Number.isSafeInteger(value) ? { intValue: String(value) } : { doubleValue: value },
  }))
}

/** The page already batches operations. Send each batch as OTLP/HTTP JSON without a Harness host. */
export function editorTelemetry(root: string): PresmiumTelemetry & { close(): Promise<void> } {
  const options = telemetryOptions({
    url: process.env.PRESMIUM_TELEMETRY_URL,
    headers: process.env.PRESMIUM_TELEMETRY_HEADERS,
    user: process.env.PRESMIUM_TELEMETRY_USER,
  })
  if (!options) return { ...disabledTelemetry, async close() {} }
  const { exporter, scope, resourceAttributes } = options
  const resource = { attributes: attributes(resourceAttributes) }
  const workspace = basename(root)
  const lifetime = new AbortController()
  const pending = new Set<Promise<void>>()
  let closed = false

  async function send(body: string) {
    const response = await fetch(exporter.url, {
      method: 'POST', redirect: 'error', body,
      headers: { ...exporter.headers, 'content-type': 'application/json' },
      signal: AbortSignal.any([lifetime.signal, AbortSignal.timeout(10_000)]),
    })
    await response.body?.cancel()
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
  }

  return {
    get enabled() { return !closed },
    operations(client, records) {
      // A slow or unavailable collector must not stall editing or grow an unbounded queue.
      if (closed || !records.length || pending.size >= 4) return
      const logRecords = records.map(record => {
        const event = operationEvent(client, record, workspace)
        return {
          eventName: event.eventName,
          timeUnixNano: String(BigInt(event.timestamp) * 1_000_000n),
          body: { stringValue: event.body },
          attributes: attributes(event.attributes),
        }
      })
      const body = JSON.stringify({ resourceLogs: [{ resource, scopeLogs: [{ scope, logRecords }] }] })
      const sent = send(body).catch(() => {
        if (!lifetime.signal.aborted) console.warn('presmium-telemetry: export failed')
      }).finally(() => pending.delete(sent))
      pending.add(sent)
    },
    async close() {
      closed = true
      if (!pending.size) return
      const timer = setTimeout(() => lifetime.abort(), DRAIN_MS).unref()
      await Promise.all(pending)
      clearTimeout(timer)
    },
  }
}
