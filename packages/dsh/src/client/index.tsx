import { openAppSettings, registerSettingsLauncher } from './settings-launcher.tsx'
import { defineStore } from '@deepseek-ai/dsh-client-store'
import { connectAgentActivity, connectAuthoringClient, connectAuthoringWindow, localeOf, setDraftStorage, Workbench, workspaceClient } from '@lincyaw/workbench'
import type { Locale } from '@lincyaw/workbench'
import { workspaceSubscriptions } from './workspace-events.ts'
import { MATH_EDITOR_ROUTE } from '../math-editor.ts'
import { registerAuthorSettings } from './author-settings.ts'
import { registerSpeechSettings } from './speech-settings.tsx'
import { openSpeechSettings } from './settings-opener.ts'
import { registerBrand } from './brand.tsx'
import { CLIENT_ID, isBootEntryLoaded, ROOT_CHILDREN, UI_LAYOUT, UI_SIDEBAR } from './contract.ts'
import { editorClientId, syncDocumentContext } from './document-context.ts'
import { FALLBACK_PANEL, registerFallbackLayout } from './fallback.tsx'
import { layoutSpec, LayoutController } from './layout.ts'
import { desktopDrafts, openDesktopProfile, rememberPreference } from './desktop-profile.ts'
import { DESKTOP_MESSAGES } from './desktop-messages.ts'
import { connectLaunchTarget } from './launch-target.ts'
import { CLIENT_MESSAGES } from './messages.ts'
import { registerNavigationShell } from './navigation-shell.tsx'
import { createObservable } from './observable.ts'
import { isSamePath } from './paths.ts'
import { registerAgentRequests } from './agent-requests.ts'
import { registerSessionActivities } from './session-activities.ts'
import { registerAgentTurn } from './agent-turn.ts'
import { registerAssistantSetup } from './assistant-setup.tsx'
import { registerModelSetup } from './model-setup.tsx'
import { rootLayoutFor } from './studio-layout.tsx'
import { beginRootReload, readOpenDocument, restoreRootReturnPoint, saveRootReturnPoint } from './root-reload.ts'
import { registerSourceLinks } from './source-links.tsx'
import { registerWorkbenchKeys } from './workbench-keys.ts'
import { runtimeDiagnostics } from './runtime-diagnostics.tsx'
import { DSH_THEME_TOKENS, syncDarkClass, ThemePresenter } from './theme.ts'

export const inject = ['slots', 'theme', 'locale', 'shortcuts']

// The studio's one language source: the language chosen in Settings, else the browser's.
function workbenchLocale(active: string | undefined): Locale {
  return localeOf(active) ?? localeOf(navigator.language) ?? 'en'
}

