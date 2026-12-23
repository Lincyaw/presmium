declare module '@deepseek-ai/dsh-client-ui-primitives' {
  export const Modal: import('react').ComponentType<{
    open: boolean
    title: string
    onClose(): void
    headless: true
    children?: import('react').ReactNode
  }>
}

declare module '@deepseek-ai/dsh-client-store' {
  export interface StoreInstance<S, A> {
    actions: A
    getSnapshot(): S
    subscribe(listener: () => void): () => void
  }
  export interface StoreHandle<S, A> {
    create(): StoreInstance<S, A>
  }
  type Bound<A> = { [K in keyof A]: A[K] extends (draft: any, ...args: infer P) => void ? (...args: P) => void : never }
  export function defineStore<S, A extends Record<string, (draft: S, ...args: any[]) => void>>(spec: { init: () => S, actions: A }): StoreHandle<S, Bound<A>>
}

interface DshObservable<T> {
  getSnapshot(): T
  subscribe(listener: () => void): () => void
}

type DshSelectorHook<T> = <U>(select: (value: T) => U) => U

interface DshConfigForm {
  getSnapshot(): { status: 'loading' | 'ready' | 'unavailable', user: unknown, revision: number | undefined, writable: boolean }
  subscribe(listener: () => void): () => void
  set(field: string, value: unknown): Promise<boolean>
}

interface DshSlotOptions {
  name: string
  key?: string
  id?: string
  priority?: number
  order?: number
  locale?: string
  label?: string | (() => string)
  children?: Record<string, { kind: 'single' | 'keyed' | 'list', scope: 'root', inject?: unknown }>
  store?: unknown
  inject?: unknown
  /** A `chain` slot's election: the first non-null result in priority order renders. */
  select?: (owner: unknown) => unknown
}

interface DshSlotEntry {
  options: { key?: string, id?: string, label?: string | (() => string) }
}

interface DshSlots {
  register(options: DshSlotOptions, component: (props: any) => unknown): () => void
  inject(name: string, effect: () => unknown): void
  entries(name: string): DshSlotEntry[]
  subscribe(name: string, listener: () => void): () => void
  provideRoot(options: { hooks: Record<string, DshObservable<unknown>> }): () => void
}

interface DshThemeSnapshot {
  preference: string
  fontSizes: { text: number, code: number, terminal: number }
  fontFamilies: { text: string, code: string, terminal: string }
  active: { id: string, colorScheme: 'light' | 'dark', tokens: Record<string, string> }
}

interface DshTheme {
  getTheme(): DshThemeSnapshot
  overrideTokens(source: string, tokens: Record<string, { light: string, dark: string }>): () => void
}

interface DshLocale {
  getLocale(): { active: string, locales: readonly { id: string }[] }
  subscribe(listener: () => void): () => void
  addLanguage(language: { id: string, label: string, fallback?: string }): () => void
  register(ns: string, locale: string | Record<string, Record<string, string>>, dict?: Record<string, string>): () => void
  bind(ns: string): (key: string, values?: Record<string, string>) => string
  setLocale(id: string): unknown
}

interface DshShortcutBinding { code: string, modifiers: string[] }

interface DshShortcuts {
  /** A read-only row of the shortcut reference; its keys are handled by their owner and kept from editable commands. */
  registerFixed(command: { id: string, label: () => string, keys: readonly string[], bindings: readonly [DshShortcutBinding, ...DshShortcutBinding[]], group: 'application' | 'input' | 'menus' | 'approval' }): () => void
  register(command: {
    id: string
    label: () => string
    aliases?: string[]
    defaults: Record<string, { code: string, modifiers: string[] }>
    regions?: string[]
    modals?: string[]
    resolve: () => { status: 'handled', run: () => void }
  }): () => void
}

interface DshSidebarRightTabs {
  register(definition: {
    id: string
    kind: string
    priority?: 'extension' | 'builtin' | 'fallback'
    keepMounted?: boolean
    patterns?: readonly string[]
    canOpen?(address: string): boolean
    title: (address?: string) => string
    guide?: { id: string, order?: number, title: () => string, description?: () => string }[]
  }): () => void
}

