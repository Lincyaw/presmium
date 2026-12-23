import type { AssistantIntent, Workbench } from '@lincyaw/workbench'
import { offerAssistant, type AssistantHandoff } from './assistant-handoff.ts'
import { DESKTOP_MESSAGES } from './desktop-messages.ts'
import { assistantFragment, MODELS_FRAGMENT } from './launch-target.ts'
import { CLIENT_MESSAGES } from './messages.ts'

/** No token is persisted, logged or put in the editor's own address/history. */
async function startStudio(signal: AbortSignal): Promise<URL> {
  const response = await fetch('/api/presmium/assistant', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
    credentials: 'same-origin', cache: 'no-store', redirect: 'error', signal,
  })
  if (!response.ok) throw new Error('assistant-unavailable')
  const answer = await response.json()
  if (typeof answer?.url !== 'string') throw new Error('assistant-address')
  const url = new URL(answer.url)
  if (!['http:', 'https:'].includes(url.protocol) || !['127.0.0.1', '[::1]', 'localhost'].includes(url.hostname)
    || url.username || url.password || url.hash || !url.searchParams.get('token')) throw new Error('assistant-address')
  return url
}

/** Must run directly inside the click/key handler, before any asynchronous save or host request. */
export function desktopAssistant(workbench: Workbench) {
  let pending: Window | undefined
  return async function open(intent?: AssistantIntent) {
    const { locale, isDark, authoring, document: directory } = workbench.state
    const navigation = workbench.documentNavigationVersion
    const sameDocument = () => workbench.documentNavigationVersion === navigation
      && workbench.state.document === directory && workbench.state.authoring?.identity === authoring?.identity
    const t = DESKTOP_MESSAGES[locale], client = CLIENT_MESSAGES[locale]
    let popup: Window | null = null
    let navigated = false
    const controller = new AbortController()
    const cancel = () => controller.abort()
    const timer = window.setTimeout(cancel, 120_000)
    let message = t.blocked
    try {
      if (pending && !pending.closed) { pending.focus(); return }
      popup = window.open('about:blank', '_blank')
      if (!popup || popup === window || popup.closed) throw new Error('window-unavailable')
      pending = popup
      popup.opener = null
      const page = popup.document
      page.title = client.assistant
      page.documentElement.lang = locale
      page.documentElement.classList.toggle('dark', isDark)
      const style = document.querySelector<HTMLLinkElement>('link[rel="stylesheet"]')
      if (style) page.head.append(style.cloneNode())
      page.body.className = 'pm-startup pm-ui'
      const content = page.createElement('div'), close = page.createElement('button')
      content.className = 'pm-startup__content'
      close.className = 'pm-ui-button'
      close.textContent = client.close
      close.onclick = () => { cancel(); popup?.close() }
      content.append(t.starting, close)
      page.body.replaceChildren(content)
      popup.addEventListener('pagehide', cancel, { once: true })

      // A handoff opens the saved source in another client; never submit local drafts or leave this page.
      message = t.saveFirst
      if (intent?.kind !== 'models' && directory !== undefined) {
        if (!authoring?.identity || authoring.loading || authoring.restored || authoring.error || authoring.composing) throw new Error('source-unavailable')
        if (authoring.dirty || authoring.saving) await workbench.flushPendingEdits(controller.signal)
      }
      if (!sameDocument()) throw new Error('source-changed')
      const saved = workbench.state.authoring
      const current = () => {
        if (intent?.kind === 'models') return true
        const source = workbench.state.authoring
        return sameDocument() && (directory === undefined || Boolean(source?.content && source.version && source.version === saved?.version
          && source.fingerprint === saved.fingerprint && !source.loading && !source.dirty && !source.saving
          && !source.recovering && !source.error && !source.restored && !source.composing))
      }
      const section = intent?.kind === 'animation' ? intent.place.sectionId : intent?.kind === 'comment' ? intent.section : undefined
      const address = assistantFragment(workbench, section)
      let handoff: AssistantHandoff | undefined
      if (intent && intent.kind !== 'models') {
        const { root } = await workbench.client.readWorkbenchInfo()
        if (!root || directory !== undefined && saved?.identity !== JSON.stringify([root, saved?.content?.id])) throw new Error('source-changed')
        // On narrow screens Home may be visible with an older document still retained behind it.
        if (intent.kind === 'materials' && !intent.documentId) handoff = { root, address: '#presmium?assistant=1', intent }
        else if (saved?.version && saved.fingerprint && directory !== undefined) {
          handoff = { root, address, version: saved.version, fingerprint: saved.fingerprint, intent }
        } else throw new Error('source-unavailable')
      }
      if (!current()) throw new Error('source-changed')
      message = t.failed
      const studio = await startStudio(controller.signal)
      if (popup.closed || !sameDocument()) return
      if (!current()) {
        message = t.saveFirst
        throw new Error('source-changed')
      }
      controller.signal.throwIfAborted()
      const id = handoff && crypto.randomUUID()
      studio.hash = id ? `#presmium?assistant=1&handoff=${id}` : intent?.kind === 'models' ? MODELS_FRAGMENT : address
      popup.removeEventListener('pagehide', cancel)
      popup.location.replace(studio.href)
      navigated = true
      if (handoff && id) await offerAssistant(popup, studio.origin, id, handoff, current, controller.signal)
    } catch {
      if (!popup?.closed) workbench.tree.toast(message, 'danger', {
        label: client.contextRetry, run: () => void open(sameDocument() && workbench.state.authoring?.content === authoring?.content ? intent : undefined),
      })
    } finally {
      window.clearTimeout(timer)
      if (pending === popup) pending = undefined
      if (!navigated && popup && popup !== window && !popup.closed) popup.close()
    }
  }
}
