import { MaterialsDialog } from './MaterialsDialog.tsx'
import { ScriptUpdate } from './ScriptUpdate.tsx'
import { ChangeReview } from './ChangeReview.tsx'
import { createPortal } from 'react-dom'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useContainerLayout } from '../container-layout.ts'
import type { ReactNode, RefObject } from 'react'
import { PmBadge, PmButton, PmEmpty, PmDialog, PmIcon, PmIconButton, PmMenu, PmNotice, PmPanelHeader, PmSkeleton, PmSortableList, PmTabs, PmToolbar, PmToolbarButton } from '../components.tsx'
import { useMessages, useTreeMessages, useWindowHost, useWorkbench, useWorkbenchState } from '../context.tsx'
import { ReferencesPanel, ReferencesSummary } from './ReferencesPanel.tsx'
import { failureReason, problemText, timeAgo } from '../messages.ts'
import { SHORTCUTS } from '../shortcuts.ts'
import { DocumentOutline, DocumentWordCounter } from '../outline.ts'
import { isAgentChanging } from '../workbench-state.ts'
import { watchSlideFit } from '../slide-fit.ts'
import { ExportPanel } from './ExportPanel.tsx'
import { HistoryPanel } from './HistoryPanel.tsx'
import type { HistoryRevisionAction } from './HistoryPanel.tsx'
import { PreviewPanel } from './PreviewPanel.tsx'
import { ProductionPanel } from './ProductionPanel.tsx'
import { PRODUCTION_MESSAGES } from '../production-messages.ts'
import { PageRenameDialog } from './PageRenameDialog.tsx'
import { PageDeleteDialog } from './PageDeleteDialog.tsx'
import { SourceDocumentPanel } from './SourceDocumentPanel.tsx'
import { DocumentNarrationPanel } from './DocumentNarrationPanel.tsx'
import { DocumentPeekPanel } from './DocumentPeekPanel.tsx'

export type DocumentAside = 'outline' | 'references' | 'comments' | 'history' | 'export' | 'narration' | 'peek'
/** The right pane's tabs: the page outline, the references and the comments. */
const RAIL_TABS: readonly DocumentAside[] = ['outline', 'references', 'comments']
const isRail = (aside: DocumentAside | null): aside is 'outline' | 'references' | 'comments' => aside !== null && RAIL_TABS.includes(aside)

const isTyping = (target: EventTarget | null) => target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select, [contenteditable]') !== null)
// Keys pressed in the document's page (the editor, its references, synced blocks and previews) belong to the editor.
const inDocument = (target: EventTarget | null) => target instanceof Element && target.closest('.pmw-document__source') !== null

// The topmost menu or dialog handles Esc before the underlying view.
const hasOpenLayer = () => document.querySelector('[role="dialog"], [role="alertdialog"], [role="menu"], [role="listbox"]') !== null

/**
 * The open document as an editor shows it: the command bar, what needs the author's attention, the navigation pane,
 * the page (or the slide) on its canvas, the comments or the history, and the status bar. `framed`: the layout around
 * it shows the document's title and the way back to the documents, so the command bar does not.
 */
