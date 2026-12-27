import type { Workbench } from '@lincyaw/workbench'
import type { ReactNode } from 'react'
import { isBootEntryLoaded, UI_SIDEBAR } from './contract.ts'
import type { LayoutActions, LayoutState } from './layout.ts'
import { useClientMessages } from './messages.ts'

interface SidebarProps {
  renderSlot(name: string, props?: Record<string, unknown>, options?: Record<string, unknown>): ReactNode
}

// This shell has no navigation scroll handoff: the session browser owns its scroller.
const historyScroller = { bindScrollerRef: () => {} }
const useHistoryScroller = () => historyScroller

/**
 * Replaces Harness's navigation shell through public slots: the history sidebar, the conversation header,
 * and the global panels (`sidebar.panellist`), which it keeps in `globalPanels` for the activity bar. Harness still
 * owns the session browser and its dialogs.
 */
export function registerNavigationShell(ctx: DshClientContext, workbench: Workbench, layout: { actions: LayoutActions, getSnapshot(): LayoutState }, globalPanels: { set(entries: readonly DshSlotEntry[]): void }): void {
  const { actions } = layout
  // An already running host retains its old plugin roster until it is restarted.
  if (!isBootEntryLoaded(UI_SIDEBAR)) ctx.effect(() => {
    const updatePanels = () => globalPanels.set(ctx.slots.entries('sidebar.panellist'))
    const offPanels = ctx.slots.subscribe('sidebar.panellist', updatePanels)
    ctx.slots.inject('sidebar.panellist', updatePanels)
    function Sidebar({ renderSlot }: SidebarProps) {
      const t = useClientMessages(workbench)
      return <section className="pmw-history" aria-label={t.conversationHistory}>
        <div className="pmw-history__browser">{renderSlot('sidebar.workspaces', { wide: true, expandSidebar: () => actions.selectActivity('sessions') }, { hookContext: { useSectionScroller: useHistoryScroller } })}</div>
        <div hidden>{renderSlot('sidebar.settings', { wide: false })}</div>
      </section>
    }
    let offSidebar: (() => void) | undefined
    ctx.slots.inject('sidebar', () => {
      offSidebar = ctx.slots.register({ name: 'sidebar', priority: -1, children: {
        'sidebar.brand.mark': { kind: 'single', scope: 'root' },
        'sidebar.brand.name': { kind: 'single', scope: 'root' },
        'sidebar.toggle.badge': { kind: 'single', scope: 'root' },
        'sidebar.workspaces': { kind: 'single', scope: 'root', inject: { hooks: { sectionScroller: (_standard: unknown, context: { useSectionScroller: typeof useHistoryScroller }) => context.useSectionScroller } } },
        'sidebar.settings': { kind: 'single', scope: 'root' },
        'sidebar.footer.action': { kind: 'list', scope: 'root' },
      } }, Sidebar)
    })
    return () => { offSidebar?.(); offPanels() }
  }, 'presmium: one navigation shell')
  ctx.effect(() => ctx.slots.inject('conversation.header', () =>
    ctx.slots.register({ name: 'conversation.header', priority: -1 }, () => null)
  ), 'presmium: the assistant rail owns the conversation header')
}
