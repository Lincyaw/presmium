import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { createRoot } from 'react-dom/client'
import { connectAgentActivity, connectAuthoringClient, connectAuthoringWindow, setDraftStorage, Workbench, WorkbenchApprovals, WorkbenchProvider, workspaceClient } from '@lincyaw/workbench'
import type { Locale } from '@lincyaw/workbench'
import { desktopDrafts, rememberPreference } from './desktop-profile.ts'
import { DesktopHistory } from './desktop-history.tsx'
import { MATH_EDITOR_ROUTE } from '../math-editor.ts'
import { desktopAssistant } from './desktop-assistant.ts'
import { desktopLayout, readPreference, writePreference } from './desktop-layout.ts'
import { DESKTOP_MESSAGES } from './desktop-messages.ts'
import { connectLaunchTarget, parseLaunchTarget } from './launch-target.ts'
import { createObservable } from './observable.ts'
import { RootLayout } from './RootLayout.tsx'
import { readOpenDocument, restoreRootReturnPoint } from './root-reload.ts'
import { runtimeDiagnostics, WorkbenchRuntimeBoundary } from './runtime-diagnostics.tsx'
import { workspaceSubscriptions } from './workspace-events.ts'

const DesktopSettings = lazy(() => import('./desktop-settings.tsx'))
const APPEARANCE = 'presmium.desktop.appearance'

/** First committed document list, then the first mounted, visible, editable body. Neither waits for preview or AI. */
function markReady(stage: 'workspace' | 'editor') {
  const data = document.documentElement.dataset
  if (data[`${stage}Ready`]) return
  const name = `presmium:${stage}-ready`
  const mark = performance.mark(name)
  data[`${stage}ReadyMs`] = String(mark.startTime)
  data[`${stage}Ready`] = 'true'
  if (stage === 'editor') window.dispatchEvent(new Event(name))
}

export function startDesktop(locale: Locale, isDark: boolean, recoveryPending: boolean) {
  setDraftStorage(desktopDrafts)
  const id = document.documentElement.dataset.workspaceId
  const workspaceId = id && id !== '__PM_WORKSPACE__' ? id : undefined
  const address = workspaceId ? { key: `presmium.desktop.document.v1:${workspaceId}`, remember: rememberPreference } : undefined
  const layout = desktopLayout(workspaceId)
  const settings = createObservable<string | undefined>(undefined)
  const cleanups: (() => void)[] = []
  const client = workspaceClient('api/presmium/', workspaceSubscriptions({ effect: start => { cleanups.push(start()) } }))
  client.mathEditor = new URL(MATH_EDITOR_ROUTE, document.baseURI).href
  client.openSpeechSettings = () => { settings.set('presmium-speech'); return true }
  const workbench = new Workbench({ client, locale, isDark })
  if (workspaceId) workbench.tree.scopeRecent(workspaceId, rememberPreference)
  const openAssistant = desktopAssistant(workbench)
  const openSettings = () => settings.set('presmium-settings')
  const openSection = (section: string) => {
    if (section === 'presmium-models') void openAssistant({ kind: 'models' })
    else settings.set(section)
  }
  cleanups.push(() => workbench.dispose(), runtimeDiagnostics(workbench).start())
  // Start the list, tree and source in parallel with React. Only a return address is retained; DocumentSession
  // checks the current workspace and source identity before it adopts any content from the service.
  const restore = () => address ? restoreRootReturnPoint(workbench, readOpenDocument(address.key), address) : () => {}
  cleanups.push(connectLaunchTarget(workbench, restore, () => layout.actions.showNarrowPane('preview'), undefined, address))
  if (!parseLaunchTarget(location.hash)) void workbench.loadDocuments()
  cleanups.push(connectAuthoringClient(workbench), connectAuthoringWindow(workbench), connectAgentActivity(workbench))

  function Desktop() {
    const { layoutInfo } = useSyncExternalStore(layout.subscribe, layout.getSnapshot)
    const section = useSyncExternalStore(settings.subscribe, settings.getSnapshot)
    const language = useSyncExternalStore(workbench.subscribe, () => workbench.state.locale)
    const loaded = useSyncExternalStore(workbench.subscribe, () => Boolean(workbench.state.documents))
    const [appearance, setAppearance] = useState(() => {
      const value = readPreference(APPEARANCE)
      return value === 'light' || value === 'dark' ? value : 'system'
    })
    const d = DESKTOP_MESSAGES[language]
    useEffect(() => {
      if (loaded && recoveryPending) workbench.tree.toast(DESKTOP_MESSAGES[locale].recoveryPending)
    }, [loaded])
    const host = useMemo(() => ({
      workspaceId, assistant: { open: openAssistant, label: d.openAssistant, hint: d.assistantHint },
      editorReady: () => markReady('editor'),
    }), [d])
    useLayoutEffect(() => { if (loaded) markReady('workspace') }, [loaded])
    useLayoutEffect(() => {
      const system = matchMedia('(prefers-color-scheme: dark)')
      const sync = () => {
        const dark = appearance === 'system' ? system.matches : appearance === 'dark'
        document.documentElement.classList.toggle('dark', dark)
        document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
        workbench.setDark(dark)
      }
      sync()
      system.addEventListener('change', sync)
      return () => system.removeEventListener('change', sync)
    }, [appearance])
    useEffect(() => {
      const keydown = (event: KeyboardEvent) => {
        if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey || !(event.metaKey || event.ctrlKey)) return
        if (event.key !== ',' && event.key !== '/' || document.querySelector('[role=dialog], [role=menu]')) return
        event.preventDefault()
        openSettings()
      }
      window.addEventListener('keydown', keydown)
      return () => window.removeEventListener('keydown', keydown)
    }, [])
    return <WorkbenchProvider workbench={workbench} windowHost={host} dialogActions={<WorkbenchApprovals />}>
      <DesktopHistory workbench={workbench} />
      <WorkbenchRuntimeBoundary workbench={workbench}>
        <RootLayout workbench={workbench} info={layoutInfo} actions={layout.actions} openSettings={openSettings} openSection={openSection}
          openAssistant={() => void openAssistant()} assistantHelp={d.assistantHelp} />
        {section && <Suspense fallback={null}><DesktopSettings section={section} appearance={appearance}
          setAppearance={value => { writePreference(APPEARANCE, value); setAppearance(value) }} close={() => settings.set(undefined)} /></Suspense>}
      </WorkbenchRuntimeBoundary>
    </WorkbenchProvider>
  }
  const root = createRoot(document.getElementById('root')!)
  root.render(<Desktop />)
  window.addEventListener('pagehide', event => {
    if (event.persisted) return
    root.unmount()
    for (const stop of cleanups.reverse()) stop()
  })
}
