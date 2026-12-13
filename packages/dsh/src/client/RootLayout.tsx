import { AssistantDock } from './AssistantDock.tsx'
import { useStartupReady } from './startup.ts'
import { Group, Panel, Separator, usePanelRef } from 'react-resizable-panels'
import { AgentActivityBar, DocumentBreadcrumb, DocumentActionDialog, type DocumentAction, DocumentView, HomePanel, PmDialog, PmDrawer, PmIcon, PmIconButton, PmMenu, SHORTCUTS, SPEECH_SETTINGS_MESSAGES, useTreeMessages, useWorkbenchState, WorkbenchApprovals, WorkbenchProvider, WorkbenchToast, WorkspaceSidebar } from '@lincyaw/workbench'
import type { Workbench } from '@lincyaw/workbench'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode, RefObject } from 'react'
import { openMcpSettings, openModelSettings, openSpeechSettings } from './settings-opener.ts'
import { Logo } from './brand.tsx'
import { DesktopUpdate } from './DesktopUpdate.tsx'
import { mainViewAgentSession } from './document-context.ts'
import { centreMinWidth, clamp, singlePaneWidth, RIGHTBAR_MAX_RATIO, RIGHTBAR_MIN, rightbarRoom, SIDE_COLLAPSE, SIDE_MAX, SIDE_MIN } from './layout.ts'
import type { LayoutActions, LayoutState, NarrowPane } from './layout.ts'
import { useClientMessages } from './messages.ts'
import { isSamePath } from './paths.ts'
import { RuntimeDiagnosticsNotice, WorkbenchRuntimeBoundary } from './runtime-diagnostics.tsx'

interface RootSlotProps {
  useStore: DshSelectorHook<LayoutState>
  useSessions: DshSelectorHook<{ byId: Record<string, { id: string, title?: string, updatedAt?: number, blank?: boolean, cwd?: string, retainedBy: { mainView?: number } }> }>
  usePanelInfo: DshSelectorHook<LayoutState['panelInfo']>
  actions: LayoutActions
  renderSlot(name: string, props?: Record<string, unknown>, options?: Record<string, unknown>): ReactNode
}

export interface RootLayoutOptions {
  workbench: Workbench
  assistant: import('./assistant-setup.tsx').AssistantSetup
  latest: DshObservable<import('./agent-turn.ts').DockTurn | null>
  services: DshObservable<DshClientContext | undefined>
  newChat(): Promise<void>
  openSettings(): void
  /** Opens a DeepSeek Harness workspace in the main view, keeping the current layout. */
  openDshWorkspace(id: string): Promise<void>
  dshWorkspaces: DshObservable<{ items: readonly { workspaceId: string, path: string }[] }>
  globalPanels: DshObservable<readonly DshSlotEntry[]>
}

type Geometry = ReturnType<typeof solveGeometry>
type Box = { left: number, top: number, width: number, height: number }

/** The component of the `root` slot: the root layout with the workbench of `options`. */
export function rootLayoutFor(options: RootLayoutOptions) {
  return function PresmiumRootLayout(props: RootSlotProps) {
    return (
      <WorkbenchProvider workbench={options.workbench} dialogActions={<WorkbenchApprovals />}>
        <WorkbenchRuntimeBoundary workbench={options.workbench}><RootLayout {...props} {...options} /></WorkbenchRuntimeBoundary>
      </WorkbenchProvider>
    )
  }
}

/** The columns' widths for the viewport: 0 for a column that is not shown. */
function solveGeometry(info: LayoutState['layoutInfo']) {
  const viewport = info.viewportWidth
  const narrow = viewport < singlePaneWidth()
  const collapsed = viewport < SIDE_COLLAPSE
  const side = narrow ? 0 : (collapsed ? info.isSideExpanded : info.isSideOpen) ? info.sideWidth : 0
  const room = rightbarRoom(viewport, side, 2)
  const available = room >= RIGHTBAR_MIN ? room : rightbarRoom(viewport, 0, 1)
  const preference = info.rightbarWidth ?? Math.round(viewport * 0.3)
  const rightbar = narrow || available < RIGHTBAR_MIN ? 0 : Math.min(available, clamp(preference, RIGHTBAR_MIN, viewport * RIGHTBAR_MAX_RATIO))
  return { viewport, narrow, collapsed, side, rightbar, track: info.hasRightbarTrack ? rightbar : 0 }
}

