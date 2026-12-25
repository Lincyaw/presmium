export function jsonResponse(data: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers } })
}

export function problemResponse(status: number, message: string): Response {
  return jsonResponse({ error: message }, status)
}

const KEEPALIVE_MS = 25_000

export function sseResponse(events: AsyncIterable<{ event?: string, data: unknown }>, signal?: AbortSignal): Response {
  const encoder = new TextEncoder()
  const iterator = events[Symbol.asyncIterator]()
  let closed = false
  let cleanup: (() => void) | undefined
  const stop = (controller?: ReadableStreamDefaultController<Uint8Array>) => {
    if (closed) return
    closed = true
    cleanup?.()
    void iterator.return?.()
    try {
      controller?.close()
    } catch {
    }
  }
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      if (signal?.aborted) return stop(controller)
      const abort = () => stop(controller)
      signal?.addEventListener('abort', abort, { once: true })
      // SSE comments keep quiet subscriptions below the HTTP body timeout without emitting events.
      const keepalive = setInterval(() => {
        if ((controller.desiredSize ?? 0) > 0) controller.enqueue(encoder.encode(': keepalive\n\n'))
      }, KEEPALIVE_MS) as ReturnType<typeof setInterval> & { unref?(): void }
      keepalive.unref?.()
      cleanup = () => {
        clearInterval(keepalive)
        signal?.removeEventListener('abort', abort)
      }
    },
    async pull(controller) {
      if (closed) return
      try {
        const next = await iterator.next()
        if (closed) return
        if (next.done) {
          stop(controller)
          return
        }
        const { event, data } = next.value
        const lines = `${event ? `event: ${event}\n` : ''}${JSON.stringify(data ?? null).split('\n').map(line => `data: ${line}`).join('\n')}\n\n`
        controller.enqueue(encoder.encode(lines))
      } catch (error) {
        if (closed) return
        stop()
        controller.error(error)
      }
    },
    cancel() {
      stop()
    },
  })
  return new Response(stream, { headers: { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' } })
}
