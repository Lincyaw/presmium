import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { DOCUMENT_BRANCH_NAME_LIMIT, DOCUMENT_ENTRY, hasRole } from '@lincyaw/kernel'
import type { HistoryRevision } from '@lincyaw/kernel'
import { PmBadge, PmButton, PmDialog, PmEmpty, PmIcon, PmIconButton, PmInput, PmNotice, PmSelect } from '../components.tsx'
import type { IconName } from '@lincyaw/design'
import { useMessages, useWorkbench, useWorkbenchState } from '../context.tsx'
import { failureReason, timeAgo } from '../messages.ts'
import { VersionPreview } from './VersionPreview.tsx'
import { isAgentChanging } from '../workbench-state.ts'

/** A host-owned operation on a version, such as restoring an entire saved snapshot. This never replaces selective undo. */
export interface HistoryRevisionAction {
  label: string
  icon?: IconName
  onSelect(revision: HistoryRevision): void
  disabled?: boolean | ((revision: HistoryRevision) => boolean)
  /** The revision whose operation the host is performing. Other history actions wait for it. */
  pendingRevision?: string
}

export interface HistoryPanelProps {
  actionHost?: HTMLElement | null
  onClose?(): void
  revisionAction?: HistoryRevisionAction
}

function BranchBar({ disabled, from, onCreate, onClose }: {
  disabled: boolean, from?: HistoryRevision, onCreate(revision?: HistoryRevision): void, onClose?(): void
}) {
  const workbench = useWorkbench(), t = useMessages()
  const locale = useWorkbenchState(state => state.locale)
  const branches = useWorkbenchState(state => state.history?.branches)
  const [name, setName] = useState('')
  const [error, setError] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  const [creating, setCreating] = useState(false)
  const start = creating || Boolean(from)
  useEffect(() => {
    if (!start) return
    let n = 1
    while (branches?.names.includes(t.defaultBranch(n))) n++
    setName(t.defaultBranch(n))
    setError(undefined)
    const frame = requestAnimationFrame(() => { input.current?.focus(); input.current?.select() })
    return () => cancelAnimationFrame(frame)
  }, [start, from?.id])
  if (!branches) return null
  const cancel = () => { setCreating(false); onCreate(); setError(undefined) }
  const switchTo = async (value: string, base?: string) => {
    setError(undefined)
    if (await workbench.checkoutBranch(value, base)) {
      cancel()
      onClose?.()
    } else setError(workbench.getState().historyFailure ?? 'history-checkout-blocked')
  }
  const duplicate = branches.names.includes(name.trim())
  return <div className="pmw-branches">
    {start ? <form onSubmit={event => {
      event.preventDefault()
      if (!disabled && !duplicate && name.trim()) void switchTo(name.trim(), from?.id ?? 'current')
    }} onKeyDown={event => {
      if (event.key === 'Escape' && !event.nativeEvent.isComposing && !disabled) { event.preventDefault(); cancel() }
    }}>
      <PmInput ref={input} label={from ? t.branchFrom(new Date(from.date).toLocaleString(locale)) : t.newBranch}
        prefixIcon="branch" maxLength={DOCUMENT_BRANCH_NAME_LIMIT} value={name} disabled={disabled} placeholder={t.branchName}
        onChange={e => { setName(e.target.value); setError(undefined) }} error={duplicate ? t.historyFailureReasons['history-branch-exists'] : undefined} />
      <div className="pmw-branches__actions">
        <PmButton small variant="ghost" disabled={disabled} onClick={cancel}>{t.cancel}</PmButton>
        <PmButton small type="submit" variant="primary" disabled={disabled || !name.trim() || duplicate}>{t.startBranch}</PmButton>
      </div>
    </form> : <div className="pmw-branches__switch">
      <PmIcon name="branch" />
      <PmSelect labelHidden label={t.documentBranch} value={branches.active} disabled={disabled} onChange={e => void switchTo(e.target.value)}>
        {branches.names.map(value => <option key={value} value={value}>{value}</option>)}
      </PmSelect>
      <PmIconButton small icon="plus" label={t.newBranch} disabled={disabled} onClick={() => setCreating(true)} />
    </div>}
    {error && <PmNotice tone="danger">{t.historyFailureReasons[error] ?? t.historyFailed(failureReason(t, error))}</PmNotice>}
  </div>
}

