import { designLength } from '@lincyaw/design'

export const centreMinWidth = () => designLength('--pm-canvas-min-width')
export const RIGHTBAR_MIN = 300
export const RIGHTBAR_MAX_RATIO = 0.7
export const RIGHTBAR_DEFAULT_RATIO = 0.45
export const SIDE_COLLAPSE = 1024
export const SIDE_DEFAULT = 264
export const SIDE_MIN = 200
export const SIDE_MAX = 420
/** The width of one resize handle between two columns: a hairline, with a wider area to grab. */
export const HANDLE = 1

export const singlePaneWidth = () => designLength('--pm-layout-narrow-width')

export const clamp = (px: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(px)))

/** Space for the right pane after reserving the sidebar, canvas and resize handles. */
export function rightbarRoom(viewport: number, side: number, handles: number): number {
  return viewport - side - centreMinWidth() - handles * HANDLE
}

/** History opens in the assistant while the workspace tree stays available. */
export type Activity = 'documents' | 'sessions'
/** What a narrow screen shows, one at a time. */
export type NarrowPane = 'documents' | 'preview' | 'sessions' | 'conversation'

export interface LayoutState {
  panelInfo: { activePanelId: string | null }
  layoutInfo: {
    viewportWidth: number
    isSideOpen: boolean
    /** On a screen narrower than SIDE_COLLAPSE the side panel opens over the centre. */
    isSideExpanded: boolean
    sideWidth: number
    isConversationOpen: boolean
    rightbarWidth: number | null
    isRightbarOpen: boolean
    hasRightbarTrack: boolean
    isRightbarFullscreen: boolean
    activity: Activity
    narrowPane: NarrowPane
  }
}

function revealConversation(d: LayoutState): void {
  d.panelInfo.activePanelId = null
  d.layoutInfo.isConversationOpen = true
  d.layoutInfo.activity = 'documents'
  d.layoutInfo.narrowPane = 'conversation'
}

function showHistory(d: LayoutState): void {
  revealConversation(d)
  d.layoutInfo.activity = 'sessions'
}

