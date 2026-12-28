import { DOCUMENT_ENTRY, NON_FILE_URL, documentBlockSection, errorMessage, safeDecodeURIComponent } from '@lincyaw/kernel'
import type { ReferenceTarget } from '@lincyaw/kernel'
import type { DocumentPreview, DocumentTree, EmbedSource, TreeOperation, TreeOperationResult } from '@lincyaw/kernel/contracts'
import type { ToastMessage } from './knowledge-components.tsx'
import { WorkspaceServerError } from './workspace-client.ts'
import type { WorkspaceClient } from './workspace-client.ts'
import type { WorkbenchStore } from './workbench-state.ts'
import { DOCUMENT_TREE_MESSAGES } from './tree-messages.ts'

const RECENT_KEY = 'presmium.recent-documents'
const RECENT_LIMIT = 12

export interface RecentDocument { id: string, at: string }

/** Where a reference or a search result leads: a document, then a page or a block of it. */
export type DocumentPlace = ReferenceTarget

/**
 * The workspace's document tree as the workbench uses it: read on start and on each tree event, changed through
 * `tree/operation`, with the documents opened recently (kept in this browser) and the one message (toast) that says
 * what an operation did and offers its Undo.
 */
export class DocumentTreeActions {
  readonly #client: WorkspaceClient
  readonly #store: WorkbenchStore
  readonly #flush: () => Promise<void>
  readonly #open: (dir: string, focus?: 'body') => Promise<void>
  readonly #reveal: (section: string, block?: string, query?: string) => void
  #reading?: AbortController
  #attention?: AbortController
  #treeText?: string
  readonly #previews = new Map<string, Promise<DocumentPreview>>()
  readonly #embeds = new Map<string, Promise<EmbedSource>>()
  #unsubscribe?: () => void
  #toastSequence = 0
  #recentKey = RECENT_KEY
  #rememberRecent?: (key: string, value: string) => void

  constructor(options: { client: WorkspaceClient, store: WorkbenchStore, flush(): Promise<void>, open(dir: string, focus?: 'body'): Promise<void>, reveal(section: string, block?: string, query?: string): void }) {
    this.#client = options.client
    this.#store = options.store
    this.#flush = options.flush
    this.#open = options.open
    this.#reveal = options.reveal
    this.#store.set({ recentDocuments: readRecent(this.#recentKey) })
  }

  /** A shared desktop origin can serve different workspaces on successive launches. */
  scopeWorkspace(workspaceId: string, remember?: (key: string, value: string) => void): void {
    this.#recentKey = `${RECENT_KEY}:${workspaceId}`
    this.#rememberRecent = remember
    this.#store.set({ workspaceId, recentDocuments: readRecent(this.#recentKey) })
  }

