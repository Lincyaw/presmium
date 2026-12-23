import { failedRequest } from './assistant-setup.tsx'
import { ModelConnection } from './model-setup.tsx'
import { DraftSummary, MaterialAudience, scriptPage, useScriptCheck, useVisibleStage } from './WritingTask.tsx'
import { ChatContext } from './ChatContext.tsx'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { AgentActivityBar, AgentProgress, PmAgentActivity, PmInput, PmButton, PmIcon, PmIconButton, selectedDocument, useWorkbenchState } from '@lincyaw/workbench'
import { mainViewAgentSession, postDocumentContext } from './document-context.ts'
import { useClientMessages } from './messages.ts'
import type { RootLayoutOptions } from './studio-layout.tsx'
import type { LayoutActions } from './layout.ts'

type Props = Pick<RootLayoutOptions, 'workbench' | 'services' | 'latest' | 'newChat'> & {
  session?: { id: string, title?: string, updatedAt?: number, blank?: boolean }
  setup: RootLayoutOptions['assistant']
  actions: LayoutActions
  title?: string
  narrow: boolean
  visible: boolean
  history: boolean
  conversation: ReactNode
  reviewHost(node: HTMLDivElement | null): void
  sidebar: ReactNode
}

function renamingTime(timestamp: number | undefined, locale: string) {
  if (!timestamp) return
  const date = new Date(timestamp)
  if (!Number.isFinite(date.getTime())) return
  const today = date.toDateString() === new Date().toDateString()
  return { today, text: date.toLocaleString(locale, { ...(!today && { dateStyle: 'medium' }), timeStyle: 'short' }) }
}