/** The document's versions, newest first: who changed what and when, with selective undo and optional host operations. */
export function HistoryPanel({ onClose, revisionAction, actionHost }: HistoryPanelProps) {
  const t = useMessages()
  const timeline = useRef<HTMLElement>(null)
  const workbench = useWorkbench()
  const history = useWorkbenchState(state => state.history)
  const outside = useWorkbenchState(state => state.outside)
  const source = useWorkbenchState(state => state.authoring)
  const stateBusy = useWorkbenchState(state => state.isHistoryBusy || state.isHistoryPreparing)
  const agentBusy = useWorkbenchState(isAgentChanging)
  const busy = stateBusy || agentBusy || revisionAction?.pendingRevision !== undefined || Boolean(source?.recovering)
  const readOnly = workbench.client.capabilities?.readOnly === true
  const locale = useWorkbenchState(state => state.locale)
  const memberId = useWorkbenchState(state => state.authoring?.member?.id)
  const drafts = source?.recoveryDrafts ?? []
  const [selected, select] = useState<{ token: string, identity: string, version?: string }>()
  const candidate = selected && selected.identity === source?.identity && selected.version === source.version
    ? drafts.find(item => item.token === selected.token) : undefined
  const draftBusy = busy || readOnly || Boolean(source?.member && !hasRole(source.member, 'editor'))
    || !source?.identity || Boolean(source.loading || source.saving || source.composing || source.recovering)
  const directory = useWorkbenchState(state => state.document)
  const [preview, setPreview] = useState(() => history?.revisions.find(item => !item.reverts)?.id)
  // Remember a short excerpt only after the user has inspected that version. No background history reads.
  const [excerpts, setExcerpts] = useState<Record<string, string>>({})
  const remember = useCallback((id: string, text: string) => {
    setExcerpts(current => current[id] === text ? current : { ...current, [id]: text })
  }, [])
  const revisions = history?.revisions ?? []
  const [branchFrom, setBranchFrom] = useState<HistoryRevision>()
  const [selectedFile, setSelectedFile] = useState<string>()
  const [mode, setMode] = useState('changes')
  const show = (id: string) => { setBranchFrom(undefined); setSelectedFile(undefined); setPreview(id) }
  const showFile = (path: string) => { setSelectedFile(path); setMode('source') }
  // Undoing and redoing are not versions of their own: they mark the change they act on.
  const changes = revisions.filter(revision => !revision.reverts)
  const viewing = changes.find(item => item.id === preview) ?? changes[0]
  const day = (date: string) => new Date(date).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' })
  const who = (revision: HistoryRevision) => (revision.origin.kind === 'agent' ? t.byAi : revision.origin.kind === 'document' ? t.byDocument : revision.origin.member?.id && revision.origin.member.id !== memberId ? revision.author : t.byYou)
  const inEditor = Boolean(onClose)
  useEffect(() => {
    const list = timeline.current
    if (inEditor && list) (list.querySelector<HTMLButtonElement>('.pmw-version--open[aria-current]') ?? list).focus({ preventScroll: true })
  }, [inEditor])
  const branchDisabled = draftBusy || Boolean(history?.loading || source?.restored || source?.error)
  const branchAction: HistoryRevisionAction | undefined = history?.branches && viewing?.id !== history.branches.head
    ? { label: t.checkoutVersion, icon: 'branch', disabled: branchDisabled, onSelect: setBranchFrom } : undefined
  const list = (
    <section ref={timeline} tabIndex={-1} className="pmw-pane pmw-history-list" aria-label={t.versionHistory}>
      {history?.branches ? <BranchBar disabled={branchDisabled} from={branchFrom} onCreate={setBranchFrom} onClose={onClose} />
        : <div className="pmw-timeline__title"><PmIcon name="versions" />{t.versionHistory}</div>}
      {outside && outside.length > 0 && (
        <PmNotice tone="warn" action={<PmButton small disabled={busy} onClick={() => void workbench.recordOutsideChanges()}>{t.recordOutside}</PmButton>}>
          {t.outside(outside.length)}
        </PmNotice>
      )}
      {source?.recoveryReadFailure && <PmNotice tone="warn">{t.documentDraftUnreadable}</PmNotice>}
      {source?.recoveryChanged && <PmNotice tone="accent">{t.documentDraftChanged}</PmNotice>}
      {drafts.length > 0 && <section className="pmw-history-group" aria-labelledby="pmw-history-drafts">
        <header className="pmw-history-group__header">
          <h3 id="pmw-history-drafts" className="pmw-pane__title">{t.documentDrafts} <PmBadge>{drafts.length}</PmBadge></h3>
          {drafts.length > 1 && <PmButton small disabled={draftBusy} onClick={() => { if (source?.identity) workbench.forgetDocumentDrafts(drafts, source.identity) }}>{t.documentDraftDiscardAll}</PmButton>}
        </header>
        <ol className="pmw-versions">
          {drafts.map((draft, index) => <li key={JSON.stringify([draft.id, draft.revision, draft.token])} className="pmw-version">
            <span className="pmw-version__icon" aria-hidden="true"><PmIcon name="edit" /></span>
            <div className="pmw-version__body">
              <p className="pmw-version__summary">{t.documentDraftName(index + 1)}</p>
              <p className="pmw-version__meta">
                <span>{t.unsaved}</span><span>·</span>
                <time dateTime={new Date(draft.updatedAt).toISOString()} title={new Date(draft.updatedAt).toLocaleString(locale)}>{timeAgo(new Date(draft.updatedAt).toISOString(), locale)}</time>
              </p>
            </div>
            <div className="pmw-version__actions">
              <PmButton small disabled={draftBusy} onClick={() => { if (source?.identity) select({ token: draft.token, identity: source.identity, version: source.version }) }}>{t.documentDraftRestore}</PmButton>
              <PmButton small disabled={draftBusy} onClick={() => { if (source?.identity) workbench.forgetDocumentDrafts([draft], source.identity) }}>{t.narrationDiscard}</PmButton>
            </div>
          </li>)}
        </ol>
      </section>}
      {selected && <PmDialog open compact label={t.draftReview} closeLabel={t.close} onClose={() => select(undefined)}
        footer={<>
          <PmButton onClick={() => select(undefined)}>{candidate ? t.draftKeep : t.close}</PmButton>
          {candidate && <PmButton variant="primary" disabled={draftBusy} onClick={() => {
            select(undefined)
            void workbench.recoverDocumentDraft(candidate, selected.identity)
          }}>{t.documentDraftRestore}</PmButton>}
        </>}>
        {!candidate ? <PmNotice tone="warn">{t.documentDraftChanged}</PmNotice> : <div className="pmw-operation">
          {candidate.preview ? <>
            <div className="pm-ui-account-row"><PmIcon name="history" /><span>{t.draftSaved}<span className="pm-ui-card__hint">{candidate.preview.saved || '—'}</span></span></div>
            <div className="pm-ui-account-row" data-current><PmIcon name="edit" /><span>{t.documentDrafts} · {timeAgo(new Date(candidate.updatedAt).toISOString(), locale)}<span className="pm-ui-card__hint">{candidate.preview.local || '—'}</span></span></div>
          </> : <p>{t.draftNonText}</p>}
          <p className="pmw-muted">{t.draftHint}</p>
        </div>}
      </PmDialog>}
      {drafts.length > 0 && <div className="pmw-history-group__header"><h3 className="pmw-pane__title">{t.historySavedVersions}</h3></div>}
      {changes.length > 0 && (
            <ol className="pmw-versions pmw-timeline">
              {changes.map((revision, index) => {
                const undone = revision.undone === true
                const active = viewing?.id === revision.id
                const time = new Date(revision.date).toLocaleTimeString(locale, { hour12: false })
                const message = revision.message.split('\n')[0]
                const excerpt = excerpts[revision.id] || (revision.revertible === false && message === DOCUMENT_ENTRY ? t.branchSnapshot : message) || t.historyPreview
                return (
                  <li key={revision.id} data-origin={revision.origin.kind} data-undone={undone || undefined}>
                    {(!index || day(changes[index - 1]!.date) !== day(revision.date)) && <div className="pmw-timeline__date">{day(revision.date)}</div>}
                    <button type="button" className="pmw-version pmw-version--open" aria-current={active || undefined}
                      title={`${time} · ${who(revision)} · ${excerpt}`} aria-label={`${time} · ${who(revision)} · ${excerpt}`}
                      onClick={() => show(revision.id)} onKeyDown={event => {
                        if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(event.key)) return
                        event.preventDefault()
                        const next = index + (event.key === 'ArrowDown' || event.key === 'ArrowRight' ? 1 : -1)
                        const target = changes[next]
                        if (!target) return
                        show(target.id)
                        event.currentTarget.closest('ol')?.querySelectorAll<HTMLButtonElement>('.pmw-version--open')[next]?.focus()
                      }}>
                      <span className="pmw-timeline__dot" aria-hidden="true" />
                      {revision.origin.kind === 'agent' && <PmIcon name="sparkle" />}
                      <span className="pmw-timeline__subject">{excerpt}</span>
                      {undone && <PmBadge>{t.undone}</PmBadge>}
                      <time dateTime={revision.date}>{time}</time>
                    </button>
                    {active && revision.files.length > 0 && <ul className="pmw-timeline__files">
                      {revision.files.map(path => <li key={path}>
                        <button type="button" title={path} aria-current={mode === 'source' && (selectedFile ?? revision.files[0]) === path || undefined}
                          onClick={() => showFile(path)}>
                          <PmIcon name="document" /><span>{directory ? path.slice(directory.length + 1) : path}</span>
                        </button>
                      </li>)}
                    </ul>}
                  </li>
                )
              })}
            </ol>
          )}
      {(history?.nextOffset !== undefined || history?.previousOffset !== undefined) && <div className="pmw-history-pages">
        <PmButton small disabled={busy || history.previousOffset === undefined} loading={Boolean(history.loading)} onClick={() => { if (history.previousOffset !== undefined) void workbench.readHistoryPage(history.previousOffset) }}>{t.historyNewer}</PmButton>
        <PmButton small disabled={busy || history.nextOffset === undefined} loading={Boolean(history.loading)} onClick={() => { if (history.nextOffset !== undefined) void workbench.readHistoryPage(history.nextOffset) }}>{t.historyOlder}</PmButton>
      </div>}
    </section>
  )
  const back = onClose && <PmButton small variant="ghost" icon="arrow-left" onClick={onClose}
    disabled={stateBusy || revisionAction?.pendingRevision !== undefined}>{t.editDocument}</PmButton>
  return <div className="pmw-version-preview">
    {actionHost && back && createPortal(back, actionHost)}
    <div className="pmw-version-preview__panel">
      {list}
      {viewing && directory !== undefined ? <VersionPreview key={JSON.stringify([directory, viewing.id])} directory={directory}
        revision={viewing} mode={mode} changeMode={setMode} file={viewing.files.find(path => path === selectedFile)} showFile={showFile} remember={remember} onClose={onClose} exit={!actionHost && back}
        disabled={Boolean(readOnly || busy || history?.loading || source?.member && !hasRole(source.member, 'editor'))} revisionAction={revisionAction ?? branchAction} />
        : <div className="pmw-version-preview__main">
          {!actionHost && back && <div className="pmw-version-preview__bar">{back}</div>}
          <PmEmpty icon="versions">{t.noHistory}</PmEmpty>
        </div>}
    </div>
  </div>
}