/** The two hosts share geometry and transitions, not the Harness store runtime. */
export function layoutSpec() {
  return {
    init: (): LayoutState => ({
      panelInfo: { activePanelId: null },
      layoutInfo: {
        viewportWidth: window.innerWidth,
        isSideOpen: true,
        isSideExpanded: false,
        sideWidth: SIDE_DEFAULT,
        isConversationOpen: false,
        rightbarWidth: null,
        isRightbarOpen: false,
        hasRightbarTrack: false,
        isRightbarFullscreen: false,
        activity: 'documents',
        narrowPane: 'documents',
      },
    }),
    actions: {
      selectPanel: (d: LayoutState, id: string | null) => {
        d.panelInfo.activePanelId = id
      },
      retainMainPanels: (d: LayoutState, ids: readonly string[]) => {
        if (d.panelInfo.activePanelId !== null && !ids.includes(d.panelInfo.activePanelId)) d.panelInfo.activePanelId = null
      },
      setViewportWidth: (d: LayoutState, width: number) => {
        if ((d.layoutInfo.viewportWidth < SIDE_COLLAPSE) !== (width < SIDE_COLLAPSE)) d.layoutInfo.isSideExpanded = false
        d.layoutInfo.viewportWidth = width
        if (d.layoutInfo.hasRightbarTrack && rightbarRoom(width, d.layoutInfo.sideWidth, 2) < RIGHTBAR_MIN) {
          d.layoutInfo.isSideOpen = false
          d.layoutInfo.isSideExpanded = false
        }
      },
      toggleSidebar: (d: LayoutState) => {
        if (d.layoutInfo.viewportWidth < SIDE_COLLAPSE) {
          d.layoutInfo.isSideExpanded = !d.layoutInfo.isSideExpanded
          if (d.layoutInfo.isSideExpanded) d.layoutInfo.isConversationOpen = false
        }
        else d.layoutInfo.isSideOpen = !d.layoutInfo.isSideOpen
      },
      setSideWidth: (d: LayoutState, px: number) => {
        d.layoutInfo.sideWidth = clamp(px, SIDE_MIN, SIDE_MAX)
      },
      setConversationOpen: (d: LayoutState, open: boolean) => {
        d.layoutInfo.isConversationOpen = open
        if (!open && d.layoutInfo.narrowPane === 'conversation') d.layoutInfo.narrowPane = 'documents'
        if (open && d.layoutInfo.viewportWidth < SIDE_COLLAPSE) d.layoutInfo.isSideExpanded = false
        // Closing the assistant also dismisses history.
        if (!open && d.layoutInfo.activity === 'sessions') d.layoutInfo.activity = 'documents'
      },
      revealConversation,
      showHistory,
      toggleConversations: (d: LayoutState) => {
        if (d.layoutInfo.activity === 'sessions') revealConversation(d)
        else showHistory(d)
      },
      setRightbarWidth: (d: LayoutState, px: number) => {
        d.layoutInfo.rightbarWidth = clamp(px, RIGHTBAR_MIN, Math.max(RIGHTBAR_MIN, d.layoutInfo.viewportWidth * RIGHTBAR_MAX_RATIO))
      },
      openRightbar: (d: LayoutState, track: boolean, fullscreen: boolean) => {
        const info = d.layoutInfo
        if (track && rightbarRoom(info.viewportWidth, info.sideWidth, 2) < RIGHTBAR_MIN) {
          info.isSideOpen = false
          info.isSideExpanded = false
        }
        info.rightbarWidth ??= Math.max(RIGHTBAR_MIN, Math.round(info.viewportWidth * RIGHTBAR_DEFAULT_RATIO * 0.6))
        info.isRightbarOpen = true
        info.hasRightbarTrack = track
        info.isRightbarFullscreen = fullscreen
      },
      closeRightbar: (d: LayoutState) => {
        d.layoutInfo.isRightbarOpen = false
        d.layoutInfo.hasRightbarTrack = false
        d.layoutInfo.isRightbarFullscreen = false
      },
      /** An activity of the activity bar: opens the side panel on it, or toggles it on a wide screen. */
      selectActivity: (d: LayoutState, activity: Activity) => {
        if (activity === 'sessions') { showHistory(d); return }
        if (d.layoutInfo.activity === activity && d.layoutInfo.viewportWidth >= SIDE_COLLAPSE) d.layoutInfo.isSideOpen = !d.layoutInfo.isSideOpen
        else d.layoutInfo.isSideOpen = true
        d.layoutInfo.activity = activity
        if (d.layoutInfo.viewportWidth < SIDE_COLLAPSE) {
          d.layoutInfo.isSideExpanded = d.layoutInfo.viewportWidth >= singlePaneWidth()
          if (d.layoutInfo.isSideExpanded) d.layoutInfo.isConversationOpen = false
        }
        d.layoutInfo.narrowPane = activity
      },
      /** Dismiss history without closing the assistant. */
      showDocumentTree: (d: LayoutState) => {
        d.layoutInfo.activity = 'documents'
        if (d.layoutInfo.narrowPane === 'sessions') d.layoutInfo.narrowPane = 'conversation'
      },
      showNarrowPane: (d: LayoutState, pane: NarrowPane) => {
        d.layoutInfo.narrowPane = pane
        d.layoutInfo.isSideExpanded = false
      },
    },
  }
}

type Transitions = ReturnType<typeof layoutSpec>['actions']
export type LayoutActions = { [K in keyof Transitions]: Transitions[K] extends (draft: LayoutState, ...args: infer P) => void ? (...args: P) => void : never }

export class LayoutController {
  #navigation = new AbortController()
  #preserveNextConversation = false
  readonly #actions: LayoutActions
  readonly #hasMainPanel: (id: string) => boolean
  readonly panelInfo: DshObservable<LayoutState['panelInfo']>

  constructor(actions: LayoutActions, hasMainPanel: (id: string) => boolean, panelInfo: DshObservable<LayoutState['panelInfo']>) {
    this.#actions = actions
    this.#hasMainPanel = hasMainPanel
    this.panelInfo = panelInfo
  }

  selectPanel(id: string | null): void {
    if (id !== null && !this.#hasMainPanel(id)) throw new Error(`layout.selectPanel: main panel "${id}" is not registered`)
    this.#navigation.abort()
    this.#actions.selectPanel(id)
    if (id === null && !this.#preserveNextConversation) this.#actions.revealConversation()
    this.#preserveNextConversation = false
  }

  /** Initial workspace binding must not replace the author's current view. Called by openWorkspace's beforeOpen. */
  preserveNextConversation(): void {
    this.#preserveNextConversation = true
  }

  /** A link to a place of the document shows the document without revealing the conversation. */
  showDocument(): void {
    this.#navigation.abort()
    this.#actions.selectPanel(null)
    this.#actions.showNarrowPane('preview')
  }

  beginNavigation(): AbortSignal {
    this.#navigation.abort()
    this.#navigation = new AbortController()
    return this.#navigation.signal
  }

  toggleSidebar(): void {
    this.#actions.toggleSidebar()
  }

  openRightbar(track: boolean, fullscreen: boolean): void {
    this.#actions.openRightbar(track, fullscreen)
  }

  closeRightbar(): void {
    this.#actions.closeRightbar()
  }

  dispose(): void {
    this.#navigation.abort()
  }
}
