import { Modal } from '@deepseek-ai/dsh-client-ui-primitives'
import { MaterialsDialog, PmIconButton, WorkbenchApprovals, WorkbenchProvider } from '@lincyaw/workbench'
import type { Workbench } from '@lincyaw/workbench'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ReactNode } from 'react'
import { AssistantDock } from './AssistantDock.tsx'
import { mainViewAgentSession } from './document-context.ts'
import type { LayoutActions, LayoutState } from './layout.ts'
import { useClientMessages } from './messages.ts'
import { isSamePath } from './paths.ts'
import { RootLayout } from './RootLayout.tsx'
import { WorkbenchRuntimeBoundary } from './runtime-diagnostics.tsx'
import { openMcpSettings, openSpeechSettings } from './settings-opener.ts'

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
  materials: DshObservable<{ documentId?: string } | undefined> & { set(value: undefined): void }
  newChat(): Promise<void>
  openSettings(): void
  openDshWorkspace(id: string): Promise<void>
  dshWorkspaces: DshObservable<{ items: readonly { workspaceId: string, path: string }[] }>
  globalPanels: DshObservable<readonly DshSlotEntry[]>
}

/** Opens the workspace root's Harness workspace once, unless the main view's session is already in it. */
function useOpenStartupWorkspace({ workbench, dshWorkspaces, openDshWorkspace }: RootLayoutOptions, session: { id: string, cwd?: string } | undefined): void {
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

const sections: Record<string, () => boolean> = { 'presmium-speech': openSpeechSettings, 'presmium-mcp': openMcpSettings }

/** Only Studio owns Harness slots, session subscriptions and its modal stack. */
export function rootLayoutFor(options: RootLayoutOptions) {
  const { workbench, assistant, latest, services, newChat, openSettings, globalPanels } = options
  function StudioLayout({ useStore, usePanelInfo, useSessions, actions, renderSlot }: RootSlotProps) {
    const info = useStore(state => state.layoutInfo)
    const activePanel = usePanelInfo(panel => panel.activePanelId)
    const t = useClientMessages(workbench)
    const session = useSessions(state => mainViewAgentSession(state.byId))
    const writing = useSyncExternalStore(options.materials.subscribe, options.materials.getSnapshot)
    useOpenStartupWorkspace(options, session)
    const panels = useSyncExternalStore(globalPanels.subscribe, globalPanels.getSnapshot)
    const more = panels.map(({ options }) => ({ id: options.id!, label: typeof options.label === 'function' ? options.label() : options.label ?? options.id! }))
    const panelLabel = more.find(item => item.id === activePanel)?.label
    const closePanel = () => actions.selectPanel(null)
    const panel = activePanel !== null ? renderSlot('main', {}, { entryKey: activePanel }) : null
    return <>
      {writing && <MaterialsDialog documentId={writing.documentId} onClose={() => options.materials.set(undefined)} />}
      <RootLayout workbench={workbench} info={info} actions={actions} openSettings={openSettings}
      openSection={id => {
        if (id === 'presmium-models') return assistant.openModels()
        const section = sections[id]
        if (section) { if (!section()) openSettings() }
        else actions.selectPanel(id)
      }}
      studio={{ renderSlot, more, sessionTitle: session?.title,
        dock: props => <AssistantDock {...props} latest={latest} workbench={workbench} setup={assistant} services={services} newChat={newChat}
          session={session} actions={actions} history={info.activity === 'sessions'} />,
        panel: panel !== null && panelLabel !== undefined && <Modal key={activePanel} open headless title={panelLabel} onClose={closePanel}>
          <div className="pmw-panel-dialog pm-ui">
            <div className="pmw-panel-dialog__close"><PmIconButton icon="close" label={t.close} onClick={closePanel} /></div>
            <div className="pmw-frame__panel" data-pmw-slot={`main:${activePanel}`}>{panel}</div>
          </div>
        </Modal>,
      }} />
    </>
  }
  return function PresmiumRootLayout(props: RootSlotProps) {
    return <WorkbenchProvider workbench={workbench} dialogActions={<WorkbenchApprovals />}>
      <WorkbenchRuntimeBoundary workbench={workbench}><StudioLayout {...props} /></WorkbenchRuntimeBoundary>
    </WorkbenchProvider>
  }
}