export function DocumentView({ railLayout, onComposerHost, dismissAssistant, reviewHost, onFocusMode, actionHost, active = true, framed = false, onBack, actions, historyRevisionAction }: { railLayout?: Pick<ReturnType<typeof useContainerLayout>, 'measured' | 'roomy'>, onComposerHost?(node: HTMLDivElement | null): void, dismissAssistant?(): void, actionHost?: HTMLElement | null, reviewHost?: HTMLElement | null, onFocusMode?(focused: boolean): void, active?: boolean, framed?: boolean, onBack?(): void, actions?: ReactNode, historyRevisionAction?: HistoryRevisionAction }) {
  const workbench = useWorkbench()
  const [writing, setWriting] = useState<string>()
  const documentId = useWorkbenchState(state => state.authoring?.content?.id)
  useEffect(() => { setWriting(undefined) }, [documentId])
  const [historyDocument, setHistoryDocument] = useState<string>()
  const historyButton = useRef<HTMLButtonElement>(null)
  const [exporting, setExporting] = useState(false)
  const [selectedAside, setAside] = useState<DocumentAside | null>(null)
  const aside = dismissAssistant ? null : selectedAside
  const openAside = (next: DocumentAside) => {
    dismissAssistant?.()
    setAside(aside === next ? null : next)
  }
  const [workspace, setWorkspace] = useState<'document' | 'reading' | 'presentation' | 'production'>('document')
  const presenting = workspace === 'presentation', producing = workspace === 'production', reading = workspace === 'reading'
  const [changingView, setChangingView] = useState(false), [viewFailure, setViewFailure] = useState<string>()
  const transition = useRef(0), exiting = useRef<Promise<void>>()
  const preparing = useRef(false)
  const presentButton = useRef<HTMLButtonElement>(null)
  const [commentsPortal, setCommentsPortal] = useState<HTMLDivElement | null>(null)
  const t = useMessages()
  const tt = useTreeMessages()
  const document = useWorkbenchState(state => state.document)
  const sourceIdentity = useWorkbenchState(state => state.authoring?.identity)
  const branch = useWorkbenchState(state => state.history?.branches?.active)
  const showHistory = workspace === 'document' && document !== undefined && historyDocument === document
  const closeHistory = () => {
    if (workbench.getState().document !== document) return
    setHistoryDocument(undefined)
    requestAnimationFrame(() => historyButton.current?.focus({ preventScroll: true }))
  }
  const history = useDocumentHistory()
  const reverting = useWorkbenchState(state => state.isHistoryBusy || state.isHistoryPreparing)
  const view = useWorkbenchState(state => state.webView)
  const previousView = useRef({ document, workspace, view, active })
  const currentScope = useRef({ document, active })
  currentScope.current = { document, active }
  const container = useContainerLayout(), { narrow } = container
  // The assistant borrows the right rail. Decide if the rail fits using the space before that split.
  const { roomy, measured } = railLayout ?? container
  const previousRoomy = useRef<boolean>()
  // A roomy layout opens with the outline in the right pane; where the pane would cover the page it starts closed.
  useEffect(() => {
    if (!measured) return
    if (!roomy) setAside(current => isRail(current) ? null : current)
    else if (previousRoomy.current === undefined) setAside(current => current ?? 'outline')
    previousRoomy.current = roomy
  }, [roomy, measured])
  const navigation = isRail(aside)
  // "Open on the Side" puts another document in the right pane; closing it brings back what the pane showed before.
  const peek = useWorkbenchState(state => state.documentPeek)
  const beforePeek = useRef<DocumentAside | null>(null)
  useEffect(() => {
    if (peek) setAside(current => { if (current !== 'peek') beforePeek.current = current; return 'peek' })
    else setAside(current => current === 'peek' ? beforePeek.current : current)
  }, [peek])
  useEffect(() => { if (selectedAside !== 'peek') workbench.tree.closePeek() }, [selectedAside])
  const compilePresentation = async (ready?: () => void, forReading = false, signal?: AbortSignal, deadline?: number): Promise<void> => {
    if (preparing.current || workbench.getState().isPreparingPresentation) return
    preparing.current = true
    const generation = ++transition.current, identity = workbench.getState().authoring?.identity
    setViewFailure(undefined)
    setChangingView(true)
    const current = () => generation === transition.current && currentScope.current.active && currentScope.current.document === document && workbench.getState().authoring?.identity === identity
    try {
      // Pending input is saved first: a command that stayed disabled until the save landed left the keys meant for the
      // presentation on the toolbar, where Space pressed whatever button had the focus (undo, among them).
      const source = workbench.getState().authoring
      if (source?.dirty || source?.saving) {
        try { await workbench.flushPendingEdits(signal) } catch {
          signal?.throwIfAborted()
          if (current()) setViewFailure(t.presentationPending)
          return
        }
        signal?.throwIfAborted()
        if (!current()) return
      }
      const prepared = await workbench.preparePresentation(signal, deadline)
      signal?.throwIfAborted()
      if (!current()) return
      if (prepared) ready?.()
      else setViewFailure(forReading ? t.readingFailed : workbench.getState().presentationFailure)
    } catch { if (current()) setViewFailure(forReading ? t.readingFailed : t.presentationCompileFailed) }
    finally { preparing.current = false; if (current()) setChangingView(false) }
  }
  const openProduction = async (signal?: AbortSignal) => {
    if (changingView || workbench.client.capabilities?.production === false) return
    const generation = ++transition.current, identity = workbench.getState().authoring?.identity
    const current = () => generation === transition.current && currentScope.current.active && currentScope.current.document === document && workbench.getState().authoring?.identity === identity
    setChangingView(true); setViewFailure(undefined)
    try {
      signal?.throwIfAborted()
      await workbench.pausePlayback()
      await workbench.flushPendingEdits(signal)
      signal?.throwIfAborted()
      if (current()) { workbench.setMode('editing'); setWorkspace('production') }
    } catch { if (current()) setViewFailure(t.presentationPending) }
    finally { if (current()) setChangingView(false) }
  }
  const exitPresent = (signal?: AbortSignal): Promise<void> => {
    if (exiting.current) return exiting.current
    const generation = ++transition.current, identity = workbench.getState().authoring?.identity
    setChangingView(true); setViewFailure(undefined)
    const current = () => generation === transition.current && currentScope.current.active && currentScope.current.document === document && workbench.getState().authoring?.identity === identity
    const work = Promise.resolve().then(async () => {
      try {
        signal?.throwIfAborted()
        // The child flushes its latest position before acknowledging this pause.
        await workbench.pausePlayback()
        signal?.throwIfAborted()
        if (!current()) return
        setWorkspace('document')
        workbench.setMode('editing')
        workbench.setWebView('document')
      } catch {
        if (current()) setViewFailure(t.presentationReturnFailed)
        if (exiting.current === work) exiting.current = undefined
      } finally { if (current()) setChangingView(false) }
    })
    exiting.current = work
    return work
  }
  const controls = useRef({ workspace, changingView, viewFailure, generation: transition.current, compilePresentation, openProduction, exitPresent, setWorkspace })
  controls.current = { workspace, changingView, viewFailure, generation: transition.current, compilePresentation, openProduction, exitPresent, setWorkspace }
  useEffect(() => {
    if (!active || !sourceIdentity) return
    return workbench.registerAuthoringClientControls({ identity: sourceIdentity,
      actions: () => {
        const state = workbench.getState(), source = state.authoring
        if (!currentScope.current.active || source?.identity !== sourceIdentity || controls.current.changingView) return []
        const actions: ('view.set' | 'pages.stream')[] = []
        if (controls.current.workspace === 'document' && workbench.editing.canStreamPages()) actions.push('pages.stream')
        if (!source.loading && !source.dirty && !source.saving && !source.composing && !source.restored && !source.error && !isAgentChanging(state)
          && !state.isCreatingPage && !state.isEditingPage && !state.isHistoryBusy && !state.isHistoryPreparing) actions.push('view.set')
        return actions
      },
      snapshot: () => ({ mode: controls.current.workspace }),
      execute: async (action, _source, signal, deadline, streamScope) => {
        if (action.type === 'pages.stream' && controls.current.workspace === 'document' && !controls.current.changingView) {
          return workbench.editing.appendPages(action, signal, streamScope)
        }
        if (action.type !== 'view.set') throw new Error('client-action-unavailable')
        if (preparing.current || controls.current.changingView) throw new Error('client-action-unavailable')
        if (action.view !== controls.current.workspace) {
          if (action.view === 'document') await controls.current.exitPresent(signal)
          else if (action.view === 'production') await controls.current.openProduction(signal)
          else await controls.current.compilePresentation(() => {
            workbench.setMode('viewing'); workbench.setWebView(action.view === 'presentation' ? 'present' : 'scrolly')
            controls.current.setWorkspace(action.view)
          }, action.view === 'reading', signal, deadline)
        }
        const generation = transition.current
        await workbench.waitForAuthoringClientState(() => {
          if (!currentScope.current.active || workbench.getState().authoring?.identity !== sourceIdentity) throw new Error('client-document-changed')
          if (generation !== transition.current) throw new Error('client-view-changed')
          if (controls.current.generation === generation && controls.current.viewFailure && controls.current.workspace !== action.view) throw new Error('client-view-not-verified')
          return controls.current.workspace === action.view && !controls.current.changingView
        }, signal)
      },
    })
  }, [workbench, active, sourceIdentity])
  useEffect(() => workbench.refreshAuthoringClientControls(), [workbench, active, sourceIdentity, workspace, changingView])
  useEffect(() => {
    transition.current++; exiting.current = undefined
    setWorkspace('document')
    setChangingView(false); setViewFailure(undefined)
    setAside(current => isRail(current) && roomy ? current : null)
  }, [document])
  useEffect(() => { if (!active) { transition.current++; exiting.current = undefined; setChangingView(false) } }, [active])
  useEffect(() => { setHistoryDocument(undefined) }, [document, workspace])
  // While the author edits, the crowded slides are found in the background, as presenting them would.
  useEffect(() => active && workspace === 'document' && document !== undefined ? watchSlideFit(workbench, globalThis.document.body) : undefined, [workbench, active, workspace, document])
  useEffect(() => () => { transition.current++ }, [])
  useEffect(() => {
    const previous = previousView.current
    previousView.current = { document, workspace, view, active }
    // Keep a successful exit owned until React has committed the closed view.
    if (workspace === 'document') {
      exiting.current = undefined
      // Leaving the presentation hands the keyboard back to the command that opened it.
      if (previous.workspace === 'presentation' && previous.document === document) {
        const focused = globalThis.document.activeElement
        if (!focused || focused === globalThis.document.body) requestAnimationFrame(() => presentButton.current?.focus())
      }
    } else if (view === 'document' && (presenting || producing && active && previous.active
      && previous.document === document && previous.workspace === workspace && previous.view === 'present')) void exitPresent()
  }, [document, view, workspace, active])
  useEffect(() => {
    if (!active) return
    // Saving now works everywhere, typing included, so the browser never offers to save the page itself. It listens in the
    // capture phase: the narration fields keep their key presses inside themselves.
    const save = (event: KeyboardEvent) => {
      if (event.isComposing || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 's') return
      event.preventDefault()
      if (!event.repeat) void workbench.flushPendingEdits().catch(() => {})
    }
    const keys = (event: KeyboardEvent) => {
      // A modal editor owns its own history, even while a field is handing focus back to its canvas.
      if (showHistory || event.defaultPrevented || event.isComposing || inDocument(event.target) || !(event.ctrlKey || event.metaKey) || event.altKey || globalThis.document.querySelector('[aria-modal="true"]')) return
      const emptyPrompt = event.target instanceof HTMLTextAreaElement && !event.target.value && event.target.closest('.pm-ui-composer')
      if (isTyping(event.target) && !emptyPrompt) return
      const key = event.key.toLowerCase()
      if (key === 'z' && !event.shiftKey) {
        event.preventDefault()
        if (!history.busy) void workbench.undo()
      } else if ((key === 'z' && event.shiftKey) || key === 'y') {
        event.preventDefault()
        if (!history.busy) void workbench.redo()
      }
    }
    window.addEventListener('keydown', save, true)
    window.addEventListener('keydown', keys)
    return () => { window.removeEventListener('keydown', save, true); window.removeEventListener('keydown', keys) }
  }, [active, history.busy, workbench, showHistory])
  useEffect(() => {
    if (!active || !presenting && !showHistory) return
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing || isTyping(event.target) || hasOpenLayer()) return
      event.preventDefault()
      if (showHistory) {
        if (!reverting && historyRevisionAction?.pendingRevision === undefined) closeHistory()
      } else void exitPresent()
    }
    window.addEventListener('keydown', escape, true)
    return () => window.removeEventListener('keydown', escape, true)
  }, [active, presenting, showHistory, reverting, historyRevisionAction?.pendingRevision])
  useEffect(() => {
    onFocusMode?.(active && (producing || presenting))
  }, [active, producing, presenting, onFocusMode])
  const toolbar = <DocumentToolbar history={history} historyButton={historyButton} embedded={Boolean(actionHost)} narrow={narrow} presentButton={presentButton} framed={framed} onBack={onBack} actions={actions} aside={aside} navigation={navigation} changingView={changingView} onProduction={() => void openProduction()} onRead={() => void compilePresentation(() => {
        workbench.setMode('viewing')
        workbench.setWebView('scrolly')
        setWorkspace('reading')
      }, true)} onPresent={() => void compilePresentation(() => {
        workbench.setMode('viewing')
        workbench.startPresentation()
        setWorkspace('presentation')
      })} onNavigation={() => isRail(aside) ? setAside(null) : openAside('outline')} onAside={next => next === 'export' ? setExporting(true) : next === 'history' ? setHistoryDocument(document) : openAside(next)} />
  return (
    <div ref={container.ref} className="pmw-document" data-roomy={roomy || undefined} data-narrow={narrow || undefined} data-workspace={showHistory ? 'history' : producing ? 'production' : presenting ? 'presentation' : reading ? 'reading' : 'content'} data-presenting={presenting || undefined} data-aside={aside ?? undefined} data-navigation={navigation || undefined}>
      {writing && writing === documentId && <MaterialsDialog documentId={writing} onClose={() => setWriting(undefined)} />}
      {exporting && <ExportPanel onClose={() => setExporting(false)} />}
      {reading && <PmToolbar variant="workspace" className="pmw-toolbar" label={t.commands}>
        <span className="pmw-toolbar__title">{t.readDocument}</span>
        <span className="pmw-spacer" />
        <PmToolbarButton asChild><PmIconButton small icon="edit" label={t.editDocument} disabled={changingView} onClick={() => void exitPresent()} /></PmToolbarButton>
        <PmToolbarButton asChild><PmIconButton small icon="refresh" label={t.reloadPreview} loading={changingView} onClick={() => void compilePresentation(() => workbench.reloadPreview(), true)} /></PmToolbarButton>
        <PmToolbarButton asChild><PmIconButton small icon="slides" label={t.present} disabled={changingView} onClick={() => void compilePresentation(() => { workbench.startPresentation(); setWorkspace('presentation') })} /></PmToolbarButton>
        {actions}
      </PmToolbar>}
      {workspace === 'document' && !showHistory && (actionHost ? createPortal(toolbar, actionHost) : toolbar)}
      {viewFailure && <PmNotice tone="danger">{viewFailure}</PmNotice>}
      {!showHistory && <DocumentNotices presenting={presenting} reviewHost={reviewHost} showScript={() => openAside('narration')} />}
      <div className="pmw-document__body" role="region" aria-label={showHistory ? t.versionHistory : producing ? PRODUCTION_MESSAGES[workbench.getState().locale].title : presenting ? t.presentationPreview : reading ? t.readDocument : t.documentEditor}>
        <div className="pmw-document__main">
          <div className="pmw-document__source" hidden={workspace !== 'document' || showHistory}><SourceDocumentPanel key={branch ?? 'main'} commentsPortal={commentsPortal} onCommentDraftRestore={() => setAside(current => current === 'comments' ? null : current)} onOpenComments={() => { dismissAssistant?.(); setAside('comments') }} after={narrow ? <ReferencesSummary /> : undefined} /></div>{producing && <ProductionPanel actions={actions} active={active} closing={changingView} onClose={() => void exitPresent()} />}<PreviewPanel presentation={presenting} active={active && (presenting || reading)} onPresentationAction={action => { if (action === 'refresh') void compilePresentation(); else void exitPresent() }} />
          {showHistory && <HistoryPanel actionHost={actionHost} onClose={closeHistory} revisionAction={historyRevisionAction} />}
          {onComposerHost && <div className="pmw-document__composer" ref={onComposerHost} />}
        </div>
        {workspace === 'document' && aside && (
          <aside hidden={showHistory} className="pmw-document__aside pm-ui-block-editor" aria-label={{ outline: tt.outline, references: tt.references, narration: t.documentNarration, comments: t.comments, export: t.exportPane, history: t.versionHistory, peek: tt.peekLabel }[aside]}>
            {isRail(aside) ? <section className="pmw-pane pmw-rail">
              <div className="pmw-rail__header">
                <PmTabs variant="dock" value={aside} label={tt.rail} tabs={[{ value: 'outline', label: tt.outline }, { value: 'references', label: tt.references }, { value: 'comments', label: t.comments }]} onValueChange={value => setAside(value as DocumentAside)} />
                <PmIconButton small icon="close" label={t.close} onClick={() => setAside(null)} />
              </div>
              <div className="pmw-rail__body">
                {aside === 'outline' && <NavigationPane embedded onWrite={id => { if (!roomy) setAside(null); setWriting(id) }} onClose={() => setAside(null)} onSelect={() => { if (!roomy) setAside(null) }} />}
                {aside === 'references' && <ReferencesPanel />}
                {aside === 'comments' && <div ref={setCommentsPortal} />}
              </div>
            </section> : aside === 'peek' ? peek && <DocumentPeekPanel target={peek} /> : aside === 'narration' ? <DocumentNarrationPanel onClose={() => setAside(null)} /> : null}
          </aside>
        )}
      </div>
      {workspace === 'document' && !showHistory && <StatusBar branch={branch} openHistory={() => setHistoryDocument(document)} />}
    </div>
  )
}

