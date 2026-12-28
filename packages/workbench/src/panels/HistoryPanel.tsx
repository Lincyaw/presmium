import { useCallback, useContext, useState } from 'react'
import { hasRole } from '@lincyaw/kernel'
import type { HistoryRevision } from '@lincyaw/kernel'
import { PmBadge, PmButton, PmDialog, PmEmpty, PmIcon, PmIconButton, PmNotice, PmPanelHeader, PmDialogActionsContext, PmModalLayer } from '../components.tsx'
import type { IconName } from '@lincyaw/design'
import { useMessages, useWorkbench, useWorkbenchState } from '../context.tsx'
import { timeAgo } from '../messages.ts'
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
  dialog?: boolean
  onClose(): void
  revisionAction?: HistoryRevisionAction
}

/** The document's versions, newest first: who changed what and when, with selective undo and optional host operations. */
export function HistoryPanel({ onClose, revisionAction, dialog }: HistoryPanelProps) {
  const t = useMessages()
  const hostActions = useContext(PmDialogActionsContext)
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
  const [preview, setPreview] = useState(() => dialog ? history?.revisions.find(item => !item.reverts)?.id : undefined)
  // Remember a short excerpt only after the user has inspected that version. No background history reads.
  const [excerpts, setExcerpts] = useState<Record<string, string>>({})
  const remember = useCallback((id: string, text: string) => {
    setExcerpts(current => current[id] === text ? current : { ...current, [id]: text })
  }, [])
  const revisions = history?.revisions ?? []
  const [selectedFile, setSelectedFile] = useState<string>()
  const [mode, setMode] = useState('changes')
  const opened = dialog || preview !== undefined
  const show = (id: string) => { setSelectedFile(undefined); setPreview(id) }
  const showFile = (path: string) => { setSelectedFile(path); setMode('source') }
  const close = () => dialog ? onClose() : setPreview(undefined)
  // Undoing and redoing are not versions of their own: they mark the change they act on.
  const changes = revisions.filter(revision => !revision.reverts)
  const viewing = changes.find(item => item.id === preview) ?? changes[0]
  const day = (date: string) => new Date(date).toLocaleDateString(locale, { month: 'short', day: 'numeric', year: 'numeric' })
  const who = (revision: HistoryRevision) => (revision.origin.kind === 'agent' ? t.byAi : revision.origin.kind === 'document' ? t.byDocument : revision.origin.member?.id && revision.origin.member.id !== memberId ? revision.author : t.byYou)
  const list = (
    <section className="pmw-pane pmw-history-list" aria-label={t.versionHistory}>
      {opened && <div className="pmw-timeline__title"><PmIcon name="versions" />{t.versionHistory}</div>}
      {!opened && <PmPanelHeader className="pmw-pane__header" titleId="pmw-history-title" title={t.versionHistory} actions={<PmIconButton small icon="close" label={t.close} onClick={onClose} />} />}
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
      {changes.length === 0 && !opened
        ? <PmEmpty icon="versions">{t.noHistory}</PmEmpty>
        : (
            <ol className="pmw-versions pmw-timeline">
              {changes.map((revision, index) => {
                const undone = revision.undone === true
                const active = opened && viewing?.id === revision.id
                const time = new Date(revision.date).toLocaleTimeString(locale, { hour12: false })
                const excerpt = excerpts[revision.id] || revision.message.split('\n')[0] || t.historyPreview
                return (
                  <li key={revision.id} data-origin={revision.origin.kind} data-undone={undone || undefined}>
                    {(!index || day(changes[index - 1]!.date) !== day(revision.date)) && <div className="pmw-timeline__date">{day(revision.date)}</div>}
                    <button type="button" className="pmw-version pmw-version--open" aria-current={active || undefined}
                      title={`${time} · ${who(revision)} · ${excerpt}`} aria-label={`${time} · ${who(revision)} · ${excerpt}`}
                      onClick={() => show(revision.id)} onKeyDown={event => {
                        if (!opened || !['ArrowDown', 'ArrowUp'].includes(event.key)) return
                        event.preventDefault()
                        const next = index + (event.key === 'ArrowDown' ? 1 : -1)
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
  if (!opened) return list
  const closingDisabled = Boolean(stateBusy || revisionAction?.pendingRevision)
  const exit = <>{hostActions}<PmIconButton small icon="close" label={t.close} onClick={close} disabled={closingDisabled} /></>
  return <PmModalLayer open className="pmw-version-preview__panel" density="compact" label={t.versionHistory} onClose={close} busy={closingDisabled}
    onOpenAutoFocus={event => {
      if (!(event.target instanceof HTMLElement)) return
      const active = event.target.querySelector<HTMLButtonElement>('.pmw-version--open[aria-current]')
      if (active) { event.preventDefault(); active.focus({ preventScroll: true }) }
    }}>
    {list}
    {viewing && directory !== undefined ? <VersionPreview key={JSON.stringify([directory, viewing.id])} directory={directory}
      revision={viewing} mode={mode} changeMode={setMode} file={viewing.files.find(path => path === selectedFile)} showFile={showFile} remember={remember} onClose={close} exit={exit}
      disabled={Boolean(readOnly || busy || history?.loading || source?.member && !hasRole(source.member, 'editor'))} revisionAction={revisionAction} />
      : <div className="pmw-version-preview__main">
        <div className="pmw-version-preview__bar"><span className="pmw-spacer" />{exit}</div>
        <PmEmpty icon="versions">{t.noHistory}</PmEmpty>
      </div>}
  </PmModalLayer>
}
