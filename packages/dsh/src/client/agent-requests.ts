import { selectedDocument } from '@lincyaw/workbench'
import type { AgentAnswer, Workbench } from '@lincyaw/workbench'
import type { AssistantSetup } from './assistant-setup.tsx'
import type { AssistantHandoff } from './assistant-handoff.ts'
import { mainViewAgentSession, postDocumentContext } from './document-context.ts'
import { CLIENT_MESSAGES } from './messages.ts'
import { createObservable } from './observable.ts'
import { isSamePath } from './paths.ts'

/**
 * Lets the workbench hand requests to the main view's agent session: the author's "Rewrite with AI" and comments, and
 * the repair of the selected document's diagnostics. Each is prompted on the session after its document context is
 * set, and the conversation is shown. Without a usable model nothing is sent: the conversation is shown, where the
 * composer offers to set one up, and the request answers with that in the author's terms.
 *
 * Drafts (the slash menu's animation request) go into the session's composer instead, for the author to finish and
 * send. Without a model the composer's takeover shows over the draft, which waits beneath it.
 */
export function registerAgentRequests(ctx: DshClientContext, workbench: Workbench, setup: AssistantSetup, openMaterials: (documentId?: string) => void) {
  const composer = createObservable<{ cwd?: string, input: DshSessionInput } | undefined>(undefined)
  // The workbench offers what only the AI can do (writing a document from source material) by the model's readiness.
  ctx.effect(() => {
    const tell = () => workbench.setAgentReadiness(setup.readiness.getSnapshot(), setup.openModels)
    tell()
    const off = setup.readiness.subscribe(tell)
    return () => { off(); workbench.setAgentReadiness('unknown') }
  }, 'presmium: tell the workbench whether the AI has a model')
  ctx.inject(['sessions', 'layout'], inner => inner.effect(() => {
    let active: DshSessionBinding | undefined
    let offRequests: (() => void) | undefined
    const update = () => {
      const row = mainViewAgentSession(inner.sessions.list.getSnapshot().byId)
      const binding = row && inner.sessions.binding(row.id)
      if (binding === active) return
      offRequests?.()
      offRequests = undefined
      active = binding
      if (!row || !binding) return
      const id = row.id
      const t = () => CLIENT_MESSAGES[workbench.state.locale]
      const prompt = async (document: string | null, text: string): Promise<AgentAnswer> => {
        const isCurrent = () => active === binding && inner.sessions.binding(id) === binding
          && mainViewAgentSession(inner.sessions.list.getSnapshot().byId)?.id === id
          && selectedDocument(workbench.state) === document
        if (document === null || !isCurrent()) throw new Error(t().repairStale)
        if (setup.readiness.getSnapshot() === 'missing') {
          inner.layout.selectPanel(null)
          throw new Error(t().needsModelRequest)
        }
        const response = await postDocumentContext(id, document)
        if (!response.ok) throw new Error(await response.text() || `HTTP ${response.status}`)
        if (!isCurrent()) throw new Error(t().repairStale)
        const submission = binding.session.beginSubmission({ mode: 'queue', text, attachments: [] })
        try {
          const result = await binding.session.prompt([{ type: 'text', text }], 'queue', undefined, submission.requestId)
          if (!result.ok) throw new Error(result.error.message)
          inner.layout.selectPanel(null)
          return { session: id, request: submission.requestId }
        } catch (error) {
          submission.abandon()
          throw error
        }
      }
      const offRepair = workbench.onRepairDiagnostics(async (diagnostics) => {
        const document = selectedDocument(workbench.state)
        if (diagnostics.some(diagnostic => diagnostic.document !== document)) throw new Error(t().repairStale)
        const text = `${t().repairRequest}\n${JSON.stringify(diagnostics.slice(0, 20))}`
        const answer = await prompt(document, text)
        workbench.telemetry.record('agent.ask', { 'presmium.document': document ?? undefined, 'presmium.ask.kind': 'repair', 'presmium.ask.text': text, 'presmium.outcome': 'sent', 'dsh.session.id': answer.session, 'dsh.request.id': answer.request })
      })
      const offAsk = workbench.onAgentRequest(request => prompt(selectedDocument(workbench.state), request.text))
      offRequests = () => { offRepair(); offAsk() }
    }
    const off = inner.sessions.list.subscribe(update)
    update()
    return () => { off(); offRequests?.() }
  }, 'presmium: hand the author\'s requests to the current session'))

  ctx.inject(['sessions', 'layout', 'conversation'], inner => inner.effect(() => {
    let offDrafts: (() => void) | undefined
    let active: DshSessionBinding | undefined
    const update = () => {
      const row = mainViewAgentSession(inner.sessions.list.getSnapshot().byId)
      const binding = row && inner.sessions.binding(row.id)
      if (binding === active && row?.cwd === composer.getSnapshot()?.cwd) return
      offDrafts?.()
      offDrafts = undefined
      composer.set(undefined)
      active = binding
      if (!row || !binding) return
      // Whatever the author wrote stays above the draft; a draft put here and not changed since is replaced by the next.
      let last: { kept: string, text: string } | undefined
      offDrafts = workbench.onAgentDraft(draft => {
        if (active !== binding || inner.sessions.binding(row.id) !== binding) throw new Error('no-conversation')
        const input = inner.conversation.input.for(binding.ctx)
        const { draft: current, phase } = input.state.getSnapshot()
        if (phase !== 'plain') throw new Error('no-conversation')
        const kept = last && current.trim() === (last.kept + last.text).trim() ? last.kept : current.trim() ? `${current.trimEnd()}\n` : ''
        const text = kept + draft.text
        last = { kept, text: draft.text }
        input.setDraft(text)
        inner.layout.selectPanel(null)
        // The composer takes the keyboard once the conversation is shown (under the takeover it stays where it was).
        // Focus brings back the caret the composer last held, which the draft does not move: the browser's selection
        // goes to the end of the focused editor, and the composer's editor follows it.
        const frame = (then: () => void) => requestAnimationFrame(() => requestAnimationFrame(then))
        if (setup.readiness.getSnapshot() !== 'missing') frame(() => {
          input.focus()
          frame(() => {
            const editor = document.activeElement
            if (!(editor instanceof HTMLElement) || !editor.isContentEditable || input.state.getSnapshot().draft !== text) return
            const selection = getSelection()
            selection?.selectAllChildren(editor)
            selection?.collapseToEnd()
          })
        })
      })
      composer.set({ cwd: row.cwd, input: inner.conversation.input.for(binding.ctx) })
    }
    const off = inner.sessions.list.subscribe(update)
    update()
    return () => { off(); offDrafts?.(); composer.set(undefined) }
  }, 'presmium: put the author\'s drafts in the current session\'s composer'))

  // The document and the retained Harness session arrive independently. Only the workspace's own
  // plain composer may take this intent, and user navigation cancels it even while Harness is starting.
  return (handoff: AssistantHandoff, signal: AbortSignal) => new Promise<void>(resolve => {
    const { intent, root, version, fingerprint } = handoff
    const finish = () => {
      offComposer(); offWorkbench()
      signal.removeEventListener('abort', finish)
      resolve()
    }
    const adopt = () => {
      const { authoring: source, document, agentReadiness, canAskAgent, diagnostics, isDiagnosticsUnavailable } = workbench.state
      if (signal.aborted || (version === undefined ? document !== undefined : !source?.content
        || source.identity !== JSON.stringify([root, source.content.id]) || source.version !== version || source.fingerprint !== fingerprint
        || source.loading || source.dirty || source.saving || source.error || source.restored || source.recovering || source.composing)) return finish()
      const ready = composer.getSnapshot()
      if (!ready?.cwd || !isSamePath(ready.cwd, root)) return
      if (intent.kind === 'materials' && (!canAskAgent || !agentReadiness || agentReadiness === 'unknown')) return
      if (intent.kind === 'repair' && !diagnostics && !isDiagnosticsUnavailable) return
      finish()
      if (ready.input.state.getSnapshot().phase !== 'plain') return
      switch (intent.kind) {
        case 'animation': workbench.draftAnimation(intent.place, intent.unit); break
        case 'comment': workbench.draftComment(intent.section, intent.threadId, intent.commentId, intent.quote); break
        case 'repair': workbench.draftDiagnostics(CLIENT_MESSAGES[workbench.state.locale].repairRequest); break
        case 'materials':
          if (agentReadiness === 'missing') setup.openModels()
          else if (workbench.client.addDocumentMaterials && !workbench.client.capabilities?.readOnly) openMaterials(intent.documentId)
          break
      }
    }
    const offComposer = composer.subscribe(adopt), offWorkbench = workbench.subscribe(adopt)
    signal.addEventListener('abort', finish, { once: true })
    adopt()
  })
}