/** Keep the starter page in the outline so the author can rename or reorganize it. */
function BlankPageActions({ onSelect, onWrite, disabled }: { onSelect(): void, onWrite(id: string): void, disabled: boolean }) {
  const tt = useTreeMessages()
  const workbench = useWorkbench()
  const blankId = useWorkbenchState(state => {
    const doc = state.authoring?.content
    if (!doc || doc.sectionOrder.length !== 1 || doc.metadata.title !== tt.untitled || state.materialWriting) return
    const page = doc.sections[doc.sectionOrder[0]!]
    if (!page || page.title !== tt.untitled || page.children.length !== 1 || page.stepOrder.length !== 1) return
    const body = doc.blocks[page.children[0]!]
    if (body?.type === 'text' && body.content.length === 1 && body.content[0]?.type === 'paragraph' &&
        !body.content[0].children.length && !doc.steps[page.stepOrder[0]!]?.narrationIds.length) return doc.id
  })
  const readiness = useWorkbenchState(state => state.agentReadiness)
  const canAsk = useWorkbenchState(state => state.canAskAgent)
  const assistant = useWindowHost()?.assistant
  if (!blankId) return null
  return <PmEmpty title={tt.emptyOutline} icon="document" action={<>
    <PmButton small icon="plus" disabled={disabled} onClick={() => {
      onSelect()
      workbench.editing.openInsertMenu()
    }}>{tt.insertContent}</PmButton>
    {workbench.client.addDocumentMaterials && (assistant || canAsk || readiness) && <PmButton small variant="text" icon="sparkle"
      disabled={disabled || (!assistant && !canAsk && readiness !== 'missing')} title={assistant?.hint}
      onClick={() => assistant ? assistant.open({ kind: 'materials', documentId: blankId }) : readiness === 'missing' ? workbench.openAgentSetup() : onWrite(blankId)}>{tt.startWriting}</PmButton>}
  </>}>{tt.emptyOutlineHint}</PmEmpty>
}