/** Reports the frame's width to the layout store, at most once a frame. */
function useViewportWidth(frame: RefObject<HTMLDivElement>, actions: LayoutActions): void {
  useLayoutEffect(() => {
    const element = frame.current!
    let raf: number | undefined
    const measure = () => {
      const width = element.getBoundingClientRect().width
      if (width > 0) actions.setViewportWidth(width)
    }
    measure()
    const observer = new ResizeObserver(() => {
      raf ??= requestAnimationFrame(() => {
        raf = undefined
        measure()
      })
    })
    observer.observe(element)
    return () => {
      observer.disconnect()
      if (raf !== undefined) cancelAnimationFrame(raf)
    }
  }, [actions])
}

/** The rightbar track's box in the frame: the overlay that draws the rightbar follows the resized track. */
function useRightbarBox(frame: RefObject<HTMLDivElement>, track: RefObject<HTMLDivElement>, dependencies: unknown[]): Box | undefined {
  const [box, setBox] = useState<Box>()
  useLayoutEffect(() => {
    const element = track.current
    if (!element) { setBox(undefined); return }
    const measure = () => {
      const rect = element.getBoundingClientRect()
      const origin = frame.current!.getBoundingClientRect()
      setBox(before => before?.left === rect.left - origin.left && before.top === rect.top - origin.top && before.width === rect.width && before.height === rect.height ? before : { left: rect.left - origin.left, top: rect.top - origin.top, width: rect.width, height: rect.height })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    observer.observe(frame.current!)
    return () => observer.disconnect()
  }, dependencies)
  return box
}

/** Opens the workspace root's DeepSeek Harness workspace once at startup, unless the main view's session is already in it. */
function useOpenStartupWorkspace(workbench: Workbench, dshWorkspaces: RootLayoutOptions['dshWorkspaces'], openDshWorkspace: RootLayoutOptions['openDshWorkspace'], session: { id: string, cwd?: string } | undefined): void {
  const workspaces = useSyncExternalStore(dshWorkspaces.subscribe, dshWorkspaces.getSnapshot).items
  const [root, setRoot] = useState<string>()
  const workspaceId = root ? workspaces.find(workspace => isSamePath(workspace.path, root))?.workspaceId : undefined
  const opened = useRef(false)
  useEffect(() => {
    let active = true
    void workbench.client.readWorkbenchInfo().then(answer => { if (active) setRoot(answer.root) }).catch(() => {})
    return () => { active = false }
  }, [workbench])
  useEffect(() => {
    if (!root || opened.current) return
    if (session?.cwd && isSamePath(session.cwd, root)) {
      opened.current = true
      return
    }
    if (!workspaceId) return
    opened.current = true
    void openDshWorkspace(workspaceId).catch(() => { opened.current = false })
  }, [root, workspaceId, openDshWorkspace, session?.id, session?.cwd])
}

/** The page's title: the main view's session, else the open document. */
function useDocumentTitle(sessionTitle: string | undefined, documentTitle: string | undefined): void {
  useEffect(() => {
    const title = sessionTitle ?? documentTitle
    document.title = title ? `${title} — Presmium` : 'Presmium'
  }, [sessionTitle, documentTitle])
}

function RootLayout({ latest, assistant, services, newChat, useStore, useSessions, usePanelInfo, actions, renderSlot, workbench, openSettings, openDshWorkspace, dshWorkspaces, globalPanels }: RootSlotProps & RootLayoutOptions) {
  const info = useStore(state => state.layoutInfo)
  const activePanel = usePanelInfo(panel => panel.activePanelId)
  const t = useClientMessages(workbench)
  useStartupReady(workbench)
  const document_ = useWorkbenchState(state => state.document)
  const retainedDocument = useRef(false)
  if (document_ !== undefined) retainedDocument.current = true
  const documentTitle = useWorkbenchState(state => state.documents?.documents.find(doc => doc.dir === state.document)?.title)
  const session = useSessions(state => mainViewAgentSession(state.byId))
  const frame = useRef<HTMLDivElement>(null)
  const rightbarTrack = useRef<HTMLDivElement>(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [commandHost, setCommandHost] = useState<HTMLDivElement | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [reviewHost, setReviewHost] = useState<HTMLDivElement | null>(null)
  const [actionDialog, setActionDialog] = useState<DocumentAction>()
  const [drawerOpen, setDrawerOpen] = useState(false)
  const tt = useTreeMessages()
  const geometry = solveGeometry(info)
  const { narrow, collapsed } = geometry
  const sidePanelRef = usePanelRef()
  const focused = focusMode && document_ !== undefined && activePanel === null
  const sideShown = !focused && !narrow && (collapsed ? info.isSideExpanded : info.isSideOpen)
  useLayoutEffect(() => {
    if (sideShown) sidePanelRef.current?.expand()
    else sidePanelRef.current?.collapse()
  }, [sideShown, narrow, info.narrowPane, sidePanelRef])

  const rightbarBox = useRightbarBox(frame, rightbarTrack, [info.isRightbarOpen, info.hasRightbarTrack, info.isRightbarFullscreen, info.isConversationOpen, sideShown, narrow])
  useViewportWidth(frame, actions)

  const materialId = useWorkbenchState(state => state.materialWriting?.id)
  useEffect(() => {
    if (!materialId) return
    actions.selectPanel(null)
    actions.showDocumentTree()
    actions.setConversationOpen(true)
  }, [materialId, actions])
  const opened = useRef({ document: document_, narrow })
  useEffect(() => {
    // Entering the single-pane layout keeps the document the author was viewing on desktop.
    // Once narrow, explicit navigation to history, chat or the document list remains the user's choice.
    const documentChanged = document_ !== opened.current.document
    const enteredNarrow = narrow && !opened.current.narrow
    if (document_ !== undefined && narrow && (documentChanged || enteredNarrow) && !info.isConversationOpen) actions.showNarrowPane('preview')
    if (document_ === undefined && narrow && info.narrowPane === 'preview') actions.showNarrowPane('documents')
    opened.current = { document: document_, narrow }
  }, [document_, narrow, actions, info.narrowPane, info.isConversationOpen])

  useOpenStartupWorkspace(workbench, dshWorkspaces, openDshWorkspace, session)
  useDocumentTitle(session?.title, documentTitle)

  const sidebar = useMemo(() => renderSlot('sidebar', { collapsed: false, width: narrow ? geometry.viewport : Math.max(geometry.side, 264) }), [renderSlot, narrow, geometry.viewport, geometry.side])
  const conversation = useMemo(() => renderSlot('main', {}, { entryKey: 'conversation' }), [renderSlot])
  const overlays = useMemo(() => renderSlot('shell.overlay', {}), [renderSlot])
  const bottom = useMemo(() => renderSlot('shell.bottom', {}), [renderSlot])
  const panel = activePanel !== null ? renderSlot('main', {}, { entryKey: activePanel }) : null
  const rightbar = renderSlot('rightbar', { width: rightbarBox?.width ?? geometry.rightbar, viewportWidth: geometry.viewport, canShow: geometry.rightbar > 0 })

  const showHome = () => {
    actions.selectPanel(null)
    workbench.closeDocument()
    if (narrow) { actions.setConversationOpen(false); actions.showNarrowPane('documents') }
  }
  useEffect(() => { if (!narrow) setDrawerOpen(false) }, [narrow])
  useEffect(() => { void workbench.tree.load() }, [workbench])

  const pane: NarrowPane = narrow ? info.isConversationOpen ? 'conversation' : info.narrowPane : 'documents'
  const documentShown = panel === null && document_ !== undefined && (!narrow || pane !== 'documents')
  const dockVisible = panel === null && !focused && (narrow ? pane === 'conversation' : info.isConversationOpen)
  const centre = <>
    {panel !== null && <div className="pmw-frame__panel" data-pmw-slot={`main:${activePanel}`}>{panel}</div>}
    {retainedDocument.current && <div className="pmw-frame__document" hidden={!documentShown}>
      <DocumentView active={documentShown} onFocusMode={setFocusMode} reviewHost={documentShown && dockVisible ? reviewHost : null} actionHost={documentShown ? commandHost : null} framed />
    </div>}
    {panel === null && (document_ === undefined || (narrow && pane === 'documents')) && <HomePanel actionHost={narrow ? null : commandHost} />}
  </>

  return (
    <div
      ref={frame}
      className="pmw-frame pm-ui"
      data-narrow={narrow || undefined}
      data-collapsed={collapsed || undefined}
      data-pane={narrow ? pane : undefined}
      data-rightbar-fullscreen={info.isRightbarFullscreen || undefined}
    >
      <a className="pmw-frame__skip" href="#pmw-centre">{t.skip}</a>
      <PmDrawer open={narrow && drawerOpen} label={tt.tree} size="sidebar" onClose={() => setDrawerOpen(false)}>
        <WorkspaceSidebar onDocumentAction={setActionDialog} onHome={showHome} settings={{ label: t.settings, open: () => { setDrawerOpen(false); openSettings() } }} onNavigate={() => setDrawerOpen(false)} closeLabel={tt.closeSidebar} onClose={() => setDrawerOpen(false)} />
      </PmDrawer>
      {actionDialog && <DocumentActionDialog {...actionDialog} onClose={() => setActionDialog(undefined)} />}
      <WorkbenchToast />

      <RuntimeDiagnosticsNotice workbench={workbench} />
      <Group className="pmw-frame__panels" disabled={narrow} onLayoutChanged={(layout, meta) => {
        if (!meta.isUserInteraction) return
        const width = info.viewportWidth
        if (layout.sessions !== undefined) actions.setSideWidth(layout.sessions * width / 100)
        if (layout.sessions === 0 && sideShown) actions.toggleSidebar()
        if (layout.rightbar !== undefined) actions.setRightbarWidth(layout.rightbar * width / 100)
      }}>
        {/* Collapsed, not hidden, on a wide screen: a hidden panel's box sits at the page's corner, and react-resizable-panels takes the gap from it to the centre (the activity bar) for a handle. */}
        <Panel id="sessions" panelRef={sidePanelRef} groupResizeBehavior="preserve-pixel-size" collapsible collapsedSize={0} defaultSize={info.sideWidth} minSize={narrow ? 0 : SIDE_MIN} maxSize={SIDE_MAX} className="pmw-frame__side-panel" hidden={narrow}>
          <div className="pmw-frame__sidebar" data-pmw-slot="sidebar" data-activity="documents" data-shown={sideShown || undefined}>
            {!narrow && <WorkspaceSidebar onDocumentAction={setActionDialog} onHome={showHome} settings={{ label: t.settings, open: openSettings }} />}
          </div>
        </Panel>
        {sideShown && <Separator className="pmw-frame__handle" data-side="side" aria-label={t.resize} />}
        <Panel id="centre" minSize={narrow ? 0 : centreMinWidth()} className="pmw-frame__centre-panel">
          <div className="pmw-frame__column">
            {!focused && <AppBar commandHost={setCommandHost} workbench={workbench} info={info} actions={actions} activePanel={activePanel} globalPanels={globalPanels} pane={pane} narrow={narrow} openSettings={openSettings} openHelp={() => setHelpOpen(true)} openDrawer={() => setDrawerOpen(true)} />}
            <main id="pmw-centre" className="pmw-frame__centre" aria-label={documentTitle ?? t.centre}>{centre}
              <AssistantDock narrow={narrow} latest={latest} workbench={workbench} setup={assistant} services={services} newChat={newChat}
                session={session} title={documentTitle} actions={actions} sidebar={sidebar} conversation={conversation}
                history={info.activity === 'sessions'} reviewHost={setReviewHost} visible={dockVisible} />
            </main>
          </div>
        </Panel>
        {!narrow && info.isRightbarOpen && !info.isRightbarFullscreen && geometry.track > 0 && (
          <>
            <Separator className="pmw-frame__handle" data-side="rightbar" aria-label={t.resize} />
            <Panel id="rightbar" groupResizeBehavior="preserve-pixel-size" defaultSize={geometry.track} minSize={RIGHTBAR_MIN} maxSize="70%"><div className="pmw-frame__rightbar-track" ref={rightbarTrack} /></Panel>
          </>
        )}
      </Group>
      <div className="pmw-frame__rightbar pmw-frame__rightbar-overlay" data-pmw-slot="rightbar" style={info.isRightbarFullscreen ? { right: 0, width: geometry.viewport } : rightbarBox ?? { right: 0, width: geometry.track }}>{rightbar}</div>

      <div className="pmw-frame__bottom" data-pmw-slot="shell.bottom">{bottom}</div>
      <div className="pmw-frame__overlay" data-pmw-slot="shell.overlay">{overlays}</div>

      <PmDialog open={helpOpen} label={t.help} closeLabel={t.close} onClose={() => setHelpOpen(false)}>
        <ul className="pmw-help">{t.helpItems.map(item => <li key={item}>{item.replace('{undo}', SHORTCUTS.undo).replace('{redo}', SHORTCUTS.redo)}</li>)}</ul>
      </PmDialog>
    </div>
  )
}

interface AppBarProps {
  commandHost(node: HTMLDivElement | null): void
  workbench: Workbench
  info: LayoutState['layoutInfo']
  actions: LayoutActions
  activePanel: string | null
  globalPanels: RootLayoutOptions['globalPanels']
  pane: NarrowPane
  narrow: boolean
  openSettings(): void
  openHelp(): void
  openDrawer(): void
}

/**
 * The bar across the top, as an editor has: the brand and where the author is (the documents, the open document or a
 * global panel), then operations waiting for the author's approval, the AI assistant, more (plugins, automation), settings and help. On a narrow screen the places
 * are the panes it switches between.
 */
/** The settings menu's entries that open a page of Settings directly (the whole dialog until it can). */
const SETTINGS_SECTIONS: Record<string, () => boolean> = { 'presmium-models': openModelSettings, 'presmium-speech': openSpeechSettings, 'presmium-mcp': openMcpSettings }

/**
 * Presmium Cloud's console (sharing, access tokens for other AI assistants), when this Studio runs in the cloud: the
 * cloud's page that opens Studio leaves the console's address in this origin's storage. Other AI assistants connect
 * there with the console's access tokens, so the menu offers the console in place of the MCP connection.
 */
function cloudConsole(): string | undefined {
  try {
    const url = new URL('settings', `${(localStorage.getItem('presmium.cloud.console') ?? '').replace(/\/*$/, '')}/`)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : undefined
  } catch {
    return undefined
  }
}

function AppBar({ commandHost, workbench, info, actions, activePanel, globalPanels, pane, narrow, openSettings, openHelp, openDrawer }: AppBarProps) {
  const tt = useTreeMessages()
  const t = useClientMessages(workbench)
  const locale = useWorkbenchState(state => state.locale)
  const document_ = useWorkbenchState(state => state.document)
  const documentTitle = useWorkbenchState(state => state.documents?.documents.find(doc => doc.dir === state.document)?.title)
  const working = useWorkbenchState(state => Boolean(state.review?.running))
  const panels = useSyncExternalStore(globalPanels.subscribe, globalPanels.getSnapshot)
  const [consoleUrl] = useState(cloudConsole)
  const chatShown = narrow ? pane === 'conversation' || pane === 'sessions' : info.isConversationOpen
  const more = panels.map(({ options }) => ({ id: options.id!, label: typeof options.label === 'function' ? options.label() : options.label ?? options.id! }))
  const panelLabel = activePanel === null ? undefined : more.find(item => item.id === activePanel)?.label
  const atDocuments = activePanel === null && (narrow ? pane === 'documents' : document_ === undefined)
  const atDocument = activePanel === null && document_ !== undefined && (!narrow || pane !== 'documents')

  const showDocuments = () => {
    actions.selectPanel(null)
    workbench.closeDocument()
    if (narrow) { actions.setConversationOpen(false); actions.showNarrowPane('documents') }
  }
  const showDocument = () => {
    actions.selectPanel(null)
    if (narrow) actions.showNarrowPane('preview')
  }
  const toggleAssistant = () => {
    if (!chatShown) actions.revealConversation()
    else {
      actions.setConversationOpen(false)
      actions.showNarrowPane(document_ === undefined ? 'documents' : 'preview')
    }
  }

  return (
    <nav className="pm-ui-appbar pmw-appbar" aria-label={t.activity} data-pm-window-drag>
      {narrow && <PmIconButton icon="menu" label={tt.openSidebar} onClick={openDrawer} />}
      {!narrow && !info.isSideOpen && <span className="pmw-appbar__brand"><Logo /><span className="pmw-brand-name">{t.product}</span></span>}
      <ol className="pmw-appbar__places">
        <li>
          <button type="button" className="pmw-appbar__place" data-activity="documents" title={t.documents} aria-current={atDocuments ? 'page' : undefined} onClick={showDocuments}>
            {document_ === undefined ? tt.home : <PmIcon name="home" />}
          </button>
        </li>
        {document_ !== undefined && <DocumentBreadcrumb compact={narrow} />}
        {document_ !== undefined && (
          <li>
            <button type="button" className="pmw-appbar__place pmw-appbar__title" data-activity="document" title={documentTitle ?? t.document} aria-current={atDocument ? 'page' : undefined} onClick={showDocument}>
              <span className="pmw-appbar__current">{documentTitle ?? t.document}</span>
            </button>
          </li>
        )}
        {panelLabel && <li><span className="pmw-appbar__place" aria-current="page"><span className="pmw-appbar__label">{panelLabel}</span></span></li>}
      </ol>
      <span className="pmw-spacer" />
      <div ref={commandHost} className="pmw-appbar__actions" />
      {!chatShown && <AgentActivityBar />}
      <DesktopUpdate />
      <span className="pmw-appbar__approvals" data-activity="approvals"><WorkbenchApprovals density={narrow ? 'touch' : 'compact'} /></span>
      <button type="button" className="pmw-appbar__button pmw-appbar__assistant" data-activity="assistant" title={t.assistant} aria-label={t.assistant} aria-pressed={chatShown} onClick={toggleAssistant}>
        <PmIcon name="sparkle" />
        {working && <span className="pmw-appbar__busy" aria-hidden="true" />}
      </button>
      <span className="pmw-appbar__divider" aria-hidden="true" />
      <span className="pmw-appbar__more" data-activity="settings">
        <PmMenu label={t.settings} icon="more" items={[{ id: 'presmium-settings', label: t.preferences }, { id: 'presmium-models', label: t.modelSetup.title }, { id: 'presmium-speech', label: SPEECH_SETTINGS_MESSAGES[locale].title }, ...consoleUrl ? [] : [{ id: 'presmium-mcp', label: t.mcp }], ...more, { id: 'presmium-help', label: t.help, icon: 'help' }, ...consoleUrl ? [{ id: 'presmium-cloud-console', label: t.cloudConsole, icon: 'external' as const, separator: true }] : []]} onSelect={id => {
          if (id === 'presmium-help') { openHelp(); return }
          if (id === 'presmium-settings') { openSettings(); return }
          if (id === 'presmium-cloud-console') { window.open(consoleUrl, '_blank', 'noopener'); return }
          const section = SETTINGS_SECTIONS[id]
          if (section) { if (!section()) openSettings(); return }
          actions.selectPanel(activePanel === id ? null : id)
          if (narrow) actions.showNarrowPane('documents')
        }} />
      </span>
    </nav>
  )
}