interface DshSourceTabProps {
  useTabInfo(): { tab: {
    contentId: string
    visible: boolean
    navigation: { revision: number, params?: { line?: unknown } }
    actions: { close(): void }
  } }
}

interface DshSessionBinding {
  session: {
    beginSubmission(input: { mode: 'queue', text: string, attachments: [] }): { requestId: string, abandon(): void }
    prompt(content: { type: 'text', text: string }[], mode: 'queue', signal: AbortSignal | undefined, requestId: string): Promise<{ ok: true, value: { accepted: true } } | { ok: false, error: { code: string, message: string } }>
  }
  /** The session's scope, which addresses its composer through `conversation.input`. */
  ctx: unknown
}

/** A session's composer (`SessionInput` of `@deepseek-ai/dsh-client-ui-conversation`), as far as it is used here. */
interface DshSessionInput {
  /** Replaces the whole draft with plain text; the caret lands at its end. */
  setDraft(text: string): void
  /** Gives the keyboard back to the composer, with the caret it last held. */
  focus(): void
  readonly state: DshObservable<{ draft: string, phase: 'plain' | 'adjudicating' | 'claimed' | 'submitting' }>
}

interface DshActivity {
  id: string
  text: string
  status: 'running' | 'attention' | 'done'
  time?: number
}

interface DshClientContext {
  sessionPanelActivities: {
    register(activity: { id: string, title(): string, order: number, observe(sessionId: string): DshObservable<readonly DshActivity[]> }): () => void
  }
  remote: { workspace: {
    archiveSession(request: { sessionId: string }): Promise<{ ok: boolean }>
    unarchiveSession(request: { sessionId: string }): Promise<{ ok: boolean }>
  }, models: {
    catalog(): Promise<{ ok: boolean, value?: { routableProviders?: readonly string[] } }>
  }, session: {
    rename(request: { sessionId: string, title: string }): Promise<{ ok: boolean }>
    cancel(request: { sessionId: string }): Promise<{ ok: boolean }>
    /** Selects the model of one session and saves it as the default for new ones. */
    selectModel(request: { sessionId: string, provider: string, model: string }): Promise<unknown>
    list(request: Record<string, never>): Promise<{ ok: boolean, value?: { items: readonly { sessionId: string, blank: boolean, cwd?: string }[] } }>
  } }
  effect(effect: () => unknown, label?: string): void
  on(event: string, listener: (...args: any[]) => void): () => void
  inject(names: string[], apply: (ctx: DshClientContext) => void): void
  reflect: { provide(name: string, value: unknown): () => void }
  slots: DshSlots
  theme: DshTheme
  locale: DshLocale
  shortcuts: DshShortcuts
  sidebarRightTabs: DshSidebarRightTabs
  sidebarRight: { active(): { id: string, kind: string, contentId: string } | undefined, close(id: string): void, isExpanded(): boolean, toggleExpanded(): void }
  layout: { selectPanel(id: string | null): void }
  sessions: { list: DshObservable<{ byId: Record<string, { id: string, cwd?: string, running?: boolean, retainedBy: { mainView?: number } }> }>, binding(id: string): DshSessionBinding | undefined }
  conversation: { input: { for(scope: unknown): DshSessionInput } }
  uiWorkspace: { openWorkspace(id: string, beforeOpen?: (sessionId: string) => void): Promise<void>, startSession(id?: string): void, openSession(target: string): void }
  workspaces: { list: DshObservable<{ items: readonly { workspaceId: string, path: string }[] }> }
  configForms: {
    developerTools: { enabled: DshObservable<boolean> }
    get(entryId: string): DshConfigForm
    whileServed(namespaces: readonly string[], register: (served: ReadonlySet<string>) => () => void): () => void
  }
}

interface Window {
  __DSH_BOOT__?: { entries: { id: string }[], release?: { version: string, commit?: string } }
}
