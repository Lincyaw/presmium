import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { PmButton } from '@lincyaw/workbench'
import type { Workbench } from '@lincyaw/workbench'
import { DESKTOP_MESSAGES } from './desktop-messages.ts'

/** The history check runs alongside editing. Only a failure pauses input; the mounted document survives retry. */
export function DesktopHistory({ workbench }: { workbench: Workbench }) {
  const [state, setState] = useState<'ok' | 'failed' | 'shared' | 'retrying'>('ok')
  const current = useRef<AbortController | undefined>(undefined)
  const dialog = useRef<HTMLDialogElement>(null)
  const locale = useSyncExternalStore(workbench.subscribe, () => workbench.state.locale)
  const hasDocument = useSyncExternalStore(workbench.subscribe, () => !!workbench.state.authoring?.content)
  const t = DESKTOP_MESSAGES[locale]
  const paused = state !== 'ok'
  const check = async (retry = false) => {
    if (current.current) return
    const controller = current.current = new AbortController()
    const identity = workbench.state.authoring?.identity
    if (retry) setState('retrying')
    try {
      const response = await fetch(`/api/presmium/history/${retry ? 'retry' : 'readiness'}`, {
        method: retry ? 'POST' : 'GET', cache: 'no-store', signal: controller.signal, redirect: 'error',
      })
      const result = await response.json()
      if (controller.signal.aborted) return
      if (!response.ok || result.ready !== true) return setState(result.shared ? 'shared' : 'failed')
      setState('ok')
      const source = workbench.state.authoring
      if (retry && identity && source?.identity === identity && source.dirty && !source.saving &&
        !source.composing && !source.recovering && !source.restored && source.error === 'history-unavailable') {
        void workbench.retryDocument()
      }
    } catch { if (!controller.signal.aborted) setState('failed') }
    finally { if (current.current === controller) current.current = undefined }
  }
  useEffect(() => {
    const recheck = () => void check()
    recheck()
    window.addEventListener('presmium:workspace-reconnected', recheck)
    return () => {
      window.removeEventListener('presmium:workspace-reconnected', recheck)
      current.current?.abort()
      current.current = undefined
    }
  }, [])
  useLayoutEffect(() => {
    const node = dialog.current
    if (!node || !paused) return
    node.showModal()
    return () => node.close()
  }, [paused])
  const download = () => {
    const content = workbench.state.authoring?.content
    if (!content) return
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' }))
    link.download = 'index.pmd'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
  }
  if (!paused) return null
  return <dialog ref={dialog} className="pm-startup pm-ui" role="alertdialog" aria-labelledby="pm-history-title"
    aria-describedby="pm-history-message" onCancel={event => event.preventDefault()}>
    <div className="pm-startup__content">
      <h1 id="pm-history-title" className="pm-startup__brand">{t.historyPaused}</h1>
      <p id="pm-history-message" className="pm-startup__status" aria-live="polite">{state === 'shared' ? t.historyShared : t.historyFailed}</p>
      <div className="pm-startup__actions">
        {hasDocument && <PmButton onClick={download}>{t.downloadDraft}</PmButton>}
        <PmButton variant="primary" disabled={state === 'retrying'} onClick={() => void check(true)}>
          {state === 'retrying' ? t.retryingHistory : t.retryHistory}
        </PmButton>
      </div>
    </div>
  </dialog>
}