/** The native views stay mounted for attachments, approvals, drafts and older turns. */
export function AssistantDock({ reviewHost, workbench, services: source, session, latest, setup, actions, newChat, title, narrow, visible, history, conversation, sidebar }: Props) {
  const services = useSyncExternalStore(source.subscribe, source.getSnapshot)
  const t = useClientMessages(workbench)
  const locale = useWorkbenchState(state => state.locale)
  const documentKey = useWorkbenchState(state => state.document)
  const turn = useWorkbenchState(state => state.agentTurn)
  const latestTurn = useSyncExternalStore(latest.subscribe, latest.getSnapshot)
  const readiness = useSyncExternalStore(setup.readiness.subscribe, setup.readiness.getSnapshot)
  const [view, show] = useState<'reply' | 'tasks' | 'context' | 'model' | 'full' | 'quiet'>('reply')
  const reviewing = useWorkbenchState(state => !!state.review && !state.review.running && state.review.changes.length > 0)
  const [renaming, rename] = useState<string>()
  const updated = renaming !== undefined && renamingTime(session?.updatedAt, locale)
  const [renameError, setRenameError] = useState(false)
  const [confirm, setConfirm] = useState<string>()
  const [archived, setArchived] = useState<string>()
  const [archiveError, setArchiveError] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<'notSent' | 'timeZoneIssue' | 'stopFailed'>()
  const [draft, setDraft] = useState('')
  const [sent, setSent] = useState<{ session: string, document: string | null, text: string, prompt: string, previous: ReturnType<typeof latest.getSnapshot> }>()
  const restored = useRef<{ document: string | null, text: string, input: DshSessionInput }>()
  const [collapsed, setCollapsed] = useState(false)
  useEffect(() => {
    setError(undefined)
    show(current => current === 'context' ? 'reply' : current)
  }, [documentKey])
  const input = useRef<HTMLTextAreaElement>(null)
  const previous = useRef<string | undefined>(undefined)
  const id = session?.id
  const running = turn === 'running'
  const script = useScriptCheck(workbench, id, documentKey)
  const material = useWorkbenchState(state => state.materialWriting)
  const writing = material && material.directory === documentKey && (!material.session || material.session === id) ? material : undefined
  const ready = useWorkbenchState(state => writing?.stage === 'accepted' && state.authoring?.content?.id === writing.id &&
    !state.authoring.dirty && state.authoring.version !== writing.version)
  const preparing = !!writing && ['read', 'organize', 'write'].includes(writing.stage)
  const materialBusy = preparing || (writing?.stage === 'sent' && running)
  const checking = !!script.check && (running || pending)
  const progress = materialBusy || checking
  const stage = useVisibleStage(materialBusy ? writing?.id : checking ? script.check?.section : undefined,
    materialBusy ? writing?.stage === 'read' ? 0 : writing?.stage === 'organize' ? 1 : 2 : script.check?.stage ?? 0)
  useEffect(() => {
    if (!pending && script.check && (turn === 'done' || turn === 'cancelled' || turn === 'failed')) script.reset()
  }, [pending, turn, script.check])
  const full = view === 'full' && !history
  const missing = readiness === 'missing'
  const sameDocument = !latestTurn || latestTurn.document === (documentKey ?? null)
  const outcome = sameDocument && latestTurn?.session === id ? latestTurn : undefined
  const question = sent && sent.session === id && sent.document === (documentKey ?? null) ? sent.text : ''
  const hasMessages = session?.blank === false || !!session?.title || !!outcome || !!question
  const reply = outcome?.reply

  useEffect(() => {
    setError(undefined)
    rename(undefined)
    setSent(undefined)
    setCollapsed(false)
    setConfirm(undefined)
    show(previous.current && (session?.title || session?.blank === false) ? 'full' : 'reply')
    if (!id || !services) return
    const binding = services.sessions.binding(id)
    if (!binding) return
    const editor = services.conversation.input.for(binding.ctx)
    if (input.current?.value && !editor.state.getSnapshot().draft && !previous.current) editor.setDraft(input.current.value)
    previous.current = id
    const sync = () => {
      const text = editor.state.getSnapshot().draft
      if (restored.current?.input === editor && restored.current.text !== text) restored.current = undefined
      setDraft(text)
    }
    sync()
    return editor.state.subscribe(sync)
  }, [id, services])
  useEffect(() => {
    if (!history || !visible) { setConfirm(undefined); rename(undefined) }
    if (running) show(current => current === 'full' || current === 'tasks' || current === 'context' || current === 'model' ? current : 'reply')
  }, [running, history, visible])
  useEffect(() => {
    if (visible && !history && !full && view !== 'context' && view !== 'model') input.current?.focus({ preventScroll: true })
  }, [visible, history, full, view])

  useEffect(() => {
    if (writing) { setCollapsed(false); show('reply') }
  }, [writing?.id, ready])

  const update = (text: string) => {
    setDraft(text)
    const binding = id && services?.sessions.binding(id)
    if (binding && services) services.conversation.input.for(binding.ctx).setDraft(text)
  }
  // Restore only the compact composer's own failed turn. A later draft always belongs to the author.
  useEffect(() => {
    const saved = restored.current
    if (saved && saved.document !== (documentKey ?? null)) {
      restored.current = undefined
      if (saved.input.state.getSnapshot().draft === saved.text) saved.input.setDraft('')
    }
    if (!id || !services || !sent || !question || !outcome?.connectionFailed || outcome === sent.previous) return
    const binding = services.sessions.binding(id)
    if (!binding) return
    const editor = services.conversation.input.for(binding.ctx)
    let active = true
    void failedRequest(id).then(request => {
      if (!active || request?.turn !== outcome.turn || request.text !== sent.prompt || latest.getSnapshot() !== outcome) return
      const state = editor.state.getSnapshot()
      if (state.draft || state.phase !== 'plain' || selectedDocument(workbench.state) !== sent.document) return
      restored.current = { document: sent.document, input: editor, text: question }
      editor.setDraft(question)
    }).catch(() => { /* The retry control remains available when the failure record is unavailable. */ })
    return () => { active = false }
  }, [id, services, documentKey, sent, question, outcome, latest, workbench])
  const kept = !!outcome?.connectionFailed && !!question && question === draft
  const select = (next: typeof view) => { actions.showDocumentTree(); show(next) }
  const saveTitle = async () => {
    const title = renaming?.trim()
    if (!id || !services || !title || pending) return
    setPending(true)
    setRenameError(false)
    try {
      const answer = await services.remote.session.rename({ sessionId: id, title })
      if (!answer.ok) throw new Error()
      rename(undefined)
    } catch { setRenameError(true) }
    finally { setPending(false) }
  }
  const archive = async (target: string, restore: boolean) => {
    if (!services || pending) return
    setPending(true)
    setArchiveError(false)
    try {
      const workspace = services.remote.workspace
      const answer = restore ? await workspace.unarchiveSession({ sessionId: target }) : await workspace.archiveSession({ sessionId: target })
      if (!answer.ok) throw new Error()
      setConfirm(undefined)
      rename(undefined)
      setArchived(restore ? undefined : target)
      if (!restore && mainViewAgentSession(services.sessions.list.getSnapshot().byId)?.id === target) await newChat()
    } catch { setArchiveError(true) }
    finally { setPending(false) }
  }
  const send = async (resend?: string) => {
    if (pending || (preparing && !running)) return
    const text = (resend ?? draft).trim()
    // The full composer owns slash-command arbitration. Never forward these as prompts.
    if (!running && !resend && /^\/(side|timeline)(?:\s|$)/.test(text)) {
      select('full')
      if (id && services) requestAnimationFrame(() => {
        const binding = services.sessions.binding(id)
        if (binding && mainViewAgentSession(services.sessions.list.getSnapshot().byId)?.id === id) services.conversation.input.for(binding.ctx).focus()
      })
      return
    }
    if (!running && missing) { setup.openModels(); return }
    if (!running && !text) return
    if (!id || !services) return
    setPending(true)
    setError(undefined)
    select('reply')
    setCollapsed(false)
    const current = () => mainViewAgentSession(services.sessions.list.getSnapshot().byId)?.id === id
    try {
      if (running) {
        if (!(await services.remote.session.cancel({ sessionId: id })).ok && current()) setError('stopFailed')
        return
      }
      const binding = services.sessions.binding(id)
      if (binding && services.conversation.input.for(binding.ctx).state.getSnapshot().phase !== 'plain') { select('full'); return }
      const document = selectedDocument(workbench.state)
      script.reset()
      if (writing) workbench.dismissMaterialWriting()
      const page = scriptPage(workbench.state, text, t)
      const prompt = page ? [text, await script.prepare(page)].join('\n') : text
      if (!current() || document !== selectedDocument(workbench.state)) return
      if (!binding || !(await postDocumentContext(id, document)).ok) throw new Error()
      if (!current() || document !== selectedDocument(workbench.state) || binding !== services.sessions.binding(id)) return
      const submission = binding.session.beginSubmission({ mode: 'queue', text: prompt, attachments: [] })
      try {
        const result = await binding.session.prompt([{ type: 'text', text: prompt }], 'queue', undefined, submission.requestId)
        if (!result.ok) {
          script.reset()
          submission.abandon()
          if (current()) setError(result.error.code === 'session/invalid-time-zone' ? 'timeZoneIssue' : 'notSent')
          return
        }
      } catch (cause) { submission.abandon(); throw cause }
      if (current()) {
        setSent({ session: id, document, text, prompt, previous: latestTurn })
        if (services.conversation.input.for(binding.ctx).state.getSnapshot().draft.trim() === text) update('')
      }
    } catch {
      if (!running) script.reset()
      if (current() && workbench.state.document === documentKey) setError(running ? 'stopFailed' : 'notSent')
    }
    finally { setPending(false) }
  }
  const failed = (sameDocument && turn === 'failed') || (error && error !== 'stopFailed')
  const retry = error ? draft.trim() : question
  const model = view === 'model'
  const context = view === 'context'
  const tasks = view === 'tasks'
  const connecting = !id || !services
  const supplement = writing && !writing.audience && writing.stage !== 'accepted' && !reviewing &&
    (preparing || (!failed && turn !== 'cancelled' && !missing))
  const card = tasks || (view === 'reply' && (ready || progress || supplement || connecting || running || failed || missing || outcome || (sameDocument && turn === 'cancelled')))
  return <aside className="pmw-dock" aria-label={t.conversation} hidden={!visible} onKeyDown={event => {
    if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
      event.stopPropagation()
      if (confirm) { setConfirm(undefined); return }
      if (renaming !== undefined) { rename(undefined); return }
      if (context || model) { show('reply'); return }
      if (history || full || card) select('quiet')
      else { actions.setConversationOpen(false); actions.showNarrowPane(workbench.state.document === undefined ? 'documents' : 'preview') }
    }
  }}>
    <div className="pm-ui-float pmw-dock__history" hidden={!history || !!confirm || renaming !== undefined}>
      <div className="pmw-dock__browser">{sidebar}</div>
      <div className="pmw-dock__line pmw-dock__footer">
        {archived ? <>
          <span>{t.archived}</span>
          <PmButton small variant="text" loading={pending} onClick={() => void archive(archived, true)}>{t.restore}</PmButton>
        </> : id && hasMessages && <>
          <PmIconButton small icon="edit" label={t.renameChat} disabled={running || pending} onClick={() => { setRenameError(false); rename(session?.title ?? '') }} />
          <PmButton small variant="text" disabled={running || pending} onClick={() => setConfirm(id)}>{t.archive}</PmButton>
        </>}
        <PmButton small icon="plus" onClick={() => { select('reply'); void newChat().catch(() => setError('notSent')) }}>{t.newConversation}</PmButton>
      </div>
      {archiveError && <span role="alert">{t.archiveFailed}</span>}
    </div>
    {history && id && !confirm && renaming !== undefined && <form className="pm-ui-float pmw-dock__card pmw-dock__context" aria-label={t.renameChat}
      onSubmit={event => { event.preventDefault(); void saveTitle() }}>
      <PmInput label={t.chatName} autoFocus value={renaming} disabled={pending} error={renameError ? t.renameFailed : undefined}
        onFocus={event => event.target.select()} onChange={event => { rename(event.target.value); setRenameError(false) }} />
      {updated && <span className="pmw-dock__question">{t.chatUpdated(updated.text, updated.today)}</span>}
      <div className="pmw-dock__line">
        <PmButton type="button" small variant="text" disabled={pending} onClick={() => { setArchiveError(false); setConfirm(id) }}>{t.archivePrompt}</PmButton>
        <span />
        <PmButton type="button" small disabled={pending} onClick={() => rename(undefined)}>{t.cancelChat}</PmButton>
        <PmButton type="submit" small variant="primary" disabled={!renaming.trim()} loading={pending}>{t.saveChat}</PmButton>
      </div>
    </form>}
    {history && confirm && <section className="pm-ui-float pmw-dock__card pmw-dock__confirm" role="alertdialog" aria-labelledby="pmw-archive-title" aria-describedby="pmw-archive-description">
      <strong id="pmw-archive-title" title={session?.title}>{t.archiveTitle(session?.title)}</strong>
      <div id="pmw-archive-description">{t.archiveHint}</div>
      {archiveError && <span role="alert">{t.archiveFailed}</span>}
      <div className="pmw-dock__line">
        <span />
        <PmButton small autoFocus disabled={pending} onClick={() => setConfirm(undefined)}>{t.cancelChat}</PmButton>
        <PmButton small variant="primary" loading={pending} onClick={() => void archive(confirm, false)}>{t.archiveAction}</PmButton>
      </div>
    </section>}
    <div className="pm-ui-float pmw-dock__thread" data-pmw-slot="main:conversation" hidden={!full}>{conversation}</div>
    {visible && !history && model && <ModelConnection workbench={workbench}
      manage={() => { show('reply'); setup.openModels() }} full={() => select('full')} close={() => show('reply')} />}
    {!history && context && <ChatContext key={documentKey} close={() => show('reply')} apply={text => {
      update([draft.trimEnd(), text, ''].filter((value, index) => value || index === 2).join('\n'))
      show('reply')
    }} />}
    {!history && card && (!reviewing || running || tasks || failed) && <section className="pm-ui-float pmw-dock__card" aria-live="polite">
      <div className="pmw-dock__line">
        {ready && !tasks ? <span>{t.draftReview}</span> : progress && !tasks
          ? <span>{(materialBusy ? t.materialProgress : t.scriptProgress)[stage]}</span>
          : connecting && !missing ? <span>{t.notReady}</span> : tasks || running ? <>
          {turn && turn !== 'idle' && (sameDocument || running) ? <AgentActivityBar compact={false} /> : <span>{t.noTasks}</span>}
        </> : failed || missing ? <>
          <PmIcon name="warning" />
          <span>{missing ? t.needsModelTitle : error ? t[error] : kept ? t.connectionKept : outcome?.connectionFailed ? t.connectionFailed : t.turnFailedTitle}</span>
          {!missing && !kept && retry && (narrow
            ? <PmIconButton small icon="refresh" label={t.retryTurn} loading={pending} onClick={() => void send(retry)} />
            : <PmButton small variant="text" loading={pending} onClick={() => void send(retry)}>{t.retryTurn}</PmButton>)}
          {(!error || missing) && (narrow
            ? <PmIconButton small icon="sliders" label={t.models} onClick={setup.openModels} />
            : <PmButton small variant="text" onClick={setup.openModels}>{t.models}</PmButton>)}
        </> : <span className="pmw-dock__question">{outcome?.outcome === 'cancelled' ? t.stopped : question || session?.title || t.viewReply}</span>}
        {!kept && <PmIconButton small icon="split" label={t.fullChat} onClick={() => select('full')} />}
        {(tasks || running || progress) && <PmIconButton small icon={collapsed ? 'plus' : 'minus'} label={collapsed ? t.expandProgress : t.collapseProgress} onClick={() => setCollapsed(value => !value)} />}
        <PmIconButton small icon="close" label={t.close} onClick={() => select('quiet')} />
      </div>
      {running && error === 'stopFailed' && <span role="alert">{t.stopFailed}</span>}
      {ready && !tasks ? <DraftSummary revise={() => {
        workbench.dismissMaterialWriting()
        select('quiet')
        input.current?.focus()
      }} open={() => {
        const first = workbench.state.authoring?.content?.sectionOrder[0]
        if (first) workbench.goToSection(first)
        workbench.dismissMaterialWriting()
        select('quiet')
        actions.setConversationOpen(false)
        actions.showNarrowPane('preview')
      }} /> : progress && !tasks ? !collapsed && <AgentProgress plan={{
        labels: materialBusy ? t.materialStages : narrow ? t.shortStages : t.scriptStages, stage,
      }} /> : (running || (tasks && sameDocument && turn && turn !== 'idle')) && !collapsed && <AgentProgress />}
      {!tasks && !ready && !progress && !running && !failed && outcome?.outcome === 'cancelled' && question && <div className="pmw-dock__line">
        <PmButton small icon="restore" variant="text" disabled={!!draft.trim()} onClick={() => update(question)}>{t.restoreQuestion}</PmButton>
        <PmButton small icon="refresh" loading={pending} onClick={() => void send(question)}>{t.retryTurn}</PmButton>
      </div>}
      {!tasks && !ready && !progress && !running && !failed && !missing && reply && <div className="pmw-dock__answer">{reply}</div>}
      {supplement && !tasks && !collapsed && <MaterialAudience key={writing.id} task={writing} />}
    </section>}
    <div className="pmw-dock__review" hidden={history || full || model || context || tasks} ref={reviewHost} />
    <div className="pm-ui-composer" hidden={full}>
      <PmIconButton small icon="sparkle" label={t.modelConnection} aria-expanded={model && !history} onClick={() => select(model && !history ? 'reply' : 'model')} />
      {running && view === 'quiet' && !history
        ? <button type="button" className="pm-ui-context" aria-label={t.expandProgress} onClick={() => { setCollapsed(false); select('reply') }}>
          <PmAgentActivity state="running" label={t.generating} />
        </button>
        : title && <button type="button" className="pm-ui-context" title={t.attachContext} aria-label={t.attachContext + ' · ' + title} aria-expanded={context && !history} onClick={() => select(context ? 'reply' : 'context')}><PmIcon name="document" /><span>{writing ? t.contextFiles : checking && narrow ? t.thisPage : title}</span></button>}
      <textarea ref={input} rows={1} value={pending && script.check ? '' : draft} readOnly={pending} aria-label={t.ask} placeholder={progress ? t.processing : writing || hasMessages ? t.followUp : t.ask}
        onChange={event => update(event.target.value)} onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && !running) { event.preventDefault(); void send() }
        }} />
      {narrow && <PmIconButton small icon="comment" label={t.fullChat} title={t.chatTools} onClick={() => select('full')} />}
      <div className="pm-ui-composer__modes">
        <PmIconButton small icon="comment" label={t.fullChat} title={t.chatTools} aria-pressed={!tasks && !history} onClick={() => select(tasks || history ? 'reply' : 'full')} />
        <PmIconButton small icon="tasks" label={t.tasks} aria-pressed={tasks && !history} onClick={() => select(tasks ? 'reply' : 'tasks')} />
      </div>
      <PmIconButton small icon="navigation" label={t.conversationHistory} aria-pressed={history} onClick={() => { setArchiveError(false); actions.toggleConversations() }} />
      <PmIconButton small className="pm-ui-icon-button--send" icon={running ? 'stop' : 'send'} label={running ? t.stop : t.send} loading={pending} disabled={(preparing && !running) || !!confirm || renaming !== undefined || (connecting && !missing)}
        onClick={() => { if (running || draft.trim() || missing) void send(); else input.current?.focus() }} />
    </div>
    {full && <PmButton small icon="merge-panels" onClick={() => select('reply')}>{t.conversation}</PmButton>}
  </aside>
}
