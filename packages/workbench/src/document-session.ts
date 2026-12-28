import { documentCommentTargets, hasRole, isRecord, randomUUID, stepVisuals, validateDocument } from '@lincyaw/kernel'
import type { CanonicalSource, ClientBodyDraftReference, DocumentAnswer, DocumentChangeAnswer, DocumentImageImportAnswer, DocumentIssue, Member, PresmiumDocument, DocumentDefaults, SettingOrigins, SourceTransactionChange } from '@lincyaw/kernel'
import { WorkspaceServerError } from './workspace-client.ts'
import type { WorkspaceClient } from './workspace-client.ts'
import { waitForDraft } from './document-draft-store.ts'
import { DocumentDrafts } from './document-drafts.ts'
import { sha256 } from './sha256.ts'
import type { DocumentDraftChoice, DocumentDraftCommit, DocumentDraftReference, StoredDocumentDraft } from './document-drafts.ts'

export interface DocumentSessionState {
  directory: string
  member?: Member
  identity?: string
  content?: PresmiumDocument
  /** What the document inherits from its ancestors and the workspace defaults; `effectiveOf` fills it into `content`. */
  inherited?: DocumentDefaults
  /** Which ancestor (or the workspace defaults, null) each inherited setting comes from. */
  inheritedFrom?: SettingOrigins
  version?: string
  fingerprint?: string
  projectRevision?: number
  loading: boolean
  dirty: boolean
  saving: boolean
  restored: boolean
  composing: boolean
  storageFailure: boolean
  backupPending?: boolean
  recoveryReadFailure?: boolean
  reset: number
  error?: string
  issues: DocumentIssue[]
  recovering?: boolean
  recoveryDrafts?: DocumentDraftChoice[]
  recoveryChanged?: boolean
}
export interface DocumentDraftOperation { signal: AbortSignal, guard(): void, source: CanonicalSource, localDraft?: true }
export interface BodyDraftCandidate { draft: DocumentDraftReference & { current: boolean }, content: PresmiumDocument, storage: 'durable' | 'rescue' | 'session', updatedAt: number, baseVersion: string, composing: boolean, pendingSubmission: boolean }
interface Slot {
  observedSource?: CanonicalSource
  state: DocumentSessionState
  read: number
  compositions: Set<string>
  input: number
  pageInput?: number
  baseHash: string
  baseContent: PresmiumDocument
  storage: string
  drafts: DocumentDrafts
  backup?: DocumentDraftCommit
  /** The removal of `draft` that has not settled yet: another one would find the record already gone. */
  clearing?: DocumentDraftCommit
  draft?: StoredDocumentDraft
  draftOrigins?: DocumentDraftReference[]
  draftRead?: number
  draftFailure?: boolean
  legacyFailure?: 'read' | 'write'
  persistFailure?: boolean
  recoveryOperation?: number
  flight?: { id: string, input: number, content: PresmiumDocument, baseVersion: string, hash?: string }
  assetFlight?: Promise<DocumentChangeAnswer>
  timer?: ReturnType<typeof setTimeout>
  refreshed?: boolean
  pendingHash?: string
  projectObservation?: string
  saveWaiters?: Set<() => void>
}

// A dropped connection must not leave an otherwise complete edit waiting indefinitely.
const PAGE_STREAM_IDLE_MS = 120_000

const serialize = (value: unknown) => JSON.stringify(value, (_, entry) => entry && typeof entry === 'object' && !Array.isArray(entry) ? Object.fromEntries(Object.entries(entry).sort(([a], [b]) => a.localeCompare(b))) : entry)
const sameSource = (a: CanonicalSource | undefined, b: CanonicalSource) => a?.documentId === b.documentId && a.version === b.version && a.fingerprint === b.fingerprint
/** Non-body authoring changes keep native selection, comment drafts and body history. */
function keepsEditorContent(before: PresmiumDocument, after: PresmiumDocument): boolean {
  const editing = ({ assets: _assets, production: _production, comments: _comments, definitions: _definitions, ...document }: PresmiumDocument) => {
    const visuals = stepVisuals(document.steps)
    return { ...document,
    blocks: Object.fromEntries(Object.entries(document.blocks).map(([id, block]) => {
      if (block.type !== 'component') return [id, block]
      const { parameters: _parameters, definitionId: _definitionId, ...body } = block
      return [id, body]
    })),
    steps: Object.fromEntries(Object.entries(document.steps).map(([id, step]) => [id, { ...step, visuals: step.visuals.flatMap(({ parameters: _parameters, ...visual }) => {
      if (document.blocks[visual.blockId]?.type !== 'component') return [visual]
      const inherited = visuals(step.inherits).get(visual.blockId)
      // A first parameter override materializes the already inherited visibility. It is not a body-tree edit.
      return visual.visible === (inherited?.visible ?? false) && (visual.state ?? inherited?.state) === inherited?.state ? [] : [visual]
    }) }])),
    }
  }
  return serialize(editing(before)) === serialize(editing(after))
    && Object.entries(before.assets).every(([id, asset]) => Object.hasOwn(after.assets, id) && serialize(asset) === serialize(after.assets[id]))
}

/** Show a short excerpt around the first textual change without exposing the stored IR. */
function draftPreview(saved: PresmiumDocument, local: PresmiumDocument) {
  const excerpt = (before: string, after: string) => {
    let offset = 0
    while (offset < before.length && before[offset] === after[offset]) offset++
    const start = Math.max(0, offset - 36)
    const clip = (text: string) => (start ? '…' : '') + text.slice(start, start + 140) + (text.length > start + 140 ? '…' : '')
    return { saved: clip(before), local: clip(after) }
  }
  if (saved.metadata.title !== local.metadata.title) return excerpt(saved.metadata.title, local.metadata.title)
  const left = documentCommentTargets(saved), right = documentCommentTargets(local)
  for (const key of new Set([...left.keys(), ...right.keys()])) {
    const before = left.get(key)?.text ?? '', after = right.get(key)?.text ?? ''
    if (before !== after) return excerpt(before, after)
  }
  return undefined
}

async function digest(value: PresmiumDocument): Promise<string> {
  return sha256(serialize(value))
}

/** Replay pending author input on a newer saved document; an overlapping value belongs to the author. */
function rebaseDocument(base: PresmiumDocument, local: PresmiumDocument, remote: PresmiumDocument): PresmiumDocument {
  const merge = (before: unknown, author: unknown, saved: unknown): unknown => {
    if (serialize(author) === serialize(before)) return structuredClone(saved)
    if (serialize(saved) === serialize(before) || serialize(author) === serialize(saved)) return structuredClone(author)
    if (isRecord(before) && isRecord(author) && isRecord(saved)) return Object.fromEntries([...new Set([...Object.keys(before), ...Object.keys(author), ...Object.keys(saved)])]
      .map(key => [key, merge(before[key], author[key], saved[key])] as const).filter(([, value]) => value !== undefined))
    return structuredClone(author)
  }
  const merged = validateDocument(merge(base, local, remote))
  // A structural conflict is one document operation: preserve the author's valid complete document.
  return merged.document && !merged.issues.some(issue => issue.severity === 'error') ? merged.document : structuredClone(local)
}

