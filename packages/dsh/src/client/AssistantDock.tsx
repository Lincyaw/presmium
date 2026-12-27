import { failedRequest } from './assistant-setup.tsx'
import { ModelConnection } from './model-setup.tsx'
import { DraftSummary, MaterialAudience, scriptPage, useScriptCheck, useVisibleStage } from './WritingTask.tsx'
import { ChatContext } from './ChatContext.tsx'
import { createPortal } from 'react-dom'
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { AgentActivityBar, AgentProgress, PmAgentActivity, PmEmpty, PmInput, PmButton, PmIcon, PmIconButton, PmMenu, PmTabs, selectedDocument, useWorkbenchState } from '@lincyaw/workbench'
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
  composerHost: HTMLElement | null
  onExpand(expanded: boolean): void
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
export function AssistantDock({ composerHost, onExpand, reviewHost, workbench, services: source, session, latest, setup, actions, newChat, title, narrow, visible, history, conversation, sidebar }: Props) {
  const services = useSyncExternalStore(source.subscribe, source.getSnapshot)
  const t = useClientMessages(workbench)
  const locale = useWorkbenchState(state => state.locale)
  const documentKey = useWorkbenchState(state => state.document)
  const turn = useWorkbenchState(state => state.agentTurn)
  const latestTurn = useSyncExternalStore(latest.subscribe, latest.getSnapshot)
  const readiness = useSyncExternalStore(setup.readiness.subscribe, setup.readiness.getSnapshot)
  const [view, show] = useState<'reply' | 'tasks' | 'context' | 'model' | 'full' | 'tools' | 'quiet'>('reply')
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
  const [sent, setSent] = useState<{ session: string, document: string | null, text: string, prompt: string, revision?: number, previous: ReturnType<typeof latest.getSnapshot> }>()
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
  const tools = view === 'tools'
  const full = (view === 'full' || tools) && !history
  const expanded = history || full
  useLayoutEffect(() => onExpand(visible && expanded), [visible, expanded, onExpand])
  const missing = readiness === 'missing'
  const sameDocument = !latestTurn || latestTurn.document === (documentKey ?? null)
  const outcome = sameDocument && latestTurn?.session === id ? latestTurn : undefined
  const question = sent && sent.session === id && sent.document === (documentKey ?? null) ? sent.text : ''
  const hasMessages = session?.blank === false || !!session?.title || !!outcome || !!question
  // An answer with no document edit belongs in the conversation, formatted by the message renderer.
  useEffect(() => {
    if (sent && outcome?.reply && outcome !== sent.previous && sent.session === outcome.session
      && sent.document === outcome.document && sent.revision === workbench.state.pageStreamRevision) {
      show(current => current === 'reply' ? 'full' : current)
    }
  }, [sent, outcome, workbench])

  useEffect(() => {
    setError(undefined)
    rename(undefined)
    setSent(undefined)
    setCollapsed(false)
    setConfirm(undefined)
    const existing = previous.current && (session?.title || session?.blank === false)
    show(current => existing || current === 'full' ? 'full' : 'reply')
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
    if (running) show(current => current === 'full' || current === 'tools' || current === 'tasks' || current === 'context' || current === 'model' ? current : 'reply')
  }, [running, history, visible])
  useEffect(() => {
    if (visible && !history && !tools && view !== 'context' && view !== 'model') input.current?.focus({ preventScroll: true })
  }, [visible, history, tools, view, composerHost])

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
      select('tools')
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
    if (!full) select('reply')
    setCollapsed(false)
    const current = () => mainViewAgentSession(services.sessions.list.getSnapshot().byId)?.id === id
    try {
      if (running) {
        if (!(await services.remote.session.cancel({ sessionId: id })).ok && current()) setError('stopFailed')
        return
      }
      const binding = services.sessions.binding(id)
      if (binding && services.conversation.input.for(binding.ctx).state.getSnapshot().phase !== 'plain') { select('tools'); return }
      const document = selectedDocument(workbench.state)
      script.reset()
      if (writing) workbench.dismissMaterialWriting()
      const page = scriptPage(workbench.state, text, t)
      const prompt = page ? [text, await script.prepare(page)].join('\n') : text
      if (!current() || document !== selectedDocument(workbench.state)) return
      if (!binding || !(await postDocumentContext(id, document)).ok) throw new Error()
      if (!current() || document !== selectedDocument(workbench.state) || binding !== services.sessions.binding(id)) return
      const revision = workbench.state.pageStreamRevision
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
        setSent({ session: id, document, text, prompt, revision, previous: latestTurn })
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
  const card = tasks || (view === 'reply' && (ready || progress || supplement || connecting || failed || missing || (sameDocument && turn === 'cancelled')))
  const drawing = useWorkbenchState(state => !!state.authoring?.identity && !!state.pageStreams?.has(state.authoring.identity))
  const placeholder = progress ? t.processing : running ? t.generating : drawing ? t.refine : writing || hasMessages ? t.followUp : title ? t.describe : t.ask
  const empty = full && !tools && title && !hasMessages && !running && !failed && readiness === 'ready'
  const inline = !expanded && composerHost
  const controls = <div className="pmw-dock__controls" hidden={!visible || history || tools}>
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
      {supplement && !tasks && !collapsed && <MaterialAudience key={writing.id} task={writing} />}
    </section>}
    <div className="pmw-dock__review" hidden={history || full || model || context || tasks} ref={reviewHost} />
    <div className="pm-ui-composer" data-variant="document">
      <PmMenu icon="sparkle" label={t.options} placement="above-start" items={[
        { id: 'tools', icon: 'sliders', label: t.chatTools },
        { id: 'history', icon: 'navigation', label: t.conversationHistory },
        { id: 'tasks', icon: 'tasks', label: t.tasks },
        { id: 'context', icon: 'document', label: t.attachContext, disabled: !title },
        { id: 'model', icon: 'sliders', label: t.modelConnection },
      ]} onSelect={key => {
        if (key === 'history') { setArchiveError(false); actions.toggleConversations() }
        else if (key === 'tools' || key === 'tasks' || key === 'context' || key === 'model') select(view === key && !history ? 'reply' : key)
      }} />
      {running && !tasks && !progress && !history && !full && <button type="button" className="pm-ui-context" aria-label={t.expandProgress} onClick={() => { setCollapsed(false); select('tasks') }}>
        <PmAgentActivity state="running" label={t.generating} />
      </button>}
      <textarea ref={input} rows={1} value={pending && script.check ? '' : draft} readOnly={pending} aria-label={t.ask} placeholder={placeholder}
        onChange={event => update(event.target.value)} onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && !running) { event.preventDefault(); void send() }
        }} />
      {!expanded && <PmIconButton small icon="comment" label={t.fullChat} onClick={() => select('full')} />}
      <PmIconButton small className="pm-ui-icon-button--send" icon={running ? 'stop' : 'send'} label={running ? t.stop : t.send} loading={pending} disabled={(preparing && !running) || !!confirm || renaming !== undefined || (connecting && !missing)}
        onClick={() => { if (running || draft.trim() || missing) void send(); else input.current?.focus() }} />
    </div>
  </div>
  const dismiss = () => { actions.setConversationOpen(false); actions.showNarrowPane(documentKey === undefined ? 'documents' : 'preview') }
  return <aside className="pmw-dock" aria-label={t.conversation} hidden={!visible || !!inline}
    data-expanded={expanded || undefined} data-tools={tools || undefined} onKeyDown={event => {
      if (event.key !== 'Escape' || event.nativeEvent.isComposing || event.defaultPrevented) return
      event.stopPropagation()
      if (confirm) setConfirm(undefined)
      else if (renaming !== undefined) rename(undefined)
      else if (history || tools) select('full')
      else if (context || model || full || card) select('quiet')
      else dismiss()
    }}>
    {expanded && <div className="pmw-rail__header">
      <PmTabs variant="dock" label={t.conversation} value={history ? 'history' : 'chat'} tabs={[
        { value: 'chat', label: t.conversation }, { value: 'history', label: t.conversationHistory },
      ]} onValueChange={key => { if (key === 'chat') select('full'); else actions.showHistory() }} />
      <PmIconButton small icon="plus" label={t.newConversation} disabled={pending || running}
        onClick={() => { select('full'); void newChat().catch(() => setError('notSent')) }} />
      <PmIconButton small icon="merge-panels" label={t.collapseChat} onClick={() => select('quiet')} />
      <PmIconButton small icon="close" label={t.hideConversation} onClick={dismiss} />
    </div>}
    <div className="pmw-dock__history" hidden={!history || !!confirm || renaming !== undefined}>
      <div className="pmw-dock__browser">{sidebar}</div>
      <div className="pmw-dock__line pmw-dock__footer">
        {archived ? <>
          <span>{t.archived}</span>
          <PmButton small variant="text" loading={pending} onClick={() => void archive(archived, true)}>{t.restore}</PmButton>
        </> : id && hasMessages && <>
          <PmIconButton small icon="edit" label={t.renameChat} disabled={running || pending} onClick={() => { setRenameError(false); rename(session?.title ?? '') }} />
          <PmButton small variant="text" disabled={running || pending} onClick={() => setConfirm(id)}>{t.archive}</PmButton>
        </>}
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
    {empty && <div className="pmw-dock__empty"><PmEmpty icon="sparkle">{t.chatHint}</PmEmpty></div>}
    <div className="pmw-dock__thread" data-pmw-slot="main:conversation" hidden={!full || !!empty}>{conversation}</div>
    {tools && !history && <PmButton small icon="arrow-left" variant="text" onClick={() => select('full')}>{t.backToChat}</PmButton>}
    {inline ? createPortal(controls, inline) : controls}
  </aside>
}
