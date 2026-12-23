export interface DraftStoreOperation { signal?: AbortSignal, guard?(): void }
export async function waitForDraft<T>(work: Promise<T>, signal?: AbortSignal): Promise<T> {
  signal?.throwIfAborted()
  if (!signal) return work
  return new Promise<T>((resolve, reject) => {
    const abort = () => { signal.removeEventListener('abort', abort); reject(signal.reason) }
    signal.addEventListener('abort', abort, { once: true })
    work.then(value => { signal.removeEventListener('abort', abort); signal.aborted ? reject(signal.reason) : resolve(value) }, error => { signal.removeEventListener('abort', abort); reject(error) })
  })
}

export type DraftStoreResult = 'committed' | 'superseded' | 'failed'
export interface DraftStoreCommit { generation: number, done: Promise<DraftStoreResult> }
interface Operation extends DraftStoreCommit {
  key: string
  raw?: string
  markers: readonly [string, string][]
  finish(result: DraftStoreResult): void
}
const DATABASE = 'presmium.document-drafts.v1'
const ENTRIES = 'backups'

/** A native host can keep drafts in the local application profile instead of a browser origin. */
export interface DraftStorage {
  remember?(key: string, value: string | null): void
  read(prefixes: readonly string[], signal?: AbortSignal, maxEntries?: number): Promise<Map<string, unknown>>
  commit(change: { key?: string, raw?: string, expected?: string, markers: readonly [string, string][] }, signal?: AbortSignal): Promise<{ committed: boolean, foreign: boolean }>
}
let hostStorage: DraftStorage | undefined
export function setDraftStorage(storage: DraftStorage | undefined): void { hostStorage = storage }
/** Mirror changes only after the browser copy succeeds. */
export function storeLocalChange(key: string, value: string | null): void {
  if (value === null) localStorage.removeItem(key)
  else localStorage.setItem(key, value)
  hostStorage?.remember?.(key, value)
}

/** One actor's latest snapshot replaces only its pending snapshot, never its in-flight transaction. */
export class DocumentDraftStore {
  readonly #storage = hostStorage
  #database?: Promise<IDBDatabase>
  #channel?: BroadcastChannel
  #closing = false
  #generation = 0
  #flight?: Operation
  #pending?: Operation
  readonly #confirmed = new Map<string, string>()
  readonly #foreign = new Set<string>()
  readonly #scope: string
  readonly #writerOwner?: string
  readonly #family?: 'comment' | 'component'

