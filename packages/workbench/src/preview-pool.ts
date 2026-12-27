import type { Finding, PreviewRenderer, PreviewReport } from '@lincyaw/kernel'
import { connectPreview } from './preview.ts'
import type { PreviewConnection } from './preview.ts'
import type { Workbench } from './workbench.ts'

// Retain loaded modules, not running documents. Unsupported previews are removed.
const LIMIT = 2
const IDLE_MS = 20_000
const ACTIVITY_MS = 1500
const READY_MS = 15_000
// A page loaded out of sight is removed this long after its load, its lazy modules and styles fetched; or at the latest.

export interface PreviewTarget {
  document: string
  renderer: PreviewRenderer
  address?: string
  title: string
  reload: number
  presentation?: boolean
  playbackKeys?: boolean
}

/** The state of the selected preview's iframe. */
export type PresentationAction = Exclude<Extract<PreviewReport, { type: 'presentation-action' }>['action'], 'fullscreen'>

export interface PreviewFrameStatus {
  ready: boolean
  canvasGate?: boolean
  mismatch?: boolean
  identityFailure?: boolean
  handshakeFailure?: boolean
}

interface Entry {
  key: string
  target: PreviewTarget & { address: string }
  frame: HTMLIFrameElement
  connection: PreviewConnection
  ready: boolean
  active: boolean | undefined
  generation: number
  used: number
  irRevision?: string
  problems: Map<string, Finding>
  detach?: () => void
  loading?: ReturnType<typeof setInterval>
  expiry?: ReturnType<typeof setTimeout>
  pending?: { request: number, generation: number, active: boolean, timer: ReturnType<typeof setTimeout>, resolve(): void, reject(error: Error): void }
}

/**
 * Keeps the iframes of the last previews (at most two) in `container`, shows the selected one and pauses the others
 * (or removes those that cannot pause). `switchDocument` opens another document when a preview navigates to it.
 */
