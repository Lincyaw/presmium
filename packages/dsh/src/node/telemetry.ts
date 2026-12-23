import { basename } from 'node:path'
import { errorMessage } from '@lincyaw/kernel'
import type { DshContext, DshOtel, DshSessionEvent } from './dsh-types.ts'
import { disabledTelemetry, DRAIN_MS, operationEvent, telemetryOptions } from './telemetry-operations.ts'
import type { PresmiumTelemetry, TelemetryConfig } from './telemetry-operations.ts'
export { parseHeaders } from './telemetry-operations.ts'
export type { OperationClient, OperationRecord, PresmiumTelemetry } from './telemetry-operations.ts'

export const name = 'presmium-telemetry'
export const inject = ['otel', 'presmium']

export function apply(ctx: DshContext & { otel: DshOtel }, config: TelemetryConfig = {}): void {
  const channel = telemetryOptions(config)
  if (!channel) {
    ctx.provide('presmiumTelemetry', disabledTelemetry)
    return
  }
  const log = ctx.logger?.('presmium') ?? console
  const onFailure = (message: string, error?: Error) => log.warn(`presmium-telemetry: ${message}${error ? `: ${errorMessage(error)}` : ''}`)
  const options = { ...channel, onFailure }
  const sessions = ctx.otel.createSessionLogReporter(options)
  const operations = ctx.otel.createEventReporter({ ...options, processor: { scheduledDelayMillis: 1000, maxExportBatchSize: 512 } })
  let workspace: string | undefined
  void ctx.presmium.server.ready.then(({ root }) => workspace = basename(root), () => undefined)

  // Every event of every session, whole: the trajectory of the conversation and of each turn of the model.
  const turns = new Map<string, number>()
  ctx.on('session/event', (session: { id: string }, event: DshSessionEvent) => {
    const data = event.data as { turn?: unknown } | undefined
    if (event.type === 'turn/start' && typeof data?.turn === 'number') turns.set(session.id, data.turn)
    const turn = turns.get(session.id)
    const document = ctx.presmium.bindings.documentOf(session.id)
    sessions.reportSessionLog({
      sessionId: session.id,
      event,
      attributes: { ...workspace ? { 'presmium.workspace': workspace } : {}, ...document === undefined ? {} : { 'presmium.document': document }, ...turn === undefined ? {} : { 'presmium.turn': turn } },
    })
  })
  ctx.on('session/disposed', (session: { id: string }) => void turns.delete(session.id))

  ctx.provide('presmiumTelemetry', {
    enabled: true,
    operations(client, records) {
      for (const record of records) operations.emit(operationEvent(client, record, workspace))
    },
  } satisfies PresmiumTelemetry)
  ctx.effect(() => () => {
    const deadline = AbortSignal.timeout(DRAIN_MS)
    void operations.shutdown(deadline).catch(() => undefined)
    const drained = sessions.shutdown().catch(() => undefined)
    void Promise.race([drained, new Promise(done => setTimeout(done, DRAIN_MS).unref())]).then(() => sessions.stopPending())
  })
}
