import { ModelConnection } from './model-setup.tsx'
import { ChatContext } from './ChatContext.tsx'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { AgentActivityBar, AgentProgress, PmButton, PmIcon, PmIconButton, selectedDocument, useWorkbenchState } from '@lincyaw/workbench'
import { mainViewAgentSession, postDocumentContext } from './document-context.ts'
import { useClientMessages } from './messages.ts'
import type { RootLayoutOptions } from './RootLayout.tsx'
import type { LayoutActions } from './layout.ts'

type Props = Pick<RootLayoutOptions, 'workbench' | 'services' | 'latest' | 'newChat'> & {
  session?: { id: string, title?: string, blank?: boolean }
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

/** The native views stay mounted for attachments, approvals, drafts and older turns. */
export function AssistantDock({ reviewHost, workbench, services: source, session, latest, setup, actions, newChat, title, narrow, visible, history, conversation, sidebar }: Props) {
  const services = useSyncExternalStore(source.subscribe, source.getSnapshot)
  const t = useClientMessages(workbench)
  const documentKey = useWorkbenchState(state => state.document)
  const turn = useWorkbenchState(state => state.agentTurn)
  const latestTurn = useSyncExternalStore(latest.subscribe, latest.getSnapshot)
  const readiness = useSyncExternalStore(setup.readiness.subscribe, setup.readiness.getSnapshot)
  const [view, show] = useState<'reply' | 'tasks' | 'context' | 'model' | 'full' | 'quiet'>('reply')
  const [confirm, setConfirm] = useState<string>()
  const [archived, setArchived] = useState<string>()
  const [archiveError, setArchiveError] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<'notSent' | 'timeZoneIssue' | 'stopFailed'>()
  const [draft, setDraft] = useState('')
  const [question, setQuestion] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  useEffect(() => {
    setError(undefined)
    show(current => current === 'context' ? 'reply' : current)
  }, [documentKey])
  const input = useRef<HTMLTextAreaElement>(null)
  const previous = useRef<string | undefined>(undefined)
  const id = session?.id
  const running = turn === 'running'
  const full = view === 'full' && !history
  const missing = readiness === 'missing'
  const sameDocument = !latestTurn || latestTurn.document === (documentKey ?? null)
  const outcome = sameDocument && latestTurn?.session === id ? latestTurn : undefined
  const hasMessages = session?.blank === false || !!session?.title || !!latestTurn || !!question
  const reply = outcome?.reply

  useEffect(() => {
    setError(undefined)
    setQuestion('')
    setCollapsed(false)
    setConfirm(undefined)
    show(previous.current && (session?.title || session?.blank === false) ? 'full' : 'reply')
    if (!id || !services) return
    const binding = services.sessions.binding(id)
    if (!binding) return
    const editor = services.conversation.input.for(binding.ctx)
    if (input.current?.value && !editor.state.getSnapshot().draft && !previous.current) editor.setDraft(input.current.value)
    previous.current = id
    const sync = () => setDraft(editor.state.getSnapshot().draft)
    sync()
    return editor.state.subscribe(sync)
  }, [id, services])
  useEffect(() => {
    if (!history || !visible) setConfirm(undefined)
    if (running) show(current => current === 'full' || current === 'tasks' || current === 'context' || current === 'model' ? current : 'reply')
  }, [running, history, visible])
  useEffect(() => {
    if (visible && !history && !full && view !== 'context' && view !== 'model') input.current?.focus({ preventScroll: true })
  }, [visible, history, full, view])

  const update = (text: string) => {
    setDraft(text)
    const binding = id && services?.sessions.binding(id)
    if (binding && services) services.conversation.input.for(binding.ctx).setDraft(text)
  }
  const select = (next: typeof view) => { actions.showDocumentTree(); show(next) }
  const archive = async (target: string, restore: boolean) => {
    if (!services || pending) return
    setPending(true)
    setArchiveError(false)
    try {
      const workspace = services.remote.workspace
      const answer = restore ? await workspace.unarchiveSession({ sessionId: target }) : await workspace.archiveSession({ sessionId: target })
      if (!answer.ok) throw new Error()
      setConfirm(undefined)
      setArchived(restore ? undefined : target)
      if (!restore && mainViewAgentSession(services.sessions.list.getSnapshot().byId)?.id === target) await newChat()
    } catch { setArchiveError(true) }
    finally { setPending(false) }
  }
  const send = async (resend?: string) => {
    if (pending) return
    const text = (resend ?? draft).trim()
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
      if (!binding || !(await postDocumentContext(id, document)).ok) throw new Error()
      if (!current() || document !== selectedDocument(workbench.state) || binding !== services.sessions.binding(id)) return
      const submission = binding.session.beginSubmission({ mode: 'queue', text, attachments: [] })
      try {
        const result = await binding.session.prompt([{ type: 'text', text }], 'queue', undefined, submission.requestId)
        if (!result.ok) {
          submission.abandon()
          if (current()) setError(result.error.code === 'session/invalid-time-zone' ? 'timeZoneIssue' : 'notSent')
          return
        }
      } catch (cause) { submission.abandon(); throw cause }
      if (current()) {
        setQuestion(text)
        if (services.conversation.input.for(binding.ctx).state.getSnapshot().draft.trim() === text) update('')
      }
    } catch { if (current()) setError(running ? 'stopFailed' : 'notSent') }
    finally { setPending(false) }
  }
  const failed = (sameDocument && turn === 'failed') || (error && error !== 'stopFailed')
  const retry = error ? draft.trim() : question
  const model = view === 'model'
  const context = view === 'context'
  const tasks = view === 'tasks'
  const connecting = !id || !services
  const card = tasks || (view === 'reply' && (connecting || running || failed || missing || outcome || (sameDocument && turn === 'cancelled')))
  return <aside className="pmw-dock" aria-label={t.conversation} hidden={!visible} onKeyDown={event => {
    if (event.key === 'Escape' && !event.nativeEvent.isComposing) {
      event.stopPropagation()
      if (confirm) { setConfirm(undefined); return }
      if (context || model) { show('reply'); return }
      if (history || full || card) select('quiet')
      else { actions.setConversationOpen(false); actions.showNarrowPane(workbench.state.document === undefined ? 'documents' : 'preview') }
    }
  }}>
    <div className="pm-ui-float pmw-dock__history" hidden={!history || !!confirm}>
      <div className="pmw-dock__browser">{sidebar}</div>
      <div className="pmw-dock__line pmw-dock__footer">
        {archived ? <>
          <span>{t.archived}</span>
          <PmButton small variant="text" loading={pending} onClick={() => void archive(archived, true)}>{t.restore}</PmButton>
        </> : id && hasMessages && <PmButton small variant="text" disabled={running || pending} onClick={() => setConfirm(id)}>{t.archive}</PmButton>}
        <PmButton small icon="plus" onClick={() => { select('reply'); void newChat().catch(() => setError('notSent')) }}>{t.newConversation}</PmButton>
      </div>
      {archiveError && <span role="alert">{t.archiveFailed}</span>}
    </div>
    {history && confirm && <section className="pm-ui-float pmw-dock__card" role="alertdialog" aria-label={t.archiveTitle}>
      <strong>{t.archiveTitle}</strong>
      {session?.title && <div className="pmw-dock__question">{session.title}</div>}
      <div className="pmw-dock__answer">{t.archiveHint}</div>
      {archiveError && <span role="alert">{t.archiveFailed}</span>}
      <div className="pmw-dock__line">
        <span />
        <PmButton small autoFocus disabled={pending} onClick={() => setConfirm(undefined)}>{t.cancelChat}</PmButton>
        <PmButton small variant="primary" loading={pending} onClick={() => void archive(confirm, false)}>{t.archive}</PmButton>
      </div>
    </section>}
    <div className="pm-ui-float pmw-dock__thread" data-pmw-slot="main:conversation" hidden={!full}>{conversation}</div>
    {visible && !history && model && <ModelConnection workbench={workbench}
      manage={() => { show('reply'); setup.openModels() }} full={() => select('full')} close={() => show('reply')} />}
    {!history && context && <ChatContext key={documentKey} close={() => show('reply')} apply={text => {
      update([draft.trimEnd(), text, ''].filter((value, index) => value || index === 2).join('\n'))
      show('reply')
    }} />}
    {!history && card && <section className="pm-ui-float pmw-dock__card" aria-live="polite">
      <div className="pmw-dock__line">
        {connecting && !missing ? <span>{t.notReady}</span> : tasks || running ? <>
          {turn && turn !== 'idle' && (sameDocument || running) ? <AgentActivityBar compact={false} /> : <span>{t.noTasks}</span>}
        </> : failed || missing ? <>
          <PmIcon name="warning" />
          <span>{missing ? t.needsModelTitle : error ? t[error] : outcome?.connectionFailed ? t.connectionFailed : t.turnFailedTitle}</span>
          {!missing && retry && (narrow
            ? <PmIconButton small icon="refresh" label={t.retryTurn} loading={pending} onClick={() => void send(retry)} />
            : <PmButton small variant="text" loading={pending} onClick={() => void send(retry)}>{t.retryTurn}</PmButton>)}
          {(!error || missing) && (narrow
            ? <PmIconButton small icon="sliders" label={t.models} onClick={setup.openModels} />
            : <PmButton small variant="text" onClick={setup.openModels}>{t.models}</PmButton>)}
        </> : <span className="pmw-dock__question">{outcome?.outcome === 'cancelled' ? t.stopped : question || session?.title || t.viewReply}</span>}
        <PmIconButton small icon="split" label={t.fullChat} onClick={() => select('full')} />
        {(tasks || running) && <PmIconButton small icon={collapsed ? 'plus' : 'minus'} label={collapsed ? t.expandProgress : t.collapseProgress} onClick={() => setCollapsed(value => !value)} />}
        <PmIconButton small icon="close" label={t.close} onClick={() => select('quiet')} />
      </div>
      {running && error === 'stopFailed' && <span role="alert">{t.stopFailed}</span>}
      {(running || (tasks && sameDocument && turn && turn !== 'idle')) && !collapsed && <AgentProgress />}
      {!tasks && !running && !failed && outcome?.outcome === 'cancelled' && question && <div className="pmw-dock__line">
        <PmButton small icon="restore" variant="text" disabled={!!draft.trim()} onClick={() => update(question)}>{t.restoreQuestion}</PmButton>
        <PmButton small icon="refresh" loading={pending} onClick={() => void send(question)}>{t.retryTurn}</PmButton>
      </div>}
      {!tasks && !running && !failed && !missing && reply && <div className="pmw-dock__answer">{reply}</div>}
    </section>}
    <div className="pmw-dock__review" ref={reviewHost} />
    <div className="pm-ui-composer" hidden={full}>
      <PmIconButton small icon="sparkle" label={t.modelConnection} aria-expanded={model && !history} onClick={() => select(model && !history ? 'reply' : 'model')} />
      {title && <button type="button" className="pm-ui-context" title={t.attachContext} aria-label={t.attachContext + ' · ' + title} aria-expanded={context && !history} onClick={() => select(context ? 'reply' : 'context')}><PmIcon name="document" /><span>{title}</span></button>}
      <textarea ref={input} rows={1} value={draft} readOnly={pending} aria-label={t.ask} placeholder={hasMessages ? t.followUp : t.ask}
        onChange={event => update(event.target.value)} onKeyDown={event => {
          if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing && !running) { event.preventDefault(); void send() }
        }} />
      <div className="pm-ui-composer__modes">
        <PmIconButton small icon="comment" label={t.fullChat} aria-pressed={!tasks && !history} onClick={() => select(tasks || history ? 'reply' : 'full')} />
        <PmIconButton small icon="tasks" label={t.tasks} aria-pressed={tasks && !history} onClick={() => select(tasks ? 'reply' : 'tasks')} />
      </div>
      <PmIconButton small icon="navigation" label={t.conversationHistory} aria-pressed={history} onClick={() => { setArchiveError(false); actions.toggleConversations() }} />
      <PmIconButton small className="pm-ui-icon-button--send" icon={running ? 'stop' : 'send'} label={running ? t.stop : t.send} loading={pending} disabled={!!confirm || (connecting && !missing)}
        onClick={() => { if (running || draft.trim() || missing) void send(); else input.current?.focus() }} />
    </div>
    {full && <PmButton small icon="merge-panels" onClick={() => select('reply')}>{t.conversation}</PmButton>}
  </aside>
}