/** One source actor per document. Runtime compilation and iframe lifecycle never own its input. */
export class DocumentSession {
  readonly #client: WorkspaceClient
  readonly #changed: (state: DocumentSessionState) => void
  readonly #slots = new Map<string, Slot>()
  readonly #imageImports = new WeakMap<File, { identity: string, version: string, id: string }>()
  #active?: string
  #opening = 0
  #unsubscribe?: () => void
  #disposed = false
  #leaveTarget?: Window
  readonly #storageChanged = (event: StorageEvent) => {
    if (this.#disposed) return
    for (const slot of this.#slots.values()) if (slot.state.identity && slot.drafts.matches(slot.state.identity, event.key)) void this.#readDrafts(slot)
  }
  readonly #draftFocus = () => { const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active); if (slot && !this.#disposed) void this.#readDrafts(slot) }
  readonly #beforeUnload = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
  constructor(client: WorkspaceClient, changed: (state: DocumentSessionState) => void) {
    this.#client = client; this.#changed = changed
    if (typeof window !== 'undefined') { window.addEventListener('storage', this.#storageChanged); window.addEventListener('focus', this.#draftFocus) }
  }

  #syncLeaveProtection(): void {
    const pending = !this.#disposed && [...this.#slots.values()].some(slot => slot.state.dirty || slot.state.composing || slot.flight || slot.assetFlight)
    const target = pending && typeof window !== 'undefined' ? window : undefined
    if (target === this.#leaveTarget) return
    this.#leaveTarget?.removeEventListener('beforeunload', this.#beforeUnload)
    target?.addEventListener('beforeunload', this.#beforeUnload)
    this.#leaveTarget = target
  }

  async open(directory: string, expectedIdentity?: string, signal?: AbortSignal): Promise<'identity-changed' | void> {
    if (this.#active !== directory) this.interrupt()
    const opening = ++this.#opening
    this.#active = directory
    this.#unsubscribe?.()
    const cached = this.#slots.get(directory)
    if (cached) {
      this.#slots.delete(directory)
      this.#slots.set(directory, cached)
      cached.read++
      cached.state = { ...cached.state, loading: true }
    }
    this.#changed(cached ? { ...cached.state } : { directory, loading: true, dirty: false, saving: false, restored: false, composing: false, storageFailure: false, reset: 0, issues: [] })
    try {
      const [info, answer] = await waitForDraft(Promise.all([this.#client.readWorkbenchInfo(), this.#client.readDocument(directory, signal)]), signal)
      if (this.#active !== directory || opening !== this.#opening) return
      if (expectedIdentity !== undefined && JSON.stringify([info.root, answer.content.id]) !== expectedIdentity) return 'identity-changed'
      let slot = this.#slots.get(directory)
      // A new document can use a folder released by a rename. Keep unsaved drafts tied to their original ID.
      if (slot && slot.state.content?.id !== answer.content.id && this.#idle(slot)) {
        this.#release(slot)
        slot = undefined
      }
      if (!slot) {
        const baseHash = await digest(answer.content)
        if (this.#disposed || this.#active !== directory || opening !== this.#opening) return
        const drafts = new DocumentDrafts(() => { if (slot && !this.#disposed) void this.#readDrafts(slot) })
        slot = { observedSource: this.#source(answer), input: 0, read: 0, compositions: new Set(), drafts, baseHash, baseContent: structuredClone(answer.content), storage: `presmium.document.v1:${JSON.stringify([info.root, answer.content.id])}`, state: { directory, member: info.member, identity: JSON.stringify([info.root, answer.content.id]), content: answer.content, ...answer.inherited ? { inherited: answer.inherited } : {}, ...answer.inheritedFrom ? { inheritedFrom: answer.inheritedFrom } : {}, version: answer.version, fingerprint: answer.fingerprint, loading: true, dirty: false, saving: false, restored: false, composing: false, storageFailure: false, reset: 0, issues: answer.issues } }
        this.#slots.set(directory, slot)
        await this.#restore(slot, answer)
      } else {
        slot.state = { ...slot.state, member: info.member }
        await this.#adopt(slot, answer, () => this.#active === directory && opening === this.#opening)
        await this.#readDrafts(slot)
      }
      this.#syncLeaveProtection()
      if (this.#active !== directory || opening !== this.#opening) return
      // A fresh observation invalidates idle project references before the editor becomes ready.
      slot.projectObservation = undefined
      slot.state = { ...slot.state, loading: false, projectRevision: (slot.state.projectRevision ?? 0) + 1 }
      this.#emit(slot)
      this.#prune()
      this.#unsubscribe = this.#client.subscribeDocument(directory, event => {
        const current = this.#slots.get(directory)
        if (!current) return
        const projectChanged = current.projectObservation !== undefined && event.projectRevision !== undefined && event.projectRevision !== current.projectObservation
        current.projectObservation = event.projectRevision
        if (event.version === current.state.version) {
          if (projectChanged) { current.state = { ...current.state, projectRevision: (current.state.projectRevision ?? 0) + 1 }; this.#emit(current) }
          return
        }
        if (current.flight || current.assetFlight) { current.refreshed = true; return }
        void this.refresh(directory)
      }, () => {})
    } catch (error) {
      if (this.#active === directory && opening === this.#opening) {
        const state = { ...(cached?.state ?? { directory, dirty: false, saving: false, restored: false, composing: false, storageFailure: false, reset: 0, issues: [] }), loading: false, error: this.#error(error), issues: this.#issues(error) }
        if (cached) cached.state = state
        this.#changed(state)
      }
    }
  }

  close(): void { this.interrupt(); this.#active = undefined; this.#opening++; this.#unsubscribe?.(); this.#unsubscribe = undefined }
  #prune(): void {
    // A clean slot owns both the working document and the saved merge base.
    // Keep the two most recently visited clean documents besides the current one.
    let warm = 0
    for (const [directory, slot] of [...this.#slots].reverse()) {
      if (directory === this.#active || !this.#idle(slot)) continue
      if (++warm > 2) this.#release(slot)
    }
  }
  #idle(slot: Slot): boolean {
    const state = slot.state
    return !slot.flight && !slot.assetFlight && !slot.clearing && !slot.saveWaiters?.size
      && !state.dirty && !state.composing && !state.saving && !state.recovering && !state.backupPending && !state.storageFailure && !state.restored
  }
  #release(slot: Slot): void {
    clearTimeout(slot.timer)
    slot.drafts.close()
    this.#slots.delete(slot.state.directory)
  }
  #emit(slot: Slot): void {
    this.#syncLeaveProtection()
    for (const changed of slot.saveWaiters ?? []) changed()
    if (this.#active === slot.state.directory && this.#slots.get(slot.state.directory) === slot) this.#changed({ ...slot.state })
  }
  bodyDraftRevision(): number { const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active); return slot?.drafts.revision ?? 0 }
  hasPendingAssetWrite(): boolean { return Boolean(this.#active !== undefined && this.#slots.get(this.#active)?.assetFlight) }
  bodyDraftCapabilities(): { read: boolean, mutate: boolean, current: boolean } {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    const read = Boolean(slot?.state.identity && slot.state.content && slot.state.version && !slot.state.loading && !this.#disposed)
    return { read, mutate: Boolean(read && slot && !this.#readOnly(slot) && !slot.state.composing && !slot.flight && !slot.assetFlight && !slot.state.recovering),
      current: Boolean(slot && (slot.state.dirty || slot.state.restored || slot.state.composing || slot.state.error)) }
  }
  async readBodyDrafts(signal: AbortSignal, selected?: ClientBodyDraftReference): Promise<{ candidates: BodyDraftCandidate[], coverage: 'stored-and-session' | 'partial', guard(): void }> {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (!slot || !this.bodyDraftCapabilities().read || !slot.state.identity || !slot.state.content || !slot.state.version) throw new Error('client-body-drafts-unavailable')
    const identity = slot.state.identity, documentId = slot.state.content.id, input = slot.input, read = slot.read, content = slot.state.content, version = slot.state.version,
      revision = slot.drafts.revision, composing = slot.state.composing, source = JSON.stringify(slot.observedSource), own = slot.draft, flight = slot.flight, assetFlight = slot.assetFlight
    const guard = () => {
      signal.throwIfAborted()
      if (this.#disposed || this.#active !== slot.state.directory || this.#slots.get(slot.state.directory) !== slot || slot.state.identity !== identity
        || slot.input !== input || slot.read !== read || slot.state.content !== content || slot.state.version !== version || slot.state.composing !== composing
        || JSON.stringify(slot.observedSource) !== source || slot.draft !== own || slot.flight !== flight || slot.assetFlight !== assetFlight || slot.drafts.revision !== revision) throw new Error('client-body-drafts-changed')
    }
    guard()
    const stored = await slot.drafts.read(identity, documentId, signal)
    guard()
    let candidates: BodyDraftCandidate[] = stored.records.filter(record => !(record.owned && record.id === slot.draft?.id)).map(record => ({
      draft: { id: record.id, revision: record.revision, token: record.token, current: false }, content: record.content, storage: record.source,
      updatedAt: record.updatedAt, baseVersion: record.baseVersion, composing: Boolean(record.composing), pendingSubmission: false,
    }))
    if (this.bodyDraftCapabilities().current) {
      const token = await sha256(JSON.stringify({ domain: 'body-current', identity, id: slot.draft?.id ?? 'current', content, version, input, composing, pendingHash: slot.pendingHash }))
      guard()
      candidates.push({ draft: { id: slot.draft?.id ?? 'current', revision: input + 1, token, current: true }, content: structuredClone(content),
        storage: stored.records.some(record => record.source === 'durable' && record.owned && record.id === slot.draft?.id && record.revision === slot.draft.revision && record.baseVersion === version && Boolean(record.composing) === composing && JSON.stringify(record.content) === JSON.stringify(content)) ? 'durable' : 'session', updatedAt: slot.draft?.updatedAt ?? 0,
        baseVersion: version, composing, pendingSubmission: Boolean(flight || assetFlight) })
    }
    candidates.sort((a, b) => a.draft.token.localeCompare(b.draft.token))
    if (selected) {
      candidates = candidates.filter(value => value.draft.token === selected)
      if (candidates.length !== 1) throw new Error('client-body-drafts-changed')
    }
    guard()
    return { candidates, coverage: stored.failed ? 'partial' : 'stored-and-session', guard }
  }

  #source(answer: DocumentAnswer): CanonicalSource { return { documentId: answer.content.id, version: answer.version, fingerprint: answer.fingerprint } }
  canonicalSource(): CanonicalSource | undefined { const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active); return slot?.observedSource && { ...slot.observedSource } }
  #checkOperation(operation?: DocumentDraftOperation, answer?: DocumentAnswer): void {
    operation?.signal.throwIfAborted(); operation?.guard()
    if (operation && !operation.localDraft && answer && !sameSource(this.#source(answer), operation.source)) throw new Error('client-source-changed')
  }
  #error(error: unknown): string { return error instanceof WorkspaceServerError ? error.answer.error ?? 'document-request-failed' : 'document-disconnected' }
  #readOnly(slot: Slot): boolean { return this.#client.capabilities?.readOnly === true || Boolean(slot.state.member && !hasRole(slot.state.member, 'editor')) }
  #issues(error: unknown): DocumentIssue[] { const value = error instanceof WorkspaceServerError ? (error.answer as { issues?: DocumentIssue[] }).issues : undefined; return Array.isArray(value) ? value : [] }

  async refresh(directory = this.#active, operation?: DocumentDraftOperation): Promise<void> {
    if (directory === undefined) return
    const slot = this.#slots.get(directory)
    if (!slot) { if (directory === this.#active) await this.open(directory); return }
    if (slot.flight || slot.assetFlight) { slot.refreshed = true; if (operation) throw new Error('client-body-drafts-changed'); return }
    const read = ++slot.read, current = () => {
      const matches = slot.read === read && this.#slots.get(directory) === slot
      if (operation && !matches) throw new Error('client-body-drafts-changed')
      return matches
    }
    try {
      const answer = await this.#client.readDocument(directory, operation?.signal)
      if (!current()) return
      if (slot.flight || slot.assetFlight) { slot.refreshed = true; if (operation) throw new Error('client-body-drafts-changed'); return }
      this.#checkOperation(operation, answer)
      await this.#adopt(slot, answer, () => { this.#checkOperation(operation); return current() })
      if (current()) { this.#persist(slot); this.#emit(slot); void this.#readDrafts(slot) }
    } catch (error) {
      if (operation) throw error
      if (current()) { slot.state = { ...slot.state, error: this.#error(error), issues: this.#issues(error) }; this.#emit(slot) }
    }
  }

  async #adopt(slot: Slot, answer: DocumentAnswer, current = () => true): Promise<void> {
    if (!current()) return
    if (answer.content.id !== slot.state.content?.id) { slot.state = { ...slot.state, error: 'document-identity-changed' }; return }
    if (answer.inherited) slot.state = { ...slot.state, inherited: answer.inherited, ...answer.inheritedFrom ? { inheritedFrom: answer.inheritedFrom } : {} }
    slot.observedSource = this.#source(answer)
    if (answer.version === slot.state.version) {
      if (answer.fingerprint !== slot.state.fingerprint) slot.state = { ...slot.state, fingerprint: answer.fingerprint, issues: answer.issues }
      return
    }
    const remoteHash = await digest(answer.content)
    if (!current()) return
    if (slot.state.dirty || slot.state.composing) {
      const input = slot.input, localHash = await digest(slot.state.content!)
      if (!current()) return
      if (remoteHash === localHash) {
        const same = slot.input === input && !slot.state.composing
        slot.baseHash = remoteHash
        slot.pendingHash = undefined
        slot.state = { ...slot.state, version: answer.version, fingerprint: answer.fingerprint, dirty: !same, error: undefined, issues: answer.issues }
      } else if (slot.pageInput === input) {
        // A structural stream cannot merge a reordered or removed page into a different revision.
        throw new WorkspaceServerError(409, { error: 'document-version-changed' })
      } else if (remoteHash === slot.pendingHash) {
        slot.baseHash = remoteHash; slot.pendingHash = undefined
        slot.state = { ...slot.state, version: answer.version, fingerprint: answer.fingerprint, error: undefined, issues: answer.issues }
      } else if (remoteHash === slot.baseHash) slot.state = { ...slot.state, version: answer.version, fingerprint: answer.fingerprint, issues: answer.issues }
      else if (!slot.state.composing) {
        const content = rebaseDocument(slot.baseContent, slot.state.content!, answer.content)
        const reset = slot.state.reset + (keepsEditorContent(slot.state.content!, content) ? 0 : 1)
        slot.baseHash = remoteHash
        slot.pendingHash = undefined
        slot.state = { ...slot.state, content, reset, version: answer.version, fingerprint: answer.fingerprint, error: undefined, dirty: true, issues: answer.issues }
      }
      if (slot.state.version === answer.version) slot.baseContent = structuredClone(answer.content)
      return
    }
    const reset = slot.state.reset + (keepsEditorContent(slot.state.content!, answer.content) ? 0 : 1)
    slot.baseHash = remoteHash
    slot.baseContent = structuredClone(answer.content)
    slot.observedSource = this.#source(answer)
    slot.state = { ...slot.state, version: answer.version, fingerprint: answer.fingerprint, content: answer.content, reset, error: undefined, issues: answer.issues }
  }

  record(content: PresmiumDocument): void {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (!slot || this.#readOnly(slot) || content.id !== slot.state.content?.id) return
    slot.input++
    slot.state = { ...slot.state, content: structuredClone(content), dirty: true }
    this.#persist(slot); this.#emit(slot)
    this.#schedule(slot)
  }

  #schedule(slot: Slot): void {
    clearTimeout(slot.timer)
    slot.timer = undefined
    if (slot.state.dirty && !slot.state.restored && !slot.state.error && !slot.state.composing) slot.timer = setTimeout(() => { slot.timer = undefined; void this.#save(slot) }, slot.pageInput === slot.input ? PAGE_STREAM_IDLE_MS : 600)
  }

  replace(content: PresmiumDocument): void {
    const current = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (current && this.#readOnly(current)) return
    this.record(content)
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (slot) { slot.state.reset++; this.#emit(slot) }
  }

  composition(composing: boolean, owner = 'body', identity?: string): void {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (!slot || this.#readOnly(slot) || identity !== undefined && identity !== slot.state.identity || slot.compositions.has(owner) === composing) return
    if (composing) slot.compositions.add(owner)
    else slot.compositions.delete(owner)
    slot.state = { ...slot.state, composing: slot.compositions.size > 0 }
    this.#persist(slot); this.#emit(slot)
    this.#schedule(slot)
  }
  interrupt(): void {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (!slot?.state.composing) return
    slot.compositions.clear()
    slot.state = { ...slot.state, composing: false, restored: true, error: 'document-composition-interrupted' }
    this.#persist(slot); this.#emit(slot)
  }

  async #save(slot: Slot, immediate = false, operation?: DocumentDraftOperation): Promise<void> {
    if (immediate) { clearTimeout(slot.timer); slot.timer = undefined }
    else if (slot.timer !== undefined) return
    if (this.#readOnly(slot) || slot.flight || slot.assetFlight || !slot.state.dirty || slot.state.composing || slot.state.restored || slot.state.error || !slot.state.content || !slot.state.version) return
    const check = () => {
      this.#checkOperation(operation)
      if (operation && (slot.state.version !== operation.source.version || !sameSource(slot.observedSource, operation.source))) throw new Error('client-source-changed')
    }
    check()
    slot.read++
    const flight = { id: randomUUID(), input: slot.input, content: structuredClone(slot.state.content), baseVersion: slot.state.version, hash: undefined as string | undefined }
    slot.flight = flight
    let completed = false
    slot.state = { ...slot.state, saving: true }; this.#emit(slot)
    try {
      flight.hash = await digest(flight.content)
      check()
      if (operation && (slot.input !== flight.input || slot.state.composing)) throw new Error('client-body-drafts-changed')
      slot.pendingHash = flight.hash
      this.#persist(slot)
      const answer = await this.#client.changeDocument(slot.state.directory, { id: flight.id, baseDocumentVersion: flight.baseVersion, replacement: flight.content }, operation?.signal)
      if (answer.changeId !== flight.id || answer.document !== slot.state.directory || answer.content.id !== flight.content.id) throw new Error('document-confirmation')
      this.#ack(slot, flight, answer)
      completed = true
    } catch (error) {
      if (!operation && this.#error(error) === 'document-version-changed' && !slot.state.composing) {
        try {
          await this.#adopt(slot, await this.#client.readDocument(slot.state.directory))
          slot.state = { ...slot.state, saving: false }
        } catch (refreshError) { slot.state = { ...slot.state, saving: false, error: this.#error(refreshError), issues: this.#issues(refreshError) } }
      } else slot.state = { ...slot.state, saving: false, error: this.#error(error), issues: this.#issues(error) }
      if (operation) { slot.state = { ...slot.state, restored: true }; throw error }
    } finally {
      if (slot.flight === flight) slot.flight = undefined
      this.#persist(slot); this.#emit(slot)
      void this.#readDrafts(slot)
      if (slot.refreshed && (!operation || completed)) { slot.refreshed = false; await this.refresh(slot.state.directory) }
      if (!operation && !slot.state.error) void this.#save(slot)
      else if (operation && completed && slot.input !== flight.input && !slot.state.error) this.#schedule(slot)
    }
  }
  #ack(slot: Slot, flight: NonNullable<Slot['flight']>, answer: DocumentChangeAnswer): void {
    slot.observedSource = this.#source(answer)
    slot.baseHash = flight.hash!
    slot.baseContent = structuredClone(answer.content)
    slot.pendingHash = undefined
    const same = slot.input === flight.input
    slot.state = { ...slot.state, version: answer.version, fingerprint: answer.fingerprint, ...(same ? { content: answer.content } : {}), dirty: !same, saving: false, error: undefined, issues: answer.issues }
  }

  /** Adopt a verified asset-only transaction without replacing later native text. */
  async #adoptImportedAssets(slot: Slot, before: PresmiumDocument, input: number, answer: DocumentAnswer, owns: () => boolean): Promise<boolean> {
    const withoutAssets = ({ assets: _assets, ...content }: PresmiumDocument) => serialize(content)
    if (!owns() || answer.document !== slot.state.directory || withoutAssets(before) !== withoutAssets(answer.content)
      || !Object.entries(before.assets).every(([id, asset]) => serialize(asset) === serialize(answer.content.assets[id]))) return false
    const baseHash = await digest(answer.content)
    if (!owns()) return false
    const current = slot.state.content!
    const added = Object.entries(answer.content.assets).filter(([id]) => !Object.hasOwn(before.assets, id))
    if (added.some(([id, asset]) => Object.hasOwn(current.assets, id) && serialize(current.assets[id]) !== serialize(asset))) return false
    const same = slot.input === input, content = same ? answer.content : structuredClone(current)
    if (!same) for (const [id, asset] of added) content.assets[id] = structuredClone(asset)
    slot.baseHash = baseHash
    slot.baseContent = structuredClone(answer.content)
    slot.observedSource = this.#source(answer)
    slot.state = { ...slot.state, content, version: answer.version, fingerprint: answer.fingerprint, dirty: !same, error: undefined, issues: answer.issues }
    return true
  }

  async #adoptExternal(slot: Slot, before: PresmiumDocument, input: number, answer: DocumentAnswer, owns: () => boolean, reconcile: (before: PresmiumDocument, answer: DocumentAnswer, current: PresmiumDocument) => PresmiumDocument | undefined): Promise<boolean> {
    if (!owns() || answer.document !== slot.state.directory || answer.content.id !== before.id || !slot.state.content) return false
    if (!reconcile(before, answer, slot.state.content)) return false
    const baseHash = await digest(answer.content)
    if (!owns()) return false
    const content = reconcile(before, answer, slot.state.content!)
    if (!content || content.id !== before.id) return false
    const checked = validateDocument(content)
    if (!checked.document || checked.issues.some(issue => issue.severity === 'error')) return false
    slot.baseHash = baseHash
    slot.baseContent = structuredClone(answer.content)
    slot.pendingHash = undefined
    slot.observedSource = this.#source(answer)
    const reset = slot.state.reset + (keepsEditorContent(slot.state.content!, checked.document) ? 0 : 1)
    slot.state = { ...slot.state, reset, content: structuredClone(checked.document), version: answer.version, fingerprint: answer.fingerprint,
      dirty: slot.input !== input || slot.state.composing || serialize(content) !== serialize(answer.content), error: undefined, issues: answer.issues }
    return true
  }

  get streamingPages(): boolean {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    return !!slot && slot.state.dirty && slot.pageInput === slot.input
  }

  /** Each batch is a real editor revision with the normal recovery backup. Only the turn boundary flushes it. */
  streamPages(content: PresmiumDocument): void {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (!slot || this.#readOnly(slot) || content.id !== slot.state.content?.id || slot.flight || slot.assetFlight
      || slot.state.dirty && !this.streamingPages) throw new Error('client-state-changed')
    slot.pageInput = ++slot.input
    slot.state = { ...slot.state, content, reset: slot.state.reset + 1, dirty: true }
    this.#persist(slot); this.#emit(slot)
    this.#schedule(slot)
  }

  /** Keep references to new files out of the draft and its backup until the whole transaction succeeds. */
  async saveStreamFiles(identity: string, directory: string, version: string, content: PresmiumDocument, fileChanges: SourceTransactionChange[], signal: AbortSignal) {
    const id = randomUUID()
    return this.commitExternal({ identity, version, stream: true },
      () => this.#client.changeDocument(directory, { id, baseDocumentVersion: version, replacement: content, fileChanges }, signal),
      (before, answer, current) => {
        if (serialize(answer.content) !== serialize(content)) return
        return rebaseDocument(before, current, answer.content)
      }, signal).catch(error => {
        if (error instanceof WorkspaceServerError && error.status === 409 && error.answer.exists) throw new Error('stream-file-exists')
        throw error
      })
  }

  /** Reconcile an external source transaction without replacing later native input. */
  async commitExternal<T extends DocumentChangeAnswer>(expected: { identity: string, version: string, stream?: true }, submit: (before: PresmiumDocument, signal?: AbortSignal) => Promise<T>, reconcile: (before: PresmiumDocument, answer: DocumentAnswer, current: PresmiumDocument) => PresmiumDocument | undefined, signal?: AbortSignal): Promise<T> {
    signal?.throwIfAborted()
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (slot && this.#readOnly(slot)) throw new WorkspaceServerError(403, { error: 'permission-denied' })
    if (!slot?.state.content || this.#disposed || slot.state.identity !== expected.identity || slot.state.version !== expected.version
      || slot.state.loading || slot.state.dirty && !(expected.stream && this.streamingPages) || slot.state.saving || slot.state.composing || slot.state.restored || slot.state.recovering || slot.state.error || slot.flight || slot.assetFlight) throw new Error('document-identity-changed')
    const before = structuredClone(slot.state.content), input = slot.input, read = ++slot.read, directory = slot.state.directory, baseHash = slot.baseHash, fingerprint = slot.state.fingerprint, { identity, version } = expected
    const owns = () => !this.#disposed && this.#slots.get(directory) === slot && slot.state.identity === identity && slot.read === read && slot.state.version === version
    let refreshClean = false
    const work = Promise.resolve().then(async () => {
      signal?.throwIfAborted()
      if (this.#active !== directory || !owns()) throw new Error('document-identity-changed')
      const answer = await submit(structuredClone(before), signal)
      if (!answer.changeId || !await this.#adoptExternal(slot, before, input, answer, owns, reconcile)) throw new Error('document-version-changed')
      return answer
    })
    slot.assetFlight = work
    slot.state = { ...slot.state, saving: true }; this.#emit(slot)
    try { return await work }
    catch (error) {
      if (owns()) {
        try {
          // The write may have committed before cancellation or a lost response.
          // Reconciliation reads remain independent of the submit signal.
          slot.refreshed = false
          const answer = await this.#client.readDocument(directory)
          const unchanged = answer.document === directory && answer.content.id === before.id && answer.version === version && answer.fingerprint === fingerprint && await digest(answer.content) === baseHash
          if (owns() && !unchanged && !await this.#adoptExternal(slot, before, input, answer, owns, reconcile) && owns()) {
            refreshClean = error instanceof WorkspaceServerError && error.status === 409 && slot.input === input && !slot.state.composing
            if (!refreshClean) slot.state = { ...slot.state, error: 'document-version-changed' }
          }
        } catch { if (owns()) slot.state = { ...slot.state, error: this.#error(error) } }
      }
      throw error
    } finally {
      if (slot.assetFlight === work) {
        slot.assetFlight = undefined
        slot.state = { ...slot.state, saving: false }
        this.#persist(slot); this.#emit(slot)
        if (!this.#disposed && this.#active === directory) {
          if (refreshClean && owns() && slot.input === input && !slot.state.composing) await this.refresh(directory)
          else if (slot.refreshed) { slot.refreshed = false; await this.refresh(directory) }
          if (!slot.state.error) void this.#save(slot)
        }
      }
    }
  }

  /** The file and its asset declaration share the actor's write boundary. */
  async importImage(file: File, identity: string, signal?: AbortSignal, kind: 'image' | 'video' = 'image'): Promise<DocumentImageImportAnswer> {
    await this.flush(signal)
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (slot && this.#readOnly(slot)) throw new WorkspaceServerError(403, { error: 'permission-denied' })
    if (!slot?.state.content || !slot.state.version || slot.state.identity !== identity || slot.state.dirty || slot.state.saving || slot.state.composing || slot.state.error) throw new Error('document-identity-changed')
    const before = structuredClone(slot.state.content), input = slot.input, version = slot.state.version
    let request = this.#imageImports.get(file)
    if (!request || request.identity !== identity || request.version !== version) {
      request = { identity, version, id: randomUUID() }
      this.#imageImports.set(file, request)
    }
    const read = ++slot.read
    const owns = () => this.#slots.get(slot.state.directory) === slot && slot.read === read && slot.state.version === version
    slot.state = { ...slot.state, saving: true }; this.#emit(slot)
    const work = (async () => {
      const answer = await this.#client.importDocumentImage(slot.state.directory, file, { id: request!.id, baseDocumentVersion: request!.version }, signal, kind)
      if (answer.changeId !== request!.id || answer.content.id !== before.id || answer.content.assets[answer.assetId]?.kind !== kind) throw new Error('document-confirmation')
      if (!await this.#adoptImportedAssets(slot, before, input, answer, owns)) throw new Error('document-version-changed')
      return answer
    })()
    slot.assetFlight = work
    this.#syncLeaveProtection()
    try { return await work }
    catch (error) {
      // A lost reply may still have committed the file. Reconcile only a proven
      // asset addition; an unrelated external edit remains a source conflict.
      if (owns()) {
        try {
          slot.refreshed = false
          const answer = await this.#client.readDocument(slot.state.directory)
          if (!await this.#adoptImportedAssets(slot, before, input, answer, owns) && owns()) slot.state = { ...slot.state, error: 'document-version-changed' }
        } catch { /* The native upload error and the pending source draft remain. */ }
      }
      if (error instanceof WorkspaceServerError && error.status >= 400 && error.status < 500 && this.#imageImports.get(file) === request) this.#imageImports.delete(file)
      throw error
    } finally {
      if (slot.assetFlight === work) slot.assetFlight = undefined
      slot.state = { ...slot.state, saving: false }
      this.#persist(slot); this.#emit(slot)
      void this.#readDrafts(slot)
      if (slot.refreshed) { slot.refreshed = false; await this.refresh(slot.state.directory) }
      if (!slot.state.error) void this.#save(slot)
    }
  }

  async retry(operation?: DocumentDraftOperation): Promise<void> {
    if (this.#disposed || this.#active === undefined) return
    const slot = this.#slots.get(this.#active)
    if (!slot) { await this.open(this.#active); return }
    if (slot.flight || slot.assetFlight || slot.state.composing) return
    this.#checkOperation(operation)
    const previousError = slot.state.error, restored = slot.state.restored, input = slot.input
    if (!operation) slot.state = { ...slot.state, restored: false, error: undefined }
    try {
      await this.refresh(slot.state.directory, operation)
      this.#checkOperation(operation)
      if (operation && slot.input !== input) throw new Error('client-body-drafts-changed')
      if (operation) slot.state = { ...slot.state, restored: false, error: undefined }
      if (slot.state.error) { if (!previousError) this.#emit(slot); return }
      await this.#save(slot, true, operation)
    } catch (error) {
      if (operation && slot.input === input && this.#slots.get(slot.state.directory) === slot) { slot.state = { ...slot.state, restored: restored || slot.state.restored, error: slot.state.error ?? previousError }; this.#emit(slot) }
      throw error
    }
  }
  async discard(operation?: DocumentDraftOperation): Promise<boolean | void> {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (!slot || slot.flight || slot.assetFlight || slot.state.composing) return
    const pendingSave = slot.timer !== undefined
    clearTimeout(slot.timer); slot.timer = undefined
    let discarded = false
    const directory = slot.state.directory, identity = slot.state.identity, documentId = slot.state.content?.id, input = slot.input, read = ++slot.read
    const current = () => { this.#checkOperation(operation); return !this.#disposed && this.#slots.get(directory) === slot && slot.read === read && slot.input === input
      && slot.state.identity === identity && !slot.state.composing && !slot.flight && !slot.assetFlight }
    try {
      const answer = await this.#client.readDocument(directory, operation?.signal)
      if (!current()) return
      if (answer.document !== directory || answer.content.id !== documentId) {
        slot.state = { ...slot.state, error: 'document-identity-changed' }; this.#emit(slot)
        return
      }
      this.#checkOperation(operation, answer)
      const baseHash = await digest(answer.content)
      this.#checkOperation(operation)
      if (!current()) return
      slot.observedSource = this.#source(answer)
      discarded = true
      slot.input++; slot.baseHash = baseHash
      slot.pendingHash = undefined
      slot.compositions.clear()
      slot.state = { ...slot.state, content: answer.content, version: answer.version, fingerprint: answer.fingerprint, dirty: false, restored: false, composing: false, reset: slot.state.reset + 1, error: undefined, issues: answer.issues }
      this.#persist(slot); this.#emit(slot)
      if (operation && slot.backup) await waitForDraft(slot.backup.done, operation.signal)
      void this.#readDrafts(slot)
      return true
    } catch (error) { if (operation) throw error; if (current()) { slot.state = { ...slot.state, error: this.#error(error) }; this.#emit(slot) } }
    finally { if (!discarded && pendingSave && this.#slots.get(directory) === slot && slot.input === input && slot.timer === undefined) this.#schedule(slot) }
  }
  async flush(signal?: AbortSignal): Promise<void> {
    signal?.throwIfAborted()
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (!slot) return
    if (slot.state.composing || slot.state.restored || slot.state.error) throw new Error(slot.state.error ?? 'document-draft-unconfirmed')
    const started = Date.now()
    while (slot.state.dirty || slot.flight || slot.assetFlight) {
      signal?.throwIfAborted()
      if (slot.state.error || slot.state.composing || slot.state.restored) throw new Error(slot.state.error ?? 'document-draft-unconfirmed')
      const remaining = 30000 - (Date.now() - started)
      if (remaining <= 0) throw new Error('document-save-timeout')
      const waiters = slot.saveWaiters ??= new Set()
      await new Promise<void>((resolve, reject) => {
        const cleanup = () => {
          clearTimeout(timer)
          waiters.delete(changed)
          signal?.removeEventListener('abort', cancelled)
        }
        const changed = () => { cleanup(); resolve() }
        const failed = (error: unknown) => { cleanup(); reject(error) }
        const cancelled = () => failed(signal?.reason)
        const timer = setTimeout(() => failed(new Error('document-save-timeout')), remaining)
        waiters.add(changed)
        signal?.addEventListener('abort', cancelled, { once: true })
        void this.#save(slot, true).catch(failed)
      })
    }
    signal?.throwIfAborted()
  }

  #persist(slot: Slot): boolean {
    const identity = slot.state.identity
    if (!identity || !slot.state.content || !slot.state.version) return false
    let commit: DocumentDraftCommit | undefined
    // A record this tab no longer holds was removed or replaced; the next backup starts a new one.
    if (slot.draft && !slot.drafts.holds(slot.draft)) { slot.draft = undefined; slot.draftOrigins = undefined }
    if (!slot.state.dirty && !slot.state.composing && !slot.flight) {
      if (slot.draft && slot.clearing?.record === slot.draft) return true
      if (!slot.draft) {
        slot.persistFailure = false; slot.state.backupPending = false
        slot.state.storageFailure = slot.legacyFailure === 'write'
        return true
      }
      commit = slot.drafts.remove(identity, slot.draft, slot.draftOrigins ?? [])
    } else {
      commit = slot.drafts.write(identity, { content: slot.state.content, baseVersion: slot.state.version, baseHash: slot.baseHash, input: slot.input,
        pendingHash: slot.flight?.hash ?? slot.pendingHash, composing: slot.state.composing, origins: slot.draftOrigins }, slot.draft)
    }
    slot.persistFailure = !commit
    slot.state.backupPending = Boolean(commit && !commit.clearing)
    slot.backup = commit
    if (commit?.clearing) slot.clearing = commit
    if (commit) {
      const previous = slot.draft?.id, input = slot.input
      if (!commit.clearing) slot.draft = commit.record
      const ticket = commit
      void ticket.done.then(result => {
        if (slot.clearing === ticket) slot.clearing = undefined
        if (this.#disposed || this.#slots.get(slot.state.directory) !== slot || slot.state.identity !== identity || slot.backup !== ticket) return
        if (result === 'superseded') return
        slot.persistFailure = result === 'failed'
        slot.state = { ...slot.state, backupPending: false, storageFailure: Boolean(slot.persistFailure || slot.legacyFailure === 'write') }
        if (result === 'committed' && ticket.clearing && slot.input === input && !slot.state.dirty && !slot.state.composing) {
          slot.draft = undefined; slot.draftOrigins = undefined; slot.backup = undefined
        }
        this.#emit(slot)
        if (ticket.clearing || previous !== ticket.record.id) void this.#readDrafts(slot)
      })
    }
    slot.state.storageFailure = Boolean(slot.persistFailure || slot.legacyFailure === 'write')
    slot.state.recoveryReadFailure = Boolean(slot.draftFailure || slot.legacyFailure === 'read')
    return Boolean(commit)
  }

  async #restore(slot: Slot, answer: DocumentAnswer): Promise<void> {
    const identity = slot.state.identity!, read = slot.read, input = slot.input
    const migrated = await slot.drafts.migrate(identity, answer.content.id, slot.storage)
    if (this.#disposed || this.#slots.get(slot.state.directory) !== slot || slot.state.identity !== identity || slot.read !== read || slot.input !== input) return
    slot.legacyFailure = migrated
    await this.#readDrafts(slot)
  }

  async #readDrafts(slot: Slot): Promise<void> {
    const identity = slot.state.identity, documentId = slot.state.content?.id
    if (!identity || !documentId || this.#disposed) return
    const read = slot.draftRead = (slot.draftRead ?? 0) + 1, sourceRead = slot.read, input = slot.input, baseHash = slot.baseHash, own = slot.draft?.id
    const current = () => !this.#disposed && this.#slots.get(slot.state.directory) === slot && slot.state.identity === identity && slot.draftRead === read && slot.read === sourceRead && slot.input === input && slot.baseHash === baseHash && slot.draft?.id === own
    try {
      if (slot.legacyFailure) {
        const migrated = await slot.drafts.migrate(identity, documentId, slot.storage)
        if (!current()) return
        slot.legacyFailure = migrated
      }
      const { records, failed } = await slot.drafts.read(identity, documentId), choices: DocumentDraftChoice[] = []
      if (!current()) return
      for (const record of records) {
        if (record.id === own && record.owned || slot.draftOrigins?.some(value => value.id === record.id && value.revision === record.revision && value.token === record.token)) continue
        if (!record.composing && await digest(record.content) === baseHash) continue
        if (!current()) return
        choices.push({ preview: draftPreview(slot.baseContent, record.content), id: record.id, revision: record.revision, token: record.token, updatedAt: record.updatedAt, baseVersion: record.baseVersion, source: record.source })
      }
      if (!current()) return
      slot.draftFailure = failed
      slot.state = { ...slot.state, recoveryDrafts: choices.sort((a, b) => b.updatedAt - a.updatedAt || a.id.localeCompare(b.id)),
        storageFailure: Boolean(slot.persistFailure || slot.legacyFailure === 'write'), recoveryReadFailure: Boolean(failed || slot.legacyFailure === 'read') }
      this.#emit(slot)
    } catch {
      if (current()) { slot.draftFailure = true; slot.state = { ...slot.state, recoveryReadFailure: true }; this.#emit(slot) }
    }
  }

  /** Selecting a candidate never writes the source or replaces this tab's only snapshot. */
  async recoverDraft(value: DocumentDraftReference, request?: DocumentDraftOperation): Promise<'restored' | 'already-saved' | void> {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (slot && this.#readOnly(slot)) return
    if (!slot?.state.identity || !slot.state.content || slot.state.loading || slot.flight || slot.assetFlight || slot.state.composing || this.#disposed) return
    const identity = slot.state.identity, documentId = slot.state.content.id, input = slot.input, read = ++slot.read
    const operation = slot.recoveryOperation = (slot.recoveryOperation ?? 0) + 1
    const pendingSave = slot.timer !== undefined
    clearTimeout(slot.timer); slot.timer = undefined
    let adopted = false
    let protectedRecord: { id?: string, revision?: number } | undefined
    const current = () => { this.#checkOperation(request); return !this.#disposed && this.#active === slot.state.directory && this.#slots.get(slot.state.directory) === slot && slot.state.identity === identity && slot.read === read && slot.input === input && slot.recoveryOperation === operation
      && !slot.state.composing && !slot.flight && !slot.assetFlight && (!protectedRecord || slot.draft?.id === protectedRecord.id && slot.draft?.revision === protectedRecord.revision) }
    slot.state = { ...slot.state, recovering: true, recoveryChanged: false }; this.#emit(slot)
    try {
      this.#checkOperation(request)
      if (!this.#persist(slot)) { this.#emit(slot); return }
      const backup = slot.backup
      if (backup && await waitForDraft(backup.done, request?.signal) !== 'committed') return
      if (!current()) return
      protectedRecord = { id: slot.draft?.id, revision: slot.draft?.revision }
      const candidate = (await slot.drafts.read(identity, documentId, request?.signal)).records.find(record => record.id === value.id && record.revision === value.revision && record.token === value.token)
      if (!current()) return
      this.#checkOperation(request)
      if (!candidate) { slot.state = { ...slot.state, recoveryChanged: true }; return }
      const answer = await this.#client.readDocument(slot.state.directory, request?.signal)
      if (!current()) return
      if (answer.document !== slot.state.directory || answer.content.id !== documentId) { slot.state = { ...slot.state, error: 'document-identity-changed' }; return }
      this.#checkOperation(request, answer)
      slot.observedSource = this.#source(answer)
      // Older LAN HTTP drafts stored canonical JSON in place of a SHA-256 fingerprint.
      const [localHash, remoteHash, candidateBaseHash, pendingHash] = await Promise.all([
        digest(candidate.content), digest(answer.content),
        candidate.baseHash.startsWith('json:') ? sha256(candidate.baseHash.slice(5)) : candidate.baseHash,
        candidate.pendingHash?.startsWith('json:') ? sha256(candidate.pendingHash.slice(5)) : candidate.pendingHash,
      ])
      if (!current()) return
      this.#checkOperation(request)
      const origins = [...new Map([...(candidate.origins ?? []), { id: candidate.id, revision: candidate.revision, token: candidate.token }].map(value => [JSON.stringify([value.id, value.revision, value.token]), value])).values()]
      if (localHash === remoteHash && !candidate.composing) {
        const settled = await slot.drafts.settle(identity, origins, request && { ...request, guard: () => { if (!current()) throw new Error('client-body-drafts-changed') } })
        if (!current()) return
        slot.persistFailure = !settled
        if (!settled) return
        return 'already-saved'
      }
      const conflict = answer.version !== candidate.baseVersion && remoteHash !== candidateBaseHash && remoteHash !== pendingHash
      const version = remoteHash === pendingHash || remoteHash === candidateBaseHash ? answer.version : candidate.baseVersion
      const baseHash = remoteHash === pendingHash ? remoteHash : candidateBaseHash
      const record = await slot.drafts.fork(identity, { content: candidate.content, baseVersion: version, baseHash, input: input + 1,
        pendingHash, composing: Boolean(candidate.composing), origins }, request && { ...request, guard: () => { if (!current()) throw new Error('client-body-drafts-changed') } })
      if (!current()) { if (record) slot.drafts.archive(record); return }
      if (!record) { slot.persistFailure = true; slot.state = { ...slot.state, storageFailure: true }; return }
      clearTimeout(slot.timer); slot.timer = undefined
      this.#checkOperation(request)
      if (slot.draft) slot.drafts.archive(slot.draft)
      slot.input = input + 1; slot.baseHash = baseHash; slot.pendingHash = pendingHash; slot.draft = record; slot.draftOrigins = origins
      slot.backup = undefined; slot.persistFailure = false
      adopted = true
      slot.compositions.clear()
      slot.state = { ...slot.state, content: candidate.content, version, fingerprint: answer.fingerprint, dirty: true, restored: true, composing: false,
        backupPending: false, storageFailure: slot.legacyFailure === 'write', reset: slot.state.reset + 1,
        error: conflict ? 'document-version-changed' : candidate.composing ? 'document-composition-interrupted' : undefined, issues: answer.issues }
      return 'restored'
    } catch (error) {
      if (request) throw error
      if (current()) slot.state = { ...slot.state, error: this.#error(error), issues: this.#issues(error) }
    } finally {
      if (!this.#disposed && this.#slots.get(slot.state.directory) === slot && slot.state.identity === identity && slot.recoveryOperation === operation) {
        if (!adopted && slot.input === input && pendingSave && slot.timer === undefined) this.#schedule(slot)
        slot.state = { ...slot.state, recovering: false }; this.#emit(slot); void this.#readDrafts(slot)
      }
    }
  }

  async forgetDraft(value: DocumentDraftReference, request?: DocumentDraftOperation): Promise<boolean | void> {
    return this.forgetDrafts([value], request)
  }

  /** Retire only the displayed revisions together; another tab's newer input stays recoverable. */
  async forgetDrafts(values: readonly DocumentDraftReference[], request?: DocumentDraftOperation): Promise<boolean | void> {
    const slot = this.#active === undefined ? undefined : this.#slots.get(this.#active)
    if (!values.length || !slot?.state.identity || !slot.state.content || slot.state.recovering || slot.flight || slot.assetFlight || slot.state.composing || this.#disposed) return
    const identity = slot.state.identity, documentId = slot.state.content.id, input = slot.input, read = slot.read
    const operation = slot.recoveryOperation = (slot.recoveryOperation ?? 0) + 1
    const current = () => { this.#checkOperation(request); return !this.#disposed && this.#active === slot.state.directory && this.#slots.get(slot.state.directory) === slot && slot.state.identity === identity && slot.input === input && slot.read === read && slot.recoveryOperation === operation && !slot.state.composing && !slot.flight && !slot.assetFlight }
    slot.state = { ...slot.state, recovering: true }; this.#emit(slot)
    try {
      this.#checkOperation(request)
      const records = (await slot.drafts.read(identity, documentId, request?.signal)).records
      const candidates = values.map(value => records.find(record => record.id === value.id && record.revision === value.revision && record.token === value.token))
      if (!current()) return
      this.#checkOperation(request)
      if (candidates.some(candidate => candidate?.owned && candidate.id === slot.draft?.id)) return
      if (candidates.some(candidate => !candidate)) slot.state = { ...slot.state, recoveryChanged: true }
      else {
        const settled = await slot.drafts.settle(identity, values, request && { ...request, guard: () => { if (!current()) throw new Error('client-body-drafts-changed') } })
        if (!current()) return
        slot.persistFailure = !settled
        slot.state = { ...slot.state, recoveryChanged: false, storageFailure: Boolean(slot.persistFailure || slot.legacyFailure === 'write') }
        return settled
      }
    } catch (error) { if (request) throw error; if (current()) { slot.persistFailure = true; slot.state = { ...slot.state, storageFailure: true } } }
    finally {
      if (!this.#disposed && this.#slots.get(slot.state.directory) === slot && slot.state.identity === identity && slot.recoveryOperation === operation) {
        slot.state = { ...slot.state, recovering: false }; this.#emit(slot); void this.#readDrafts(slot)
      }
    }
  }

  dispose(): void {
    this.#disposed = true; this.#syncLeaveProtection(); this.close()
    if (typeof window !== 'undefined') { window.removeEventListener('storage', this.#storageChanged); window.removeEventListener('focus', this.#draftFocus) }
    for (const slot of this.#slots.values()) { clearTimeout(slot.timer); this.#persist(slot); slot.drafts.close() }
  }
}