  get available(): boolean { return Boolean(this.#client.readTree && this.#client.operateTree) }

  get #t() { return DOCUMENT_TREE_MESSAGES[this.#store.state.locale] }

  async load(): Promise<void> {
    if (!this.#client.readTree) return
    // Other clients' changes (and the AI's) arrive as tree events; the first read starts listening.
    if (!this.#unsubscribe) {
      this.#unsubscribe = this.#client.subscribeTree?.(kind => void (kind === 'attention' ? this.loadAttention() : this.load()), () => {})
      void this.loadAttention()
    }
    this.#reading?.abort()
    const reading = this.#reading = new AbortController()
    if (!this.#store.state.documentTree) this.#store.set({ isDocumentTreeLoading: true })
    try {
      const tree = await this.#client.readTree(reading.signal)
      if (reading.signal.aborted) return
      this.#adopt(tree)
      if (this.#store.state.documentTreeFailure || this.#store.state.isDocumentTreeLoading) this.#store.set({ documentTreeFailure: undefined, isDocumentTreeLoading: false })
    } catch (error) {
      if (reading.signal.aborted) return
      this.#store.set({ documentTreeFailure: error instanceof WorkspaceServerError && error.status === 404 ? 'tree-unavailable' : errorMessage(error), isDocumentTreeLoading: false })
    }
  }

  /** Reads what needs attention across the workspace again (on start and when the workspace says it changed). */
  async loadAttention(): Promise<void> {
    if (!this.#client.readAttention) return
    this.#attention?.abort()
    const reading = this.#attention = new AbortController()
    try {
      const attention = await this.#client.readAttention(reading.signal)
      if (!reading.signal.aborted && JSON.stringify(attention) !== JSON.stringify(this.#store.state.workspaceAttention)) this.#store.set({ workspaceAttention: attention })
    } catch { /* The notices stay as they were; the next change reads them again. */ }
  }

  /** The folder of the document, as the workbench opens it. */
  dirOf(id: string): string | undefined {
    const state = this.#store.state
    return state.documentTree?.nodes[id]?.path ?? state.documents?.documents.find(doc => doc.id === id)?.dir
  }

  /** The ID of the document in a folder. */
  idOf(dir: string | undefined): string | undefined {
    if (dir === undefined) return undefined
    const state = this.#store.state
    return Object.values(state.documentTree?.nodes ?? {}).find(node => node.path === dir)?.id ?? state.documents?.documents.find(doc => doc.dir === dir)?.id
  }

  /** The titles of the document's ancestors, the top level first. */
  ancestors(id: string): { id: string, title: string }[] {
    const nodes = this.#store.state.documentTree?.nodes ?? {}
    const trail: { id: string, title: string }[] = []
    for (let node = nodes[nodes[id]?.parent ?? '']; node && trail.length < 64; node = nodes[node.parent ?? '']) trail.unshift({ id: node.id, title: node.title })
    return trail
  }

  title(id: string): string | undefined {
    return this.#store.state.documentTree?.nodes[id]?.title ?? this.#store.state.documents?.documents.find(doc => doc.id === id)?.title
  }

  /** Opens a document by its ID, then shows the page or block of `place`. */
  async openPlace(place: DocumentPlace, options: { focus?: 'body', query?: string } = {}): Promise<boolean> {
    const dir = this.dirOf(place.document)
    if (dir === undefined) { this.toast(this.#t.openFailed, 'danger'); return false }
    await this.#open(dir, options.focus)
    if (place.section) this.#reveal(place.section, place.block, options.query)
    return true
  }

  /** Relative links are resolved from the linking document's folder, within the workspace tree. */
  async openRelativeLink(directory: string, href: string): Promise<void> {
    const path = safeDecodeURIComponent(href.split(/[?#]/, 1)[0]!)
    if (!path || path.startsWith('/') || path.includes('\\') || NON_FILE_URL.test(path)) return
    const segments = directory ? directory.split('/') : []
    for (const part of path.split('/')) {
      if (!part || part === '.') continue
      if (part === '..') {
        if (!segments.length) return
        segments.pop()
      } else segments.push(part)
    }
    const entry = segments.at(-1) === DOCUMENT_ENTRY
    if (entry) segments.pop()
    const target = segments.join('/'), id = this.idOf(target)
    if (id === undefined) {
      if (entry) this.toast(this.#t.openFailed, 'danger')
      return
    }
    await this.openPlace({ document: id }, { focus: 'body' })
    const hash = href.indexOf('#'), state = this.#store.state
    const doc = state.document === target ? state.authoring?.content : undefined
    if (hash === -1 || !doc || doc.id !== id) return
    const fragment = safeDecodeURIComponent(href.slice(hash + 1))
    if (Object.hasOwn(doc.sections, fragment)) this.#reveal(fragment)
    else if (Object.hasOwn(doc.blocks, fragment)) {
      const section = documentBlockSection(doc, fragment)
      if (section) this.#reveal(section, fragment)
    }
  }

  /** Shows the document of `place` read-only in the right pane, beside the open one, at its page or block. */
  peek(place: DocumentPlace): void {
    const { document, section, block } = place
    const current = this.#store.state.documentPeek
    if (current && current.document === document && current.section === section && current.block === block) return
    this.#store.set({ documentPeek: { document, ...section ? { section } : {}, ...block ? { block } : {} } })
  }

  closePeek(): void {
    if (this.#store.state.documentPeek) this.#store.set({ documentPeek: undefined })
  }

  /** Remembers that the author opened the document. */
  visited(id: string | undefined): void {
    if (!id) return
    const recent = [{ id, at: new Date().toISOString() }, ...(this.#store.state.recentDocuments ?? []).filter(entry => entry.id !== id)].slice(0, RECENT_LIMIT)
    this.#store.set({ recentDocuments: recent })
    const value = JSON.stringify(recent)
    try { localStorage.setItem(this.#recentKey, value) } catch {}
    this.#rememberRecent?.(this.#recentKey, value)
  }

  async operate(operation: TreeOperation): Promise<TreeOperationResult | undefined> {
    if (!this.#client.operateTree) return undefined
    this.#store.set({ isDocumentTreeBusy: true })
    try {
      if (operation.type === 'rename') {
        try { await this.#flush() } catch { this.toast(this.#t.renameSaveFailed, 'danger'); return undefined }
      }
      const result = await this.#client.operateTree(operation)
      this.#reading?.abort()
      this.#adopt(result.tree, true)
      return result
    } catch (error) {
      const code = error instanceof WorkspaceServerError ? (error.answer as { code?: string }).code ?? error.answer.error : undefined
      this.toast(this.#t.operationFailed(this.#t.failures[code ?? ''] ?? this.#t.failureGeneric), 'danger')
      return undefined
    } finally {
      this.#store.set({ isDocumentTreeBusy: false })
    }
  }

  /** Only an untitled document still needs a title after creation. */
  async create(parent: string | null, title?: string): Promise<string | undefined> {
    const siblings = parent ? this.#store.state.documentTree?.nodes[parent]?.children : this.#store.state.documentTree?.roots
    const started = globalThis.document?.activeElement
    const result = await this.operate({ type: 'create', title: title ?? (parent ? this.#t.untitledChild : this.#t.untitled), parent, after: siblings?.at(-1) ?? null })
    if (!result?.created) return undefined
    const focused = globalThis.document?.activeElement
    if (title === undefined && (!focused || focused === started || focused === globalThis.document.body)) this.#store.set({ renamingDocument: result.created })
    // The tree already has the path. The app bar and assistant also need the new document summary.
    this.#store.set({ documents: await this.#client.readDocuments().catch(() => this.#store.state.documents) })
    await this.openPlace({ document: result.created })
    return result.created
  }

  /** A tree read again keeps its identity when nothing changed, so that what depends on it does not render or read again. */
  #adopt(tree: DocumentTree, changed = false): void {
    const text = JSON.stringify(tree)
    if (!changed && text === this.#treeText) return
    this.#treeText = text
    this.invalidateLinks()
    const { document: dir, documents, authoring } = this.#store.state
    const id = authoring?.content?.id ?? this.idOf(dir)
    const target = id ? tree.nodes[id]?.path : undefined
    // A folder rename can change the active document's path when an ancestor was renamed.
    const summaries = documents?.documents.map(doc => {
      const node = doc.id ? tree.nodes[doc.id] : undefined
      return node && (node.path !== doc.dir || node.title !== doc.title) ? { ...doc, dir: node.path, title: node.title } : doc
    })
    this.#store.set({ documentTree: tree, ...documents && summaries ? { documents: { ...documents, documents: summaries } } : {} })
    if (dir !== undefined && target !== undefined && target !== dir && !authoring?.dirty && !authoring?.composing && !authoring?.restored) void this.#open(target)
  }

  /** Forgets the cached previews and synced block sources (after a tree change, or a document saved). */
  invalidateLinks(): void {
    this.#previews.clear(); this.#embeds.clear()
    this.#store.set({ documentLinksGeneration: (this.#store.state.documentLinksGeneration ?? 0) + 1 })
  }

  /** One read per target until the next source or tree change; repeated hovers and chips share it. */
  preview(target: ReferenceTarget): Promise<DocumentPreview> | undefined {
    if (!this.#client.readDocumentPreview) return undefined
    const key = JSON.stringify([target.document, target.section ?? '', target.block ?? ''])
    let read = this.#previews.get(key)
    if (!read) { read = this.#client.readDocumentPreview(target); this.#previews.set(key, read); read.catch(() => this.#previews.delete(key)) }
    return read
  }

  embedSource(source: { document: string, block: string }): Promise<EmbedSource> | undefined {
    if (!this.#client.readEmbedSource) return undefined
    const key = `${source.document}\0${source.block}`
    let read = this.#embeds.get(key)
    if (!read) { read = this.#client.readEmbedSource(source); this.#embeds.set(key, read); read.catch(() => this.#embeds.delete(key)) }
    return read
  }

  startRenaming(id: string | undefined): void {
    if (this.#store.state.renamingDocument !== id) this.#store.set({ renamingDocument: id })
  }

  async rename(id: string, title: string): Promise<boolean> {
    return Boolean(await this.operate({ type: 'rename', id, title }))
  }

  async duplicate(id: string, options: { title?: string, parent?: string | null } = {}): Promise<boolean> {
    const result = await this.operate({ type: 'duplicate', id, ...options })
    if (result?.created) this.toast(this.#t.duplicated(this.title(result.created) ?? ''))
    return Boolean(result?.created)
  }

  async move(id: string, parent: string | null, after: string | null): Promise<void> {
    const tree = this.#store.state.documentTree
    const node = tree?.nodes[id]
    if (!tree || !node) return
    const siblings = node.parent ? tree.nodes[node.parent]?.children ?? [] : tree.roots
    const before = { parent: node.parent, after: siblings[siblings.indexOf(id) - 1] ?? null }
    if (before.parent === parent && before.after === after) return
    const result = await this.operate({ type: 'move', id, parent, after })
    if (!result) return
    const where = parent ? this.title(parent) ?? '' : undefined
    this.toast(where === undefined ? this.#t.movedToTop(node.title) : this.#t.movedUnder(node.title, where), 'neutral', { label: this.#t.undo, run: () => void this.operate({ type: 'move', id, parent: before.parent, after: before.after }) })
  }

  async trash(id: string): Promise<boolean> {
    const title = this.title(id) ?? ''
    const result = await this.operate({ type: 'trash', id })
    if (!result) return false
    this.toast(this.#t.trashed(title), 'neutral', { label: this.#t.undo, run: () => void this.restore(id) })
    return true
  }

  /** Restores a document (with the children trashed along with it) and says where it went. */
  async restore(id: string): Promise<void> {
    const title = this.#store.state.documentTree?.trash.find(entry => entry.id === id)?.title ?? ''
    const result = await this.operate({ type: 'restore', id })
    if (!result) return
    const top = result.toTopLevel?.find(item => item.document === id)
    this.toast(top ? this.#t.restoredToTop(title, top.parent) : this.#t.restored(title))
    this.#store.set({ documents: await this.#client.readDocuments().catch(() => this.#store.state.documents) })
  }

  async purge(id: string): Promise<boolean> {
    const result = await this.operate({ type: 'purge', id })
    if (result?.converted?.length) this.toast(this.#t.purgedConverted(result.converted.length))
    return Boolean(result)
  }

  async embedToCopy(document: string, block: string): Promise<boolean> {
    return Boolean(await this.operate({ type: 'embed-to-copy', document, block }))
  }

  toast(text: string, tone: 'neutral' | 'danger' = 'neutral', action?: ToastMessage['action']): void {
    this.#store.set({ toast: { id: String(++this.#toastSequence), text, tone, ...action ? { action } : {} } })
  }

  closeToast = (id: string): void => {
    if (this.#store.state.toast?.id === id) this.#store.set({ toast: undefined })
  }

  dispose(): void { this.#reading?.abort(); this.#attention?.abort(); this.#unsubscribe?.() }
}

function readRecent(key: string): RecentDocument[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? '[]') as unknown
    return Array.isArray(value) ? value.filter((entry): entry is RecentDocument => typeof entry?.id === 'string' && typeof entry.at === 'string').slice(0, RECENT_LIMIT) : []
  } catch { return [] }
}

/** The document's tree that is ready for the tree view: a missing tree is an empty one. */
export function treeOrEmpty(tree: DocumentTree | undefined): DocumentTree {
  return tree ?? { roots: [], nodes: {}, trash: [] }
}