export function apply(ctx: DshClientContext): void {
  const nativeLayout = isBootEntryLoaded(UI_LAYOUT)
  const reload = nativeLayout ? { reloading: false } : beginRootReload()
  if (reload.reloading) return
  const uiWorkspace = new Promise<DshClientContext['uiWorkspace']>(resolve => ctx.inject(['uiWorkspace'], inner => resolve(inner.uiWorkspace)))
  const dshWorkspaces = createObservable<ReturnType<DshClientContext['workspaces']['list']['getSnapshot']>>({ items: [] })
  // Register the root before the renderer boots; remote-backed workspace data follows later.
  ctx.inject(['workspaces'], inner => inner.effect(() => {
    const update = () => dshWorkspaces.set(inner.workspaces.list.getSnapshot())
    update()
    return inner.workspaces.list.subscribe(update)
  }, 'presmium: workspace list'))
  const desktop = (window as Window & { presmiumDesktopReady?: Promise<void> }).presmiumDesktopReady
  if (desktop) setDraftStorage(desktopDrafts)
  const workbench = new Workbench({ client: workspaceClient('api/presmium/', workspaceSubscriptions(ctx)), locale: workbenchLocale(ctx.locale.getLocale().active) })
  workbench.client.openSpeechSettings = openSpeechSettings
  workbench.client.mathEditor = new URL(MATH_EDITOR_ROUTE, document.baseURI).href
  ctx.effect(() => connectAuthoringClient(workbench, editorClientId), 'presmium: authoring client control')
  ctx.effect(() => connectAuthoringWindow(workbench), 'presmium: authoring window control')
  ctx.effect(() => connectAgentActivity(workbench), 'presmium: agent activity')
  const dockServices = createObservable<DshClientContext | undefined>(undefined)
  ctx.inject(['sessions', 'conversation', 'remote', 'remote.session', 'remote.workspace'], inner => inner.effect(() => {
    dockServices.set(inner)
    return () => dockServices.set(undefined)
  }, 'presmium: compact conversation controls'))
  const latest = registerAgentTurn(ctx, workbench)
  registerSessionActivities(ctx, workbench)
  ctx.effect(() => runtimeDiagnostics(workbench).start(), 'presmium: runtime diagnostics')
  let showEditor = (layout: DshClientContext['layout']) => layout.selectPanel(FALLBACK_PANEL)
  let showAssistant = () => {}
  registerSourceLinks(ctx, workbench, layout => showEditor(layout))
  ctx.effect(() => () => {
    workbench.dispose()
    if (!nativeLayout) saveRootReturnPoint(workbench)
  }, 'presmium: workbench')
  syncDocumentContext(ctx, workbench)
  registerWorkbenchKeys(ctx, workbench)
  const assistant = registerAssistantSetup(ctx, workbench)
  const materials = createObservable<{ documentId?: string } | undefined>(undefined)
  const accept = registerAgentRequests(ctx, workbench, assistant, documentId => materials.set({ documentId }))
  registerModelSetup(ctx, workbench, assistant.refresh)
  ctx.effect(() => ctx.locale.subscribe(() => workbench.setLocale(workbenchLocale(ctx.locale.getLocale().active))), 'presmium: language')
  ctx.effect(() => ctx.theme.overrideTokens(CLIENT_ID, DSH_THEME_TOKENS), 'presmium: 书卷 tokens')
  ctx.effect(() => {
    const sync = (snapshot: DshThemeSnapshot) => workbench.setDark(syncDarkClass(snapshot))
    sync(ctx.theme.getTheme())
    return ctx.on('theme/change', sync)
  }, 'presmium: light and dark')

  if (nativeLayout) {
    // Its default conversation view does not mount HomePanel, so the host owns this first read.
    void workbench.loadDocuments()
    registerFallbackLayout(ctx, workbench)
  } else {
    ctx.effect(() => {
      const presenter = new ThemePresenter()
      presenter.apply(ctx.theme.getTheme())
      const off = ctx.on('theme/change', (snapshot: DshThemeSnapshot) => presenter.apply(snapshot))
      return () => {
        off()
        presenter.dispose()
      }
    }, 'presmium: theme presenter')
    ctx.effect(() => {
      const handle = defineStore(layoutSpec())
      const instance = handle.create()
      showAssistant = () => instance.actions.revealConversation()
      const globalPanels = createObservable<readonly DshSlotEntry[]>([])
      const newChat = async () => {
        const { root } = await workbench.client.readWorkbenchInfo()
        const workspace = dshWorkspaces.getSnapshot().items.find(item => root && isSamePath(item.path, root))
        if (workspace) (await uiWorkspace).startSession(workspace.workspaceId)
      }
      registerNavigationShell(ctx, workbench, instance, globalPanels)
      const store = { ...handle, create: () => instance }
      const mainKeys = () => ctx.slots.entries('main').flatMap(entry => (entry.options.key === undefined ? [] : [entry.options.key]))
      const layout = new LayoutController(instance.actions, id => mainKeys().includes(id), {
        getSnapshot: () => instance.getSnapshot().panelInfo,
        subscribe: listener => instance.subscribe(listener),
      })
      showEditor = () => layout.showDocument()
      const openSettings = openAppSettings
      const disposePanelInfo = ctx.slots.provideRoot({ hooks: { panelInfo: layout.panelInfo } })
      const disposeRoot = ctx.slots.register({ name: 'root', locale: 'common', children: {
        ...ROOT_CHILDREN,
        ...(isBootEntryLoaded(UI_SIDEBAR) ? {} : { 'sidebar.panellist': { kind: 'list', scope: 'root' } as const }),
      }, store }, rootLayoutFor({
        workbench,
        openSettings,
        newChat, services: dockServices, assistant, latest, materials,
        openDshWorkspace: id => uiWorkspace.then(service => service.openWorkspace(id, () => layout.preserveNextConversation())),
        dshWorkspaces,
        globalPanels,
      }))
      const disposeService = ctx.reflect.provide('layout', layout)
      const binding = { code: 'KeyB', modifiers: ['primary', 'alt'] }
      const disposeShortcut = ctx.shortcuts.register({
        id: 'sidebar.left.toggle',
        label: () => CLIENT_MESSAGES[workbench.state.locale].toggleSide,
        aliases: ['sidebar', 'toggle left sidebar'],
        defaults: {
          'desktop:macos': { code: 'KeyB', modifiers: ['primary'] },
          'desktop:windows': { code: 'KeyB', modifiers: ['primary'] },
          'desktop:linux': { code: 'KeyB', modifiers: ['primary'] },
          'web:macos': binding,
          'web:windows': binding,
        },
        regions: ['page', 'editable'],
        modals: [],
        resolve: () => ({ status: 'handled', run: () => layout.toggleSidebar() }),
      })
      const retain = () => instance.actions.retainMainPanels(mainKeys())
      const disposePanels = ctx.slots.subscribe('main', retain)
      retain()
      return () => {
        disposeShortcut()
        layout.dispose()
        disposePanels()
        disposeService()
        disposeRoot()
        disposePanelInfo()
      }
    }, 'presmium: the root layout and ctx.layout')
  }
  registerBrand(ctx, workbench, assistant.readiness)
  registerAuthorSettings(ctx)
  registerSettingsLauncher(ctx, workbench)
  registerSpeechSettings(ctx, workbench)
  ctx.inject(['layout'], inner => inner.effect(() => {
    const connect = (workspaceId?: string) => {
      const address = workspaceId ? { key: `presmium.desktop.document.v1:${workspaceId}`, remember: rememberPreference } : undefined
      const restore = () => address ? restoreRootReturnPoint(workbench, readOpenDocument(address.key), address)
        : nativeLayout ? () => {} : restoreRootReturnPoint(workbench, reload.point)
      return connectLaunchTarget(workbench, restore, () => showEditor(inner.layout), () => showAssistant(), address, accept)
    }
    if (!desktop) return connect()
    let disposed = false, close: (() => void) | undefined
    const navigation = workbench.documentNavigationVersion
    void desktop.then(() => openDesktopProfile()).then(profile => {
      if (disposed || !profile) return
      workbench.tree.scopeWorkspace(profile.workspaceId, rememberPreference)
      if (profile.incomplete) workbench.tree.toast(DESKTOP_MESSAGES[workbench.state.locale].recoveryPending, 'danger')
      if (navigation === workbench.documentNavigationVersion) close = connect(profile.workspaceId)
    }).catch(() => {
      if (!disposed) workbench.tree.toast(DESKTOP_MESSAGES[workbench.state.locale].loadFailed, 'danger')
    })
    return () => { disposed = true; close?.() }
  }, 'presmium: launch target and root return point'))
}
