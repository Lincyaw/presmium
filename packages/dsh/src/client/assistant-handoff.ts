import type { AssistantIntent } from '@lincyaw/workbench'

export interface AssistantHandoff {
  root: string
  address: string
  version?: string
  fingerprint?: string
  intent: Exclude<AssistantIntent, { kind: 'models' }>
}

const OFFER = 'presmium:assistant-offer'
const READY = 'presmium:assistant-ready'

/** Keep the opener detached. Only the exact child at the Studio origin can collect this one-shot message. */
export function offerAssistant(popup: Window, origin: string, id: string, handoff: AssistantHandoff, current: () => boolean, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    const finish = (ok: boolean) => {
      window.clearInterval(timer)
      window.removeEventListener('message', ready)
      window.removeEventListener('pagehide', cancel)
      signal.removeEventListener('abort', cancel)
      if (ok) resolve()
      else reject(new Error('assistant-cancelled'))
    }
    const cancel = () => finish(false)
    const ready = (event: MessageEvent) => {
      if (event.origin !== origin || event.source !== popup || event.data?.type !== READY || event.data.id !== id || !event.ports[0]) return
      const port = event.ports[0]
      try {
        if (popup.closed || !current()) return cancel()
        port.postMessage(handoff)
        finish(true)
      } finally { port.close() }
    }
    // The child can take several seconds to mount. Repeat only the opaque invitation, never the payload.
    const timer = window.setInterval(() => {
      if (popup.closed || !current()) return cancel()
      popup.postMessage({ type: OFFER, id }, origin)
    }, 250)
    window.addEventListener('message', ready)
    window.addEventListener('pagehide', cancel)
    signal.addEventListener('abort', cancel, { once: true })
  })
}

function valid(value: AssistantHandoff): boolean {
  if (!value || typeof value.root !== 'string' || typeof value.address !== 'string') return false
  const action = value.intent
  const id = (s: unknown) => typeof s === 'string' && s.length > 0 && s.length <= 1024
  const excerpt = (s: unknown) => s === undefined || typeof s === 'string' && s.length <= 2000
  switch (action?.kind) {
    case 'materials': return action.documentId === undefined || id(action.documentId)
    case 'repair': return true
    case 'comment': return id(action.section) && id(action.threadId) && id(action.commentId) && excerpt(action.quote)
    case 'animation': {
      const p = action.place
      return id(action.unit) && id(p?.sectionId) && typeof p.end === 'boolean' && Array.isArray(p.blocks)
        && p.blocks.length <= 128 && p.blocks.every(id) && excerpt(p.text) && excerpt(p.after)
    }
    default: return false
  }
}

/** The editor sidecar listens only on IPv4 loopback. No message can request a submission or a command. */
export function receiveAssistant(id: string, signal: AbortSignal): Promise<AssistantHandoff> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel()
    const close = () => {
      window.removeEventListener('message', offer)
      signal.removeEventListener('abort', cancel)
      channel.port1.close()
      channel.port2.close()
    }
    const cancel = () => { close(); reject(new Error('assistant-cancelled')) }
    const offer = (event: MessageEvent) => {
      if (!/^http:\/\/127\.0\.0\.1:\d+$/.test(event.origin) || !event.source || event.data?.type !== OFFER || event.data.id !== id) return
      window.removeEventListener('message', offer)
      channel.port1.onmessage = ({ data }) => {
        if (!valid(data)) return cancel()
        close()
        resolve(data)
      }
      ;(event.source as Window).postMessage({ type: READY, id }, event.origin, [channel.port2])
    }
    window.addEventListener('message', offer)
    signal.addEventListener('abort', cancel, { once: true })
  })
}