/** The document's sections, or its slides: where the preview is, and a click to go to another. */
function NavigationPane({ embedded, onClose, onSelect, onWrite }: { embedded?: boolean, onWrite(id: string): void, onClose(): void, onSelect(): void }) {
  const t = useMessages()
  const workbench = useWorkbench()
  const outline = useMemo(() => new DocumentOutline(), [])
  const items = useWorkbenchState(state => outline.read(state.authoring?.content, state.authoring?.identity))
  const identity = useWorkbenchState(state => state.authoring?.identity)
  const documentId = useWorkbenchState(state => state.authoring?.content?.id)
  const reset = useWorkbenchState(state => state.authoring?.reset)
  const locale = useWorkbenchState(state => state.locale)
  const slides = useWorkbenchState(state => state.previewRenderer === 'slides' || state.webView === 'present')
  const current = useWorkbenchState(state => state.position?.section)
  const editing = useWorkbenchState(state => state.mode === 'editing' && workbench.client.capabilities?.readOnly !== true)
  const creating = useWorkbenchState(state => Boolean(state.isCreatingPage))
  const pageBusy = useWorkbenchState(state => Boolean(state.isEditingPage || state.isHistoryPreparing || state.isHistoryBusy))
  const failure = useWorkbenchState(state => state.pageEditFailure)
  const loading = useWorkbenchState(state => Boolean(state.authoring?.loading && !state.authoring.content))
  const unavailable = useWorkbenchState(state => Boolean(state.authoring?.error && !state.authoring.content))
  const document = useWorkbenchState(state => state.document)
  const [renaming, setRenaming] = useState<{ id: string, title: string, trigger?: HTMLButtonElement }>()
  const [deleting, setDeleting] = useState<{ id: string, title: string, trigger?: HTMLButtonElement }>()
  const canDelete = useWorkbenchState(state => Boolean(state.authoring?.content))
  const menuTriggers = useRef(new Map<string, HTMLButtonElement>())
  useEffect(() => { setRenaming(undefined); setDeleting(undefined) }, [document])
  const canCreate = useWorkbenchState(state => Boolean(state.authoring?.content) && !state.authoring?.loading && !state.authoring?.composing && !state.authoring?.restored && !state.authoring?.error && !isAgentChanging(state))
  const reorderDisabled = useWorkbenchState(state => !state.authoring?.content || Boolean(state.authoring.loading || state.authoring.composing || state.authoring.restored || state.authoring.error || state.isCreatingPage || state.isEditingPage || state.isHistoryPreparing || state.isHistoryBusy) || isAgentChanging(state))
  const pages = editing || slides
  const top = Math.min(...items.map(item => Math.max(1, item.depth)))
  const pageActions = (item: typeof items[number], index: number) => {
    const capability = workbench.editing.pageCapability(item.id), previousPeer = index > 0, nextPeer = index < items.length - 1
    return <PmMenu label={t.pageMore(item.title)} description={capability.reason} triggerRef={node => { if (node) menuTriggers.current.set(item.id, node); else menuTriggers.current.delete(item.id) }} items={[
      { id: 'rename', label: t.rename, icon: 'edit', disabled: !capability.rename || !canCreate || pageBusy || creating },
      { id: 'copy', label: t.pageCopy, icon: 'copy', disabled: !canCreate || pageBusy || creating },
      { id: 'up', label: t.movePageUp, disabled: !capability.move || !canCreate || pageBusy || creating || !previousPeer },
      { id: 'down', label: t.movePageDown, disabled: !capability.move || !canCreate || pageBusy || creating || !nextPeer },
      ...(canDelete ? [{ id: 'delete', label: t.pageDelete, icon: 'trash' as const, danger: true, separator: true, disabled: !canCreate || pageBusy || creating }] : []),
    ]} onSelect={id => {
      workbench.editing.clearFailure()
      if (id === 'rename') setRenaming({ id: item.id, title: item.title, trigger: menuTriggers.current.get(item.id) })
      else if (id === 'copy') void workbench.editing.duplicatePage(item.id)
      else if (id === 'delete') setDeleting({ id: item.id, title: item.title, trigger: menuTriggers.current.get(item.id) })
      else if (id === 'up' && index > 0) void workbench.editing.movePage(item.id, items[index - 1]!.id)
      else if (id === 'down') void workbench.editing.movePage(item.id, items[index + 2]?.id ?? null)
    }} />
  }
  if (unavailable) return null
  return (
    <nav className="pmw-navigation" aria-label={t.navigation}>
      {embedded ? editing && <div className="pmw-rail__actions">
        <PmButton small variant="ghost" icon="plus" loading={creating} disabled={!canCreate || pageBusy || !items.length} onClick={() => { if (workbench.editing.createPage()) onSelect() }}>{t.newPage}</PmButton>
      </div> : <PmPanelHeader className="pmw-pane__header" title={editing ? t.pages : slides ? t.renderers.slides : t.navigation} actions={<>
        {editing && <PmIconButton icon="plus" label={t.newPage} small loading={creating} disabled={!canCreate || pageBusy || !items.length} onClick={() => { if (workbench.editing.createPage()) onSelect() }} />}
        <PmIconButton icon="close" label={t.closeNavigation} small onClick={onClose} />
      </>} />}
      {failure && !renaming && !deleting && <PmNotice tone="danger">{failure}</PmNotice>}
      {embedded && editing && <BlankPageActions key={identity} onSelect={onSelect} onWrite={onWrite} disabled={!canCreate || pageBusy || creating} />}
      {items.length === 0 && loading ? <div className="pmw-navigation__empty"><PmSkeleton shape="list" label={t.loadingPages} /></div>
        : items.length === 0
        ? <p className="pmw-muted pmw-navigation__empty">{t.noSections}</p>
        : editing ? <PmSortableList label={t.pages} scopeKey={JSON.stringify([identity, documentId, document])} resetKey={reset} className="pmw-navigation__list pm-ui-scroll" locale={locale}
          items={items.map((item, index) => ({ id: item.id, label: item.title, prefix: item.number, reorderDisabled: !workbench.editing.pageCapability(item.id).move, actions: pageActions(item, index) }))}
          value={current} reorderDisabled={reorderDisabled} loading={pageBusy || creating}
          onSelect={id => { workbench.goToSection(id); onSelect() }}
          onMove={async (id, before) => {
            const state = workbench.getState()
            if (state.document !== document || state.authoring?.identity !== identity || state.authoring?.content?.id !== documentId) return
            if (!await workbench.editing.movePage(id, before)) throw new Error('page-reorder-failed')
          }} /> : (
            <ol className="pmw-navigation__list pm-ui-scroll" data-kind={pages ? 'slides' : 'headings'}>
              {items.map(item => (
                <li key={item.id} className="pmw-navigation__row">
                  <button
                    type="button"
                    className="pmw-navigation__item"
                    data-depth={slides ? undefined : Math.min(Math.max(1, item.depth) - top, 3)}
                    aria-current={item.id === current ? 'location' : undefined}
                    onClick={() => { workbench.goToSection(item.id); onSelect() }}
                  >
                    {pages && <span className="pmw-navigation__number">{item.number}</span>}
                    <span className="pmw-navigation__title">{item.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          )}
      {renaming && <PageRenameDialog section={renaming.id} title={renaming.title} trigger={renaming.trigger} onClose={() => { setRenaming(undefined); workbench.editing.clearFailure() }} />}
      {deleting && <PageDeleteDialog section={deleting.id} title={deleting.title} trigger={deleting.trigger} onClose={() => { setDeleting(undefined); workbench.editing.clearFailure() }} />}
    </nav>
  )
}

/** Where the author is, how long the document is, and what the mode lets them do. */
function StatusBar({ branch, openHistory }: { branch?: string, openHistory(): void }) {
  const t = useMessages()
  const doc = useWorkbenchState(state => state.authoring?.content)
  const identity = useWorkbenchState(state => state.authoring?.identity)
  const slides = useWorkbenchState(state => state.previewRenderer === 'slides' || state.webView === 'present')
  const section = useWorkbenchState(state => state.position?.section)
  const counter = useMemo(() => new DocumentWordCounter(), [])
  const words = useMemo(() => counter.count(doc, identity), [counter, doc, identity])
  const total = doc?.sectionOrder.length ?? 0
  const at = section === undefined ? -1 : doc?.sectionOrder.indexOf(section) ?? -1
  return (
    <footer className="pmw-statusbar" aria-label={t.statusBar}>
      {branch && !slides && <button type="button" className="pmw-statusbar__item pmw-statusbar__branch" onClick={openHistory} title={t.versionHistory} aria-label={`${t.versionHistory} · ${branch}`}>
        <PmIcon name="branch" /><span>{branch}</span>
      </button>}
      {at >= 0 && <span className="pmw-statusbar__item">{slides ? t.slideOf(at + 1, total) : t.pageOf(at + 1, total)}</span>}
      {doc && <span className="pmw-statusbar__item">{t.words(words)}</span>}
      <ProblemsStatus />
    </footer>
  )
}

function useDocumentHistory() {
  const workbench = useWorkbench(), t = useMessages()
  const history = useWorkbenchState(state => state.history)
  const editor = useWorkbenchState(state => state.editorHistory)
  const dirty = useWorkbenchState(state => Boolean(state.authoring?.dirty))
  const busy = useWorkbenchState(state => {
    const stream = state.authoring?.identity && state.pageStreams?.get(state.authoring.identity)
    const changing = isAgentChanging(state) && (!stream || !stream.done || state.review?.changes.length)
    return Boolean(workbench.client.capabilities?.readOnly || state.isHistoryBusy || state.isHistoryPreparing
      || state.isCreatingPage || state.isEditingPage || state.authoring?.composing || changing)
  })
  const undoDisabled = Boolean(busy || !editor?.undo && (editor?.field || !history?.undo && !dirty))
  const redoDisabled = Boolean(busy || !editor?.redo && (editor?.field || dirty || !history?.redo))
  const buttons = <>
    <PmToolbarButton asChild><PmIconButton small icon="undo" label={t.undo} shortcut={SHORTCUTS.undo} disabled={undoDisabled} onClick={() => void workbench.undo()} /></PmToolbarButton>
    <PmToolbarButton asChild><PmIconButton small icon="redo" label={t.redo} shortcut={SHORTCUTS.redo} disabled={redoDisabled} onClick={() => void workbench.redo()} /></PmToolbarButton>
  </>
  return { busy, undoDisabled, redoDisabled, buttons }
}

function DocumentToolbar({ history, historyButton, embedded, narrow, presentButton, framed, onBack, actions, aside, navigation, changingView, onProduction, onRead, onPresent, onNavigation, onAside }: { history: ReturnType<typeof useDocumentHistory>, historyButton: RefObject<HTMLButtonElement>, embedded: boolean, narrow: boolean, presentButton: RefObject<HTMLButtonElement>, framed: boolean, onBack?(): void, actions?: ReactNode, aside: DocumentAside | null, navigation: boolean, changingView: boolean, onProduction(): void, onRead(): void, onPresent(): void, onNavigation(): void, onAside(aside: DocumentAside): void }) {
  const t = useMessages()
  const tt = useTreeMessages()
  const workbench = useWorkbench()
  const p = PRODUCTION_MESSAGES[useWorkbenchState(state => state.locale)]
  const title = useWorkbenchState(state => state.authoring?.content?.metadata.title ?? state.documents?.documents.find(doc => doc.dir === state.document)?.title ?? '')
  const draftCount = useWorkbenchState(state => state.authoring?.recoveryDrafts?.length ?? 0)
  const draftReadFailure = useWorkbenchState(state => Boolean(state.authoring?.recoveryReadFailure))
  const busy = useWorkbenchState(state => state.isHistoryBusy || state.isHistoryPreparing || Boolean(state.isCreatingPage) || Boolean(state.isEditingPage || state.authoring?.composing) || isAgentChanging(state))
  const timingDrafts = useWorkbenchState(state => state.hasDocumentTimingDrafts)
  const preparing = useWorkbenchState(state => Boolean(state.isPreparingPresentation))
  const blocked = useWorkbenchState(state => Boolean(!state.authoring?.content || state.authoring.loading || state.authoring.restored || state.authoring.error || state.authoring.composing || state.hasDocumentTimingDrafts || state.isEditingPage || state.isCreatingPage || isAgentChanging(state)))
  const openComments = useWorkbenchState(state => Object.values(state.authoring?.content?.comments ?? {}).filter(comment => !comment.resolved && !comment.deletedAt).length)
  const hasStep = useWorkbenchState(state => !state.authoring?.loading && Boolean(state.authoring?.content?.sectionOrder.length))
  const capabilities = workbench.client.capabilities
  const compactCommands = narrow && (embedded || !framed)
  const { undoDisabled, redoDisabled } = history
  const commentsLabel = openComments ? `${t.comments} (${openComments})` : t.comments
  const historyLabel = draftReadFailure ? `${t.versionHistory} · ${t.documentDraftUnreadable}` : draftCount ? t.historyWithDrafts(draftCount) : t.versionHistory
  return (
    <PmToolbar variant={embedded ? 'inline' : 'workspace'} className={framed ? 'pmw-toolbar' : 'pmw-toolbar pmw-toolbar--document'} label={t.commands}>
      {!framed && <div className="pmw-toolbar__document">
        <PmToolbarButton asChild><PmIconButton icon="arrow-left" label={t.back} small onClick={() => onBack ? onBack() : workbench.closeDocument()} /></PmToolbarButton>
        <h1 className="pmw-toolbar__title" title={title}>{title}</h1>
      </div>}
      {!embedded && <PmToolbarButton asChild><PmIconButton small icon="rail" label={tt.rail} aria-pressed={navigation} onClick={onNavigation} /></PmToolbarButton>}
      {!compactCommands && history.buttons}
      {(!embedded || !narrow) && <SaveStatus />}
      <span className="pmw-spacer" />
      {!embedded && <PmToolbarButton asChild><PmIconButton small icon="eye" label={t.readDocument} disabled={blocked || changingView} onClick={onRead} /></PmToolbarButton>}
      <PmToolbarButton asChild><PmIconButton ref={presentButton} small icon="slides" label={t.present} hint={preparing || changingView ? t.presentationPreparing : timingDrafts ? t.timingDraftPending : blocked ? t.presentationPending : t.presentHint} loading={preparing || changingView} disabled={blocked || changingView} onClick={onPresent} /></PmToolbarButton>
      {!narrow && capabilities?.production !== false && <PmToolbarButton asChild><PmIconButton small icon="video" label={p.title} loading={changingView} disabled={busy || !hasStep} onClick={onProduction} /></PmToolbarButton>}
      <span className="pmw-toolbar__divider" aria-hidden="true" />
      {!embedded && !narrow && capabilities?.narration !== false && <PmToolbarButton asChild><PmIconButton small icon="captions" label={t.documentNarration} hint={t.documentNarrationHint} aria-pressed={aside === 'narration'} disabled={!hasStep} onClick={() => onAside('narration')} /></PmToolbarButton>}
      {!compactCommands || (embedded && !narrow) ? <PmToolbarButton asChild><PmIconButton small icon="comment" label={commentsLabel} aria-pressed={aside === 'comments'} onClick={() => onAside('comments')} /></PmToolbarButton> : null}
      {!embedded && !narrow && <span className="pmw-toolbar__history"><PmToolbarButton asChild><PmIconButton ref={historyButton} small icon="versions" label={historyLabel} onClick={() => onAside('history')} /></PmToolbarButton>{(draftCount > 0 || draftReadFailure) && <PmBadge tone={draftReadFailure ? 'warn' : 'neutral'}>{draftCount || <PmIcon name="warning" />}</PmBadge>}</span>}
      {!embedded && capabilities?.export !== false && <PmToolbarButton asChild><PmIconButton small icon="export" label={t.exportPane} aria-pressed={aside === 'export'} onClick={() => onAside('export')} /></PmToolbarButton>}
      {actions}
      {embedded && !narrow && <PmToolbarButton asChild><PmIconButton small icon="rail" label={tt.rail} aria-pressed={navigation} onClick={onNavigation} /></PmToolbarButton>}
      {(embedded || narrow) && <PmMenu triggerRef={historyButton} icon={embedded ? 'steps' : 'more'} toolbarItem label={t.moreCommands} items={[
        ...embedded ? [
          { id: 'read', label: t.readDocument, icon: 'eye' as const, disabled: blocked || changingView },
          ...narrow ? [{ id: 'rail', label: tt.rail, icon: 'rail' as const, checked: navigation }] : [],
          ...capabilities?.export !== false ? [{ id: 'export', label: t.exportPane, icon: 'export' as const }] : [],
        ] : [],
        ...compactCommands ? [
          { id: 'undo', label: t.undo, icon: 'undo' as const, shortcut: SHORTCUTS.undo, disabled: undoDisabled },
          { id: 'redo', label: t.redo, icon: 'redo' as const, shortcut: SHORTCUTS.redo, disabled: redoDisabled },
          ...narrow ? [{ id: 'comments', label: commentsLabel, icon: 'comment' as const, checked: aside === 'comments', separator: true }] : [],
        ] : [],
        ...narrow && capabilities?.production !== false ? [{ id: 'production', label: p.title, icon: 'video' as const, disabled: busy || !hasStep || changingView }] : [],
        ...capabilities?.narration !== false ? [{ id: 'narration', label: t.documentNarration, icon: 'captions' as const, disabled: !hasStep }] : [],
        { id: 'history', label: historyLabel, icon: 'versions', afterClose: true },
      ]} onSelect={id => { if (id === 'read') onRead(); else if (id === 'rail') onNavigation(); else if (id === 'undo') void workbench.undo(); else if (id === 'redo') void workbench.redo(); else if (id === 'production') onProduction(); else onAside(id as DocumentAside) }} />}
    </PmToolbar>
  )
}

function SaveStatus() {
  const t = useMessages()
  const save = useWorkbenchState(state => state.save)
  const dirty = useWorkbenchState(state => Boolean(state.authoring?.dirty))
  const loaded = useWorkbenchState(state => Boolean(state.authoring?.content && !state.authoring.error))
  const backupPending = useWorkbenchState(state => Boolean(state.authoring?.backupPending))
  const locale = useWorkbenchState(state => state.locale)
  const [, tick] = useState(0)
  useEffect(() => {
    if (save.kind !== 'saved' || dirty) return
    const timer = setInterval(() => tick(n => n + 1), 30_000)
    return () => clearInterval(timer)
  }, [save, dirty])
  if (!loaded && !dirty) return null
  const text = dirty ? backupPending ? t.documentDraftBackingUp : t.unsaved : save.kind === 'saving'
    ? t.saving
    : save.kind === 'saved' ? t.savedAt(timeAgo(save.at, locale)) : save.kind === 'idle' ? t.saved : ''
  // A narrow toolbar keeps the short state ("Saved") whole rather than truncating the line with its time.
  const short = !dirty && save.kind === 'saved' ? t.saved : undefined
  return <span className="pmw-toolbar__status" role="status" aria-live="polite" title={text} data-save={dirty ? 'dirty' : save.kind} data-backup={dirty && backupPending ? 'pending' : undefined}>
    {!dirty && (save.kind === 'idle' || save.kind === 'saved') && <PmIcon name="check" />}
    {short ? <><span className="pmw-toolbar__status-full">{text}</span><span className="pmw-toolbar__status-short">{short}</span></> : text}
  </span>
}

/** What needs the author's attention: the AI's change, an edit to hand over, a failed save, content that did not display. */
function DocumentNotices({ presenting, reviewHost, showScript }: { presenting: boolean, reviewHost?: HTMLElement | null, showScript(): void }) {
  const t = useMessages()
  const workbench = useWorkbench()
  const review = useWorkbenchState(state => state.review)
  const save = useWorkbenchState(state => state.save)
  const sourceError = useWorkbenchState(state => state.authoring?.error)
  const timingDrafts = useWorkbenchState(state => state.hasDocumentTimingDrafts)
  const loaded = useWorkbenchState(state => Boolean(state.authoring?.content))
  const historyFailure = useWorkbenchState(state => state.historyFailure)
  const focusFailure = useWorkbenchState(state => state.focusFailure)
  const askFailure = useWorkbenchState(state => (state.pointer ? undefined : state.askFailure))
  const scriptBase = useWorkbenchState(state => state.webView === 'document' && state.acceptedScriptBase)
  const pendingReview = review && !review.running && review.changes.length > 0 ? <ChangeReview key={review.id} review={review} />
    : scriptBase && <ScriptUpdate key={scriptBase.version} base={scriptBase} showScript={showScript} />
  return (
    <div className="pmw-notices">
      {pendingReview && (reviewHost ? createPortal(pendingReview, reviewHost) : pendingReview)}
      {save.kind === 'locked' && <PmNotice tone="warn">{t.saveLocked}</PmNotice>}
      {timingDrafts && <PmNotice tone="warn">{t.timingDraftPending}</PmNotice>}
      {save.kind === 'failed' && !sourceError && <PmNotice tone="danger">{t.saveFailed(failureReason(t, save.message))}</PmNotice>}
      {loaded && historyFailure && <PmNotice tone="danger">{t.historyFailed(t.historyFailureReasons[historyFailure] ?? failureReason(t, historyFailure))}</PmNotice>}
      {focusFailure && <PmNotice tone="warn">{t.focusFailed(failureReason(t, focusFailure))}</PmNotice>}
      {askFailure && <PmNotice tone="danger">{t.askFailed(failureReason(t, askFailure))}</PmNotice>}
      {loaded && <ProblemsNotice presenting={presenting} />}
    </div>
  )
}

// How long the document's problems must stay the same, the author not editing, before the status bar shows them.
const PROBLEMS_SETTLE_MS = 1500

/** Errors, and warnings about a page the author can go to (a slide too crowded to present readably). */
function useProblems() {
  const snapshot = useWorkbenchState(state => state.diagnostics)
  return useMemo(() => (snapshot?.diagnostics ?? []).filter(diagnostic => (diagnostic.severity === 'error' || (diagnostic.severity === 'warning' && diagnostic.section)) && !diagnostic.checkId.startsWith('presmium.workbench.')), [snapshot])
}

/**
 * The problems as the author last saw them while the document settles: a version being typed, saved, compiled and
 * measured would have them come and go with each keystroke. A new list shows once it has stayed the same for a moment
 * with the author not editing.
 */
function useSettledProblems() {
  const problems = useProblems()
  const editing = useWorkbenchState(state => Boolean(state.authoring?.dirty || state.authoring?.saving || state.authoring?.composing))
  const [shown, setShown] = useState(problems)
  const latest = useRef(problems)
  latest.current = problems
  const key = problems.map(problem => `${problem.id}\u0000${problem.message}`).join('\n')
  useEffect(() => {
    if (editing) return
    const timer = setTimeout(() => setShown(latest.current), PROBLEMS_SETTLE_MS)
    return () => clearTimeout(timer)
  }, [key, editing])
  return shown
}

/** A failure to read or fix the problems, above the page: it follows something the author did, not typing. */
function ProblemsNotice({ presenting }: { presenting: boolean }) {
  const t = useMessages()
  const workbench = useWorkbench()
  const unavailable = useWorkbenchState(state => state.isDiagnosticsUnavailable)
  const repairFailure = useWorkbenchState(state => state.diagnosticsRepairFailure)
  if (workbench.client.capabilities?.diagnostics === 'none') return null
  // Reconnect in the background without moving the slide. PreviewPanel reports presentation failures.
  if (unavailable && !presenting) return <PmNotice tone="warn"><span>{t.diagnosticsUnavailable}</span><PmButton small onClick={() => workbench.retryDiagnostics()}>{t.retry}</PmButton></PmNotice>
  return repairFailure ? <PmNotice tone="danger">{t.fixFailed(failureReason(t, repairFailure))}</PmNotice> : null
}

/**
 * The document's problems as a count in the status bar, which keeps its place and height whether there are any: the
 * page never moves under the author's cursor. The list, with the AI to fix them, opens in a dialog.
 */
function ProblemsStatus() {
  const t = useMessages()
  const workbench = useWorkbench()
  const problems = useSettledProblems()
  const locale = useWorkbenchState(state => state.locale)
  const canRepair = useWorkbenchState(state => state.canRepairDiagnostics)
  const assistant = useWindowHost()?.assistant
  const repairing = useWorkbenchState(state => state.isRepairingDiagnostics)
  const [open, setOpen] = useState(false)
  if (workbench.client.capabilities?.diagnostics === 'none' || (problems.length === 0 && !open)) return null
  const repair = assistant ? <PmButton small variant="primary" icon="sparkle" onClick={() => assistant.open({ kind: 'repair' })}>{assistant.label}</PmButton>
    : canRepair && <PmButton small variant="primary" icon="sparkle" disabled={repairing} onClick={() => void workbench.requestRepairDiagnostics()}>{repairing ? t.fixing : t.fixWithAi}</PmButton>
  return (
    <span className="pmw-statusbar__item pmw-statusbar__problems">
      {problems.length > 0 && <PmButton small variant="text" icon="warning" title={t.problems(problems.length)} aria-haspopup="dialog" onClick={() => setOpen(true)}>{t.problemCount(problems.length)}</PmButton>}
      <PmDialog open={open} label={t.problemsTitle} closeLabel={t.close} actions={repair || undefined} onClose={() => setOpen(false)}>
        <ul className="pmw-problems__list">{problems.map(problem => {
          const shown = problemText(t, locale, problem)
          return <li key={problem.id}>
            <p>{shown.text}</p>
            {shown.hint && <p className="pmw-problems__hint">{shown.hint}</p>}
            {shown.details && <details className="pmw-problems__details"><summary>{t.details}</summary><pre>{shown.details}</pre></details>}
            {problem.section && <PmButton small variant="text" onClick={() => { setOpen(false); workbench.goToSection(problem.section!) }}>{t.goToPage}</PmButton>}
          </li>
        })}</ul>
      </PmDialog>
    </span>
  )
}