export function createPreviewPool(container: HTMLElement, workbench: Workbench, onStatus: (status: PreviewFrameStatus) => void, switchDocument: (document: string) => void, presentationAction?: (action: PresentationAction) => void) {
  const entries = new Map<string, Entry>()
  let confirmedRevision: string | undefined
  const desktop = window.presmiumDesktop
  const setFullscreen = desktop?.setPresentationFullscreen
  let windowFullscreen = setFullscreen && desktop?.getSnapshot().fullscreen
  let ownsFullscreen = false
  const confirm = (entry: Entry) => {
    if (!entry.target.presentation || !selected(entry) || !confirmedRevision || entry.irRevision !== confirmedRevision || !entry.connection.capabilities.includes('presentation-confirmed')) return
    entry.connection.send({ type: 'presentation-confirmed', revision: confirmedRevision, windowFullscreen })
  }
  const unwatch = setFullscreen && desktop?.subscribe(() => {
    const fullscreen = desktop.getSnapshot().fullscreen
    if (windowFullscreen === fullscreen) return
    windowFullscreen = fullscreen
    if (!fullscreen) ownsFullscreen = false
    for (const entry of entries.values()) {
      if (!entry.active || !entry.target.presentation || !selected(entry)) continue
      confirm(entry)
      // macOS can leave keyboard focus on the window after its fullscreen transition.
      requestAnimationFrame(() => {
        if (selected(entry) && entry.active && !entry.frame.hidden) entry.frame.focus({ preventScroll: true })
      })
    }
  })
  const fullscreen = (value: boolean) => {
    if (!setFullscreen) return
    ownsFullscreen = value
    void setFullscreen(value).catch(error => {
      ownsFullscreen = false
      console.warn('[presmium] window fullscreen unavailable', error)
    })
  }
  let desired: PreviewTarget | undefined
  let signature = ''
  let generation = 0
  let serial = Promise.resolve()
  let requests = 0
  let uses = 0
  let disposed = false
  const keyOf = (target: PreviewTarget) => JSON.stringify([target.document, target.renderer, Boolean(target.presentation), Boolean(target.playbackKeys)])
  const selected = (entry: Entry) => !disposed && desired !== undefined && keyOf(desired) === entry.key
    && workbench.state.document === entry.target.document && workbench.state.previewRenderer === entry.target.renderer

  const publishRuntimeFindings = (entry: Entry, clear = false) => {
    if (!entry.irRevision) return
    void workbench.reportPreviewDiagnostics({ document: entry.target.document, renderer: entry.target.renderer, instance: entry.connection.nonce,
      revision: entry.irRevision, findings: clear ? [] : [...entry.problems.values()] })
  }

  const hide = (entry: Entry) => {
    entry.detach?.()
    entry.detach = undefined
    entry.frame.hidden = true
    entry.frame.style.display = 'none'
    entry.frame.className = 'pmw-preview__cached-frame'
    entry.frame.dataset.active = 'false'
    entry.frame.tabIndex = -1
  }
  const destroy = (entry: Entry) => {
    if (entries.get(entry.key) !== entry) return
    entries.delete(entry.key)
    hide(entry)
    clearInterval(entry.loading)
    clearTimeout(entry.expiry)
    if (entry.pending) {
      clearTimeout(entry.pending.timer)
      entry.pending.reject(new Error('Preview removed'))
      entry.pending = undefined
    }
    entry.connection.dispose()
    entry.frame.remove()
    entry.problems.clear()
    publishRuntimeFindings(entry)
  }
  const show = (entry: Entry, irRevision?: string) => {
    if (!selected(entry) || entries.get(entry.key) !== entry || !entry.active) return
    if (entry.detach && !entry.frame.hidden && entry.frame.dataset.active === 'true' && (irRevision === undefined || irRevision === entry.irRevision)) return
    clearTimeout(entry.expiry)
    entry.expiry = undefined
    entry.used = ++uses
    entry.frame.hidden = false
    entry.frame.style.display = ''
    entry.frame.className = 'pmw-preview__frame'
    entry.frame.dataset.active = 'true'
    entry.frame.tabIndex = 0
    entry.detach ??= workbench.attachPreview(entry.connection)
    if (irRevision !== undefined) entry.irRevision = irRevision
    confirm(entry)
    onStatus({ ready: true, canvasGate: entry.connection.capabilities.includes('presentation-confirmed') })
    workbench.handlePreviewReport(entry.target.document, entry.target.renderer, { type: 'updated', revision: entry.irRevision }, entry.connection)
    publishRuntimeFindings(entry)
  }
  /** Asks the page to run (`active`) or to pause its runtime; settles with its `activity` report. */
  const requestActivity = (entry: Entry, active: boolean): Promise<void> => new Promise((resolve, reject) => {
    const request = ++requests, generation = entry.generation
    const timer = setTimeout(() => {
      if (entry.pending?.request !== request || entry.generation !== generation) return
      entry.pending = undefined
      reject(new Error('Preview activity timed out'))
    }, ACTIVITY_MS)
    entry.pending = { request, generation, active, timer, resolve, reject }
    entry.connection.send({ type: 'activity', active, request })
  })
  const pause = async (entry: Entry) => {
    if (entries.get(entry.key) !== entry) return
    const generation = entry.generation
    hide(entry)
    if (!entry.ready || !entry.connection.capabilities.includes('activity')) return destroy(entry)
    if (entry.active !== false) {
      publishRuntimeFindings(entry, true)
      try {
        await requestActivity(entry, false)
      } catch {
        if (generation === entry.generation && entries.get(entry.key) === entry) destroy(entry)
        return
      }
    }
    if (entries.get(entry.key) === entry && generation === entry.generation) {
      // Unrelated selections must not keep extending a hidden frame's lifetime.
      entry.expiry ??= setTimeout(() => { if (!entry.active && !selected(entry)) destroy(entry) }, IDLE_MS)
    }
  }
  const enqueue = (work: () => Promise<void>) => {
    serial = serial.then(work).catch(() => {})
  }

  const handleActivity = (entry: Entry, report: Extract<PreviewReport, { type: 'activity' }>) => {
    const pending = entry.pending
    if (!pending || pending.request !== report.request || pending.generation !== entry.generation) return
    clearTimeout(pending.timer)
    entry.pending = undefined
    entry.active = report.active
    if (report.error || report.active !== pending.active) pending.reject(new Error(report.error ?? 'Preview activity failed'))
    else {
      if (report.active && selected(entry)) show(entry, report.revision)
      pending.resolve()
    }
  }

  const handleReady = (entry: Entry, report: Extract<PreviewReport, { type: 'ready' }>) => {
    const { target } = entry
    if (report.document !== target.document || report.renderer !== target.renderer) {
      const current = selected(entry)
      const navigated = current && report.renderer === target.renderer && workbench.state.documents?.documents.some(doc => doc.dir === report.document)
      destroy(entry)
      if (navigated) switchDocument(report.document)
      else if (current) onStatus({ ready: false, identityFailure: true })
      return
    }
    const reloaded = entry.ready
    entry.generation++
    if (reloaded) {
      hide(entry)
      if (entry.pending) {
        const pending = entry.pending
        clearTimeout(pending.timer); entry.pending = undefined
        pending.reject(new DOMException('Preview reloaded', 'AbortError'))
      }
    }
    entry.ready = true
    // A new window has not acknowledged an old window's running state.
    entry.active = reloaded && entry.connection.capabilities.includes('activity') ? undefined : true
    entry.irRevision = report.revision
    entry.problems.clear()
    publishRuntimeFindings(entry, true)
    clearInterval(entry.loading)
    if (!selected(entry)) enqueue(() => pause(entry))
    else if (!entry.pending && entry.active) {
      show(entry, report.revision)
      workbench.handlePreviewReport(target.document, target.renderer, report, entry.connection)
    } else if (!entry.pending) {
      const generation = entry.generation
      enqueue(async () => {
        if (!selected(entry) || entry.active || generation !== entry.generation || entries.get(entry.key) !== entry) return
        try { await requestActivity(entry, true) } catch {
          if (generation === entry.generation && entries.get(entry.key) === entry) destroy(entry)
        }
      })
    }
  }

  const handleReport = (entry: Entry, report: PreviewReport) => {
    if (entries.get(entry.key) !== entry) return
    if (report.type === 'presentation-action') {
      if (!entry.active || !selected(entry)) return
      if (report.action !== 'fullscreen') return presentationAction?.(report.action)
      if (!entry.target.presentation || entry.frame.hidden || !confirmedRevision || entry.irRevision !== confirmedRevision) return
      // Escape can close the presentation's own fullscreen after transient activation expires.
      if (windowFullscreen && ownsFullscreen || navigator.userActivation?.isActive) fullscreen(!windowFullscreen)
      return
    }
    if (report.type === 'activity') return handleActivity(entry, report)
    if (report.type === 'ready') return handleReady(entry, report)
    // A write posted just before deactivation still needs a request-scoped
    // answer; the workbench decides whether it may run or must be deferred.
    if (report.type === 'blocks-edited' || report.type === 'edited') return workbench.handlePreviewReport(entry.target.document, entry.target.renderer, report, entry.connection)
    if (report.type === 'position' && entry.target.presentation && entry.irRevision !== confirmedRevision) return
    if (report.type === 'updated') { entry.irRevision = report.revision; confirm(entry) }
    if (report.type === 'report') {
      const key = JSON.stringify([report.level, report.plugin, report.message, report.section])
      if (report.resolved) entry.problems.delete(key)
      else entry.problems.set(key, { checkId: report.plugin ?? 'presmium.runtime', severity: report.level, message: report.message, ...report.section ? { section: report.section } : {} })
    }
    if (entry.active && (report.type === 'updated' || report.type === 'report')) publishRuntimeFindings(entry)
    if (entry.active && selected(entry)) workbench.handlePreviewReport(entry.target.document, entry.target.renderer, report, entry.connection)
  }

  const create = (target: PreviewTarget & { address: string }): Entry => {
    const frame = document.createElement('iframe')
    frame.allowFullscreen = true
    frame.allow = "clipboard-write 'src'"
    frame.title = target.title
    frame.dataset.document = target.document
    frame.dataset.renderer = target.renderer
    frame.dataset.previewCache = ''
    const key = keyOf(target)
    const connection = connectPreview(() => frame, target.address, {
      report: report => handleReport(entry, report),
      mismatch() {
        if (selected(entry)) onStatus({ ready: false, mismatch: true })
        destroy(entry)
      },
    }, { dark: workbench.state.isDark, presentation: target.presentation, playbackKeys: target.playbackKeys, subscribeEvents: workbench.client.subscribePreviewEvents })
    const entry: Entry = { key, target, frame, connection, ready: false, active: true, generation: 0, used: ++uses, problems: new Map() }
    entries.set(key, entry)
    hide(entry)
    // Keep the selected loading frame discoverable without exposing another document.
    frame.className = 'pmw-preview__frame'
    frame.src = connection.src
    container.append(frame)
    entry.loading = setInterval(() => {
      if (!selected(entry) || entry.ready) return
      clearInterval(entry.loading)
      entry.irRevision ??= workbench.state.ir?.revision
      entry.problems.set('handshake', { checkId: 'presmium.preview.handshake', severity: 'error', message: `Preview did not acknowledge readiness within ${READY_MS}ms (${new URL(target.address).origin}).` })
      publishRuntimeFindings(entry)
      onStatus({ ready: false, handshakeFailure: true })
    }, READY_MS)
    return entry
  }

  return {
    confirmPresentation(revision?: string) { confirmedRevision = revision; for (const entry of entries.values()) if (entry.active) confirm(entry) },
    select(target?: PreviewTarget) {
      if (disposed) return
      const key = target && keyOf(target)
      const known = key && entries.get(key)
      const address = target?.address ?? (known ? known.target.address : undefined)
      const next = target ? JSON.stringify([key, address, target.reload]) : ''
      const reload = target !== undefined && Boolean(known && target.reload !== known.target.reload)
      if (ownsFullscreen && !target?.presentation) fullscreen(false)
      desired = target
      if (signature === next) return
      signature = next
      const own = ++generation
      onStatus({ ready: false })
      for (const entry of entries.values()) hide(entry)
      enqueue(async () => {
        if (own !== generation || disposed) return
        let wanted = key ? entries.get(key) : undefined
        if (wanted && (reload || (address && wanted.target.address !== address))) {
          destroy(wanted)
          wanted = undefined
        }
        // Reserve the selected shell before waiting for another runtime to stop.
        // Its idle timer must not remove it during that asynchronous pause.
        if (wanted) {
          clearTimeout(wanted.expiry)
          wanted.expiry = undefined
          if (target) {
            wanted.target = { ...target, address: wanted.target.address }
            wanted.frame.title = target.title
          }
        }
        for (const entry of [...entries.values()]) if (entry !== wanted) await pause(entry)
        if (own !== generation || disposed || !target) return
        if (wanted && entries.get(wanted.key) !== wanted) wanted = undefined
        if (wanted?.ready) {
          const readyGeneration = wanted.generation
          clearTimeout(wanted.expiry)
          try {
            if (!wanted.active) await requestActivity(wanted, true)
            if (own === generation && readyGeneration === wanted.generation) show(wanted)
            return
          } catch {
            if (readyGeneration !== wanted.generation || entries.get(wanted.key) !== wanted) return
            destroy(wanted)
          }
        } else if (wanted) return
        if (!address || own !== generation) return
        while (entries.size >= LIMIT) destroy([...entries.values()].sort((a, b) => a.used - b.used)[0]!)
        create({ ...target, address })
      })
    },
    dispose() {
      disposed = true
      unwatch?.()
      if (ownsFullscreen) fullscreen(false)
      generation++
      for (const entry of [...entries.values()]) destroy(entry)
    },
  }
}