  constructor(scope: string, changed?: () => void, notifications?: { owner?: string, family?: 'comment' | 'component' }) {
    this.#scope = scope
    const writerOwner = this.#writerOwner = notifications?.owner, family = this.#family = notifications?.family
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        this.#channel = new BroadcastChannel(DATABASE)
        this.#channel.onmessage = event => { if (!this.#closing && event.data?.scope === scope && (!family || !event.data.family || event.data.family === family) && (!writerOwner || event.data.owner !== writerOwner)) changed?.() }
      } catch { /* Reopening still reads actual storage when cross-tab notification is unavailable. */ }
    }
  }

  conflicted(key: string): boolean { return this.#foreign.has(key) }
  owns(key: string, raw: string): boolean { return this.#confirmed.get(key) === raw }
  release(key: string): void { if (this.#flight?.key !== key && this.#pending?.key !== key) this.#confirmed.delete(key) }

  #db(): Promise<IDBDatabase> {
    if (!this.#database) {
      const work = new Promise<IDBDatabase>((resolve, reject) => {
        let finished = false
        const request = indexedDB.open(DATABASE, 1)
        request.onupgradeneeded = () => { if (!request.result.objectStoreNames.contains(ENTRIES)) request.result.createObjectStore(ENTRIES) }
        request.onerror = () => { finished = true; reject(request.error) }
        request.onblocked = () => { finished = true; reject(new Error('document-draft-storage-blocked')) }
        request.onsuccess = () => {
          const db = request.result
          if (finished) { db.close(); return }
          finished = true
          const reset = () => { if (this.#database === work) this.#database = undefined }
          db.onversionchange = () => { db.close(); reset() }
          db.onclose = reset
          resolve(db)
        }
      })
      this.#database = work
      void work.catch(() => { if (this.#database === work) this.#database = undefined })
    }
    return this.#database
  }

  async read(prefixes: readonly string[], signal?: AbortSignal, maxEntries?: number): Promise<Map<string, unknown>> {
    if (this.#closing) throw new Error('document-draft-storage-closed')
    if (maxEntries !== undefined && (!Number.isSafeInteger(maxEntries) || maxEntries < 1)) throw new Error('document-draft-read-limit')
    signal?.throwIfAborted()
    if (this.#storage) return this.#storage.read(prefixes, signal, maxEntries)
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const cancel = () => { signal?.removeEventListener('abort', cancel); reject(signal?.reason) }
      signal?.addEventListener('abort', cancel, { once: true })
      this.#db().then(value => { signal?.removeEventListener('abort', cancel); resolve(value) }, error => { signal?.removeEventListener('abort', cancel); reject(error) })
    })
    signal?.throwIfAborted()
    if (this.#closing) throw new Error('document-draft-storage-closed')
    return new Promise((resolve, reject) => {
      const values = new Map<string, unknown>(), tx = db.transaction(ENTRIES, 'readonly'), store = tx.objectStore(ENTRIES)
      let exceeded = false
      const cancel = () => { try { tx.abort() } catch { /* The readonly transaction may already have completed. */ } }
      const stop = () => signal?.removeEventListener('abort', cancel)
      signal?.addEventListener('abort', cancel, { once: true })
      tx.oncomplete = () => { stop(); signal?.aborted ? reject(signal.reason) : resolve(values) }
      tx.onabort = () => { stop(); reject(signal?.aborted ? signal.reason : exceeded ? new Error('document-draft-read-limit') : tx.error ?? new Error('document-draft-read-aborted')) }
      tx.onerror = () => { stop(); reject(tx.error) }
      for (const prefix of prefixes) {
        const request = store.openCursor(IDBKeyRange.bound(prefix, `${prefix}\uffff`))
        request.onsuccess = () => {
          const cursor = request.result
          if (cursor) {
            const key = String(cursor.key)
            if (maxEntries !== undefined && values.size >= maxEntries && !values.has(key)) { exceeded = true; tx.abort(); return }
            values.set(key, cursor.value); cursor.continue()
          }
        }
      }
    })
  }

  #notify(): void { if (!this.#closing) this.#channel?.postMessage({ scope: this.#scope, ...this.#writerOwner ? { owner: this.#writerOwner } : {}, ...this.#family ? { family: this.#family } : {} }) }

  async #commit(key: string | undefined, raw: string | undefined, markers: readonly [string, string][], operation?: DraftStoreOperation): Promise<{ committed: boolean, foreign: boolean }> {
    try {
      operation?.signal?.throwIfAborted(); operation?.guard?.()
      if (this.#storage) {
        const result = await this.#storage.commit({ key, raw, expected: key === undefined ? undefined : this.#confirmed.get(key), markers }, operation?.signal)
        operation?.signal?.throwIfAborted(); operation?.guard?.()
        return result
      }
      const db = await waitForDraft(this.#db(), operation?.signal)
      operation?.signal?.throwIfAborted(); operation?.guard?.()
      return await new Promise((resolve, reject) => {
        const tx = db.transaction(ENTRIES, 'readwrite', { durability: 'strict' }), store = tx.objectStore(ENTRIES)
        let foreign = false, failure: unknown
        const abort = () => { try { tx.abort() } catch {} }
        const stop = () => operation?.signal?.removeEventListener('abort', abort)
        operation?.signal?.addEventListener('abort', abort, { once: true })
        tx.oncomplete = () => { stop(); resolve({ committed: true, foreign }) }
        tx.onabort = () => { stop(); failure || operation?.signal?.aborted ? reject(failure ?? operation?.signal?.reason) : resolve({ committed: false, foreign }) }
        tx.onerror = () => { /* The abort event delivers the terminal transaction result. */ }
        if (tx.durability !== 'strict') { tx.abort(); return }
        const check = () => { operation?.signal?.throwIfAborted(); operation?.guard?.() }
        const apply = () => {
          check()
          for (const [marker, value] of markers) store.put(value, marker)
        }
        if (key === undefined) {
          if (operation) {
            const gate = store.get(markers[0]?.[0] ?? 'presmium-draft-guard')
            gate.onsuccess = () => { try { apply() } catch (error) { failure = error; abort() } }
          } else { try { apply() } catch (error) { failure = error; abort() } }
          return
        }
        const request = store.get(key), expected = this.#confirmed.get(key)
        request.onsuccess = () => {
          try {
            check()
            foreign = request.result !== expected
            if (raw !== undefined) {
              if (foreign) { tx.abort(); return }
              store.put(raw, key)
            } else if (!foreign) store.delete(key)
            apply()
          } catch (error) { failure = error; abort() }
        }
      })
    } catch (error) { if (operation) throw error; return { committed: false, foreign: false } }
  }

  #stage(key: string, raw: string | undefined, markers: readonly [string, string][]): DraftStoreCommit | undefined {
    if (this.#closing) return
    let finish!: (result: DraftStoreResult) => void
    const done = new Promise<DraftStoreResult>(resolve => finish = resolve)
    const next: Operation = { generation: ++this.#generation, key, raw, markers, done, finish }
    this.#pending?.finish('superseded')
    this.#pending = next
    void this.#drain()
    return next
  }

  put(key: string, raw: string): DraftStoreCommit | undefined { return this.#stage(key, raw, []) }
  remove(key: string, markers: readonly [string, string][]): DraftStoreCommit | undefined { return this.#stage(key, undefined, markers) }

  async #drain(): Promise<void> {
    if (this.#flight || !this.#pending) return
    const operation = this.#pending
    this.#pending = undefined; this.#flight = operation
    const result = await this.#commit(operation.key, operation.raw, operation.markers)
    if (result.foreign) { this.#foreign.add(operation.key); this.#confirmed.delete(operation.key) }
    if (result.committed) {
      if (operation.raw === undefined) this.#confirmed.delete(operation.key)
      else this.#confirmed.set(operation.key, operation.raw)
    }
    this.#flight = undefined
    operation.finish(result.committed ? 'committed' : 'failed')
    if (result.committed) this.#notify()
    if (this.#pending) void this.#drain()
    else if (this.#closing) this.#closeDatabase()
  }

  /** A candidate copy must be strictly committed before the actor switches to it. */
  async create(key: string, raw: string, operation?: DraftStoreOperation): Promise<boolean> {
    if (this.#closing) return false
    const result = await this.#commit(key, raw, [], operation)
    if (result.committed) { this.#confirmed.set(key, raw); this.#notify() }
    return result.committed
  }

  async mark(markers: readonly [string, string][], operation?: DraftStoreOperation): Promise<boolean> {
    if (this.#closing) return false
    const result = await this.#commit(undefined, undefined, markers, operation)
    if (result.committed) this.#notify()
    return result.committed
  }

  #closeDatabase(): void { void this.#database?.then(db => db.close(), () => {}) }
  close(): void {
    this.#closing = true; this.#channel?.close()
    if (!this.#flight && !this.#pending) this.#closeDatabase()
  }
}
