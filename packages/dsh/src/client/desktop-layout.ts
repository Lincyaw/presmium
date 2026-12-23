import { clamp, layoutSpec, SIDE_COLLAPSE, SIDE_MAX, SIDE_MIN, singlePaneWidth } from './layout.ts'
import type { LayoutActions, LayoutState } from './layout.ts'
import { createObservable } from './observable.ts'
import { rememberPreference } from './desktop-profile.ts'

export function readPreference(key: string): string | null {
  try { return localStorage.getItem(key) } catch { return null }
}

export function writePreference(key: string, value: string): void {
  try { localStorage.setItem(key, value) } catch { /* A private webview can still edit. */ }
  rememberPreference(key, value)
}

/** The layout spec mutates just two flat records. Publish an immutable snapshot after each action. */
export function desktopLayout(workspaceId?: string) {
  const spec = layoutSpec(), initial = spec.init()
  const key = workspaceId && `presmium.desktop.layout.v1:${workspaceId}`
  const info = initial.layoutInfo
  if (key) {
    try {
      const stored = JSON.parse(readPreference(key) ?? 'null')
      if (typeof stored?.isSideOpen === 'boolean') info.isSideOpen = stored.isSideOpen
      if (Number.isFinite(stored?.sideWidth)) info.sideWidth = clamp(stored.sideWidth, SIDE_MIN, SIDE_MAX)
      if (info.viewportWidth >= singlePaneWidth() && info.viewportWidth < SIDE_COLLAPSE) info.isSideExpanded = stored?.isSideExpanded === true
    } catch { /* Invalid preferences fall back to the design defaults. */ }
  }
  const state = createObservable(initial)
  const bind = <P extends unknown[]>(transition: (draft: LayoutState, ...args: P) => void) => (...args: P) => {
    const before = state.getSnapshot()
    const next = { layoutInfo: { ...before.layoutInfo }, panelInfo: { ...before.panelInfo } }
    transition(next, ...args)
    const { isSideOpen, sideWidth, isSideExpanded } = next.layoutInfo
    if (key && (sideWidth !== before.layoutInfo.sideWidth || isSideOpen !== before.layoutInfo.isSideOpen || isSideExpanded !== before.layoutInfo.isSideExpanded)) {
      writePreference(key, JSON.stringify({ isSideOpen, sideWidth, isSideExpanded }))
    }
    state.set(next)
  }
  const actions = Object.fromEntries(Object.entries(spec.actions).map(([name, transition]) =>
    [name, bind(transition as (draft: LayoutState, ...args: never[]) => void)])) as LayoutActions
  return { getSnapshot: state.getSnapshot, subscribe: state.subscribe, actions }
}
