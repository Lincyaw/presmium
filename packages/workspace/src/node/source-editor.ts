import { createHash } from 'node:crypto'
import { closeSync, constants, fstatSync, lstatSync, openSync, readSync, readdirSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { WORKSPACE_CONFIG } from '@lincyaw/compiler'
import { DOCUMENT_ENTRY, SOURCE_MAX_BYTES, SOURCE_MAX_FILES } from '@lincyaw/kernel'
import type { ConflictAnswer, DocumentFileChange, FilesAnswer, Member, Revision, SavedAnswer, SourceAnswer, SourceFile, SourceTransactionAnswer, SourceTransactionChange, DocumentDefaults, EffectiveDocument, PresmiumDocument, SettingOrigins } from '@lincyaw/kernel'
import { isWithin } from '../domain/paths.ts'
import { effectiveContent, inheritedContent, inheritedOrigins, listDocumentEntries, readDocumentSummary } from './config.ts'
import type { DocumentEntry, WorkspaceConfig } from './config.ts'
import { RequestError } from './errors.ts'
import { checkDocumentText } from './document-check.ts'
import type { DocumentLocks } from './locks.ts'
import { documentDirOf, FilesError, writeChanges } from './writer.ts'
import type { DocumentWriter } from './writer.ts'

export const MAX_SOURCE = SOURCE_MAX_BYTES
export const MAX_SOURCE_CHANGES = SOURCE_MAX_FILES
const MAX_FILES = 2000
const HIDDEN_FROM_EDITOR = new Set(['node_modules', 'dist', '.git', '.presmium'])
const BINARY = /\.(?:png|jpe?g|gif|webp|avif|ico|bmp|pdf|wasm|zip|gz|tgz|bz2|xz|7z|woff2?|ttf|otf|eot|mp3|mp4|m4a|wav|ogg|oga|webm|mov|avi|mkv|bin|so|dylib|dll|exe|pyc|xlsx?|docx?|pptx?|parquet|npy|npz|pkl|db|sqlite)$/i

function validateSourceText(path: string, content: unknown): asserts content is string {
  if (typeof content !== 'string' || BINARY.test(path) || content.includes('\0')) throw new RequestError(415, `${path} is not a text file`)
}

export function validateDocumentSource(path: string, content: string, before?: Uint8Array): void {
  if (path !== DOCUMENT_ENTRY && !path.endsWith(`/${DOCUMENT_ENTRY}`)) return
  const checked = checkDocumentText(content)
  if (checked.syntax) throw new RequestError(422, 'document-invalid', { issues: [{ path: '', code: 'json-syntax', message: 'The document is not valid JSON.', severity: 'error' }] })
  if (!checked.document || checked.issues.some(issue => issue.severity === 'error')) throw new RequestError(422, 'document-invalid', { issues: checked.issues })
  if (before) {
    let previous: unknown
    try { previous = JSON.parse(Buffer.from(before).toString('utf8').replace(/^\uFEFF/, '')) } catch {}
    if (previous && typeof previous === 'object' && 'id' in previous && typeof previous.id === 'string' && previous.id !== checked.document.id) throw new RequestError(422, 'document-identity-changed')
  }
}

export function versionOf(bytes: Uint8Array | string): string {
  return createHash('sha256').update(bytes).digest('hex').slice(0, 20)
}

export interface SourceEditorOptions {
  config: WorkspaceConfig
  writer: DocumentWriter
  locks?: DocumentLocks
  beforeWrite?(paths: string[], historyLocked: boolean): Promise<void>
}

interface Scope {
  document: string
  home: boolean
}

export interface SourceTransactionHistory {
  /** Runs on final locked preimages, before any file is created or changed. */
  check?(files: readonly { path: string, before?: Uint8Array }[]): void
  run<T>(work: () => Promise<T>): Promise<T>
  commit(paths: string[], lang: string | undefined): Promise<Revision | undefined>
}
interface TransactionFile { path: string, content: string | Uint8Array, base: string | null }

/** The source files the browser's editor lists, opens, creates and saves, as far as the member and the page's document may. */
export class SourceEditor {
  readonly #config: WorkspaceConfig
  readonly #writer: DocumentWriter
  readonly #locks?: DocumentLocks
  readonly #beforeWrite?: SourceEditorOptions['beforeWrite']

  constructor(options: SourceEditorOptions) {
    this.#config = options.config
    this.#writer = options.writer
    this.#locks = options.locks
    this.#beforeWrite = options.beforeWrite
  }

  /** The document in `document` with its inherited settings filled in, for decisions; never saved. */
  effective(document: string, content: PresmiumDocument): EffectiveDocument {
    return effectiveContent(this.#config, document, content)
  }

  /** What the document in `document` inherits from its ancestors and the workspace defaults. */
  inherited(document: string, content: PresmiumDocument): DocumentDefaults {
    return inheritedContent(this.#config, document, content)
  }

  /** Which ancestor (or the workspace defaults, null) each setting the document in `document` inherits comes from. */
  inheritedFrom(document: string, content: PresmiumDocument): SettingOrigins {
    return inheritedOrigins(this.#config, document, content)
  }

  scope(document: string): Scope {
    return { document, home: document === '' && !this.#config.singleDeck }
  }

  roots(scope: Scope): string[] {
    if (!scope.home) return [scope.document]
    return ['']
  }

  canEdit(scope: Scope, path: string, member: Member): boolean {
    return this.#canEdit(scope, path, member)
  }

  #canEdit(scope: Scope, path: string, member: Member, documents?: readonly DocumentEntry[]): boolean {
    if (path === WORKSPACE_CONFIG) return (scope.home || (this.#config.singleDeck && scope.document === '')) && member.roles.includes('owner')
    if (scope.home && member.roles.includes('owner')) return true
    const dir = documentDirOf(this.#config, path)
    if (dir === undefined) return scope.home && member.roles.includes('owner')
    return scope.home ? (documents ?? listDocumentEntries(this.#config)).some(doc => doc.dir === dir) : dir === scope.document
  }

  files(scope: Scope, member: Member): FilesAnswer {
    const files: SourceFile[] = []
    const documents = scope.home ? listDocumentEntries(this.#config) : undefined
    let truncated = false
    const walk = (dir: string, owner: string | undefined) => {
      let names: string[]
      try {
        names = readdirSync(join(this.#config.root, dir)).sort()
      } catch {
        return
      }
      for (const name of names) {
        if (HIDDEN_FROM_EDITOR.has(name) || name.startsWith('.')) continue
        const path = dir ? `${dir}/${name}` : name
        const found = lstatSync(join(this.#config.root, path), { throwIfNoEntry: false })
        if (!found || found.isSymbolicLink()) continue
        if (found.isDirectory() && (scope.home || documentDirOf(this.#config, `${path}/x`) === owner)) {
          walk(path, owner)
        } else if (found.isFile() && this.#canEdit(scope, path, member, documents)) {
          if (files.length >= MAX_FILES) {
            truncated = true
            return
          }
          files.push({ path, ...BINARY.test(name) ? { binary: true as const } : {} })
        }
      }
    }
    walk(scope.home ? '' : scope.document, scope.home ? undefined : scope.document)
    return { document: scope.document, home: scope.home, ...documents ? { documents: documents.map(doc => doc.dir) } : {}, files, ...truncated ? { truncated: true as const } : {} }
  }

  #documentHolding(path: string, documents: readonly DocumentEntry[]): DocumentEntry | undefined {
    let found: DocumentEntry | undefined
    for (const doc of documents) if (isWithin(path, doc.dir) && (!found || doc.dir.length > found.dir.length)) found = doc
    return found
  }

  /** Checks path and document policy without requiring a file to exist. */
  assertEditable(scope: Scope, path: string, member: Member): void {
    this.#assertEditable(scope, path, member)
  }

  #assertEditable(scope: Scope, path: string, member: Member, documents?: readonly DocumentEntry[]): void {
    if (typeof path !== 'string' || !path || path.startsWith('/') || path.includes('\\') || path.includes('\0') || path.split('/').some(part => part === '' || part === '.' || part === '..' || HIDDEN_FROM_EDITOR.has(part))) throw new RequestError(400, 'workspace-path-invalid', { path: String(path).slice(0, 500) })
    if (!this.#canEdit(scope, path, member, documents)) throw new RequestError(403, 'workspace-file-forbidden', { path })
  }

  /** A regular file under the same path and document policy as source editing. */
  readableFile(scope: Scope, path: string, member: Member): string {
    return this.#readableFile(scope, path, member)
  }

  #readableFile(scope: Scope, path: string, member: Member, documents?: readonly DocumentEntry[]): string {
    this.#assertEditable(scope, path, member, documents)
    const file = join(this.#config.root, path)
    let real: string
    try {
      real = realpathSync(file)
    } catch {
      throw new RequestError(404, 'workspace-file-missing', { path })
    }
    if (real !== file || !lstatSync(file).isFile()) throw new RequestError(403, 'workspace-file-irregular', { path })
    return file
  }

  #readBytes(scope: Scope, path: string, member: Member, documents?: readonly DocumentEntry[]): Buffer {
    const file = this.#readableFile(scope, path, member, documents)
    const before = lstatSync(file)
    const fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
    try {
      const opened = fstatSync(fd)
      if (!opened.isFile() || opened.dev !== before.dev || opened.ino !== before.ino) throw new RequestError(409, 'source-file-changed')
      if (opened.size > MAX_SOURCE) throw new RequestError(413, `${path} is larger than the editor opens (${MAX_SOURCE} bytes)`)
      const bytes = Buffer.alloc(opened.size + 1)
      let length = 0, count = 0
      while (length < bytes.length && (count = readSync(fd, bytes, length, bytes.length - length, null)) > 0) length += count
      const after = fstatSync(fd), current = lstatSync(file)
      if (length !== opened.size || after.size !== opened.size || after.mtimeMs !== opened.mtimeMs || after.ctimeMs !== opened.ctimeMs
        || current.dev !== opened.dev || current.ino !== opened.ino || realpathSync(file) !== file) throw new RequestError(409, 'source-file-changed')
      return bytes.subarray(0, length)
    } finally { closeSync(fd) }
  }

  read(scope: Scope, path: string, member: Member): SourceAnswer {
    const bytes = this.#readBytes(scope, path, member)
    if (BINARY.test(path) || bytes.includes(0)) throw new RequestError(415, `${path} is not a text file`)
    let content: string
    try {
      content = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
    } catch {
      throw new RequestError(415, `${path} is not UTF-8 text`)
    }
    return { path, content, version: versionOf(bytes) }
  }

  async create(scope: Scope, path: string, member: Member): Promise<SourceAnswer> {
    const documents = listDocumentEntries(this.#config)
    this.#assertEditable(scope, path, member, documents)
    if (path === DOCUMENT_ENTRY || path.endsWith(`/${DOCUMENT_ENTRY}`)) throw new RequestError(422, 'create-a-document-with-valid-content')
    if (BINARY.test(path)) throw new RequestError(415, `${path} is not a text file`)
    const document = this.#documentHolding(path, documents)?.dir
    const scopeDir = document ?? ''
    const release = this.#locks ? await this.#locks.acquire(scopeDir, 'editor:create') : () => {}
    try {
      await this.#writer.create(path, Buffer.alloc(0), document === undefined)
      return { path, content: '', version: versionOf('') }
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new RequestError(409, `${path} already exists`, { exists: true })
      if (error instanceof FilesError) throw new RequestError(403, error.message)
      throw error
    } finally {
      release()
    }
  }

  /** Saves related sources as one authoring change; any failed write or commit restores all preimages. */
  async transaction(scope: Scope, changes: SourceTransactionChange[], member: Member, history?: SourceTransactionHistory): Promise<SourceTransactionAnswer> {
    return this.#transaction(scope, changes, member, history)
  }

  /** Checks the same scope, size, CAS and candidate rules without writing or committing. */
  async planTransaction(scope: Scope, changes: SourceTransactionChange[], member: Member): Promise<SourceTransactionAnswer> {
    return this.#transaction(scope, changes, member, undefined, undefined, true)
  }

  /** A validated authoring document and one new original attachment share CAS, rollback and history. */
  async transactionWithBinary(scope: Scope, document: SourceTransactionChange, attachment: { path: string, content: Uint8Array }, member: Member, history?: SourceTransactionHistory): Promise<SourceTransactionAnswer> {
    if (document.path !== DOCUMENT_ENTRY && !document.path.endsWith(`/${DOCUMENT_ENTRY}`) || document.base === null) throw new RequestError(400, 'document-transaction-required')
    if (!attachment.content.byteLength || attachment.content.byteLength > 16 << 20) throw new RequestError(413, 'production.asset-size')
    return this.#transaction(scope, [document, { ...attachment, content: new Uint8Array(attachment.content), base: null }], member, history, attachment.path)
  }

  async #transaction(scope: Scope, changes: TransactionFile[], member: Member, history?: SourceTransactionHistory, binaryPath?: string, dryRun = false): Promise<SourceTransactionAnswer> {
    if (changes.length === 0 || changes.length > MAX_SOURCE_CHANGES) throw new RequestError(400, `a source transaction takes 1 to ${MAX_SOURCE_CHANGES} files`)
    const paths = new Set<string>()
    const known = listDocumentEntries(this.#config)
    let bytes = 0
    const documents = changes.map(change => {
      this.#assertEditable(scope, change.path, member, known)
      if (paths.has(change.path)) throw new RequestError(400, `a source path occurs twice: ${change.path}`)
      paths.add(change.path)
      if (change.path !== binaryPath) {
        validateSourceText(change.path, change.content)
        bytes += Buffer.byteLength(change.content, 'utf8')
      }
      return this.#documentHolding(change.path, known)
    })
    if (bytes > MAX_SOURCE) throw new RequestError(413, `the transaction is larger than the editor saves (${MAX_SOURCE} bytes)`)
    for (const path of paths) if ([...paths].some(other => path !== other && path.startsWith(`${other}/`))) throw new RequestError(400, `a source file cannot also be a parent directory: ${path}`)
    const document = documents[0]
    if ((!document && !(scope.home && member.roles.includes('owner'))) || documents.some(found => found?.dir !== document?.dir)) throw new RequestError(400, 'a source transaction must stay in one document or the owner workspace scope')
    if (!document && changes.some(change => change.path === DOCUMENT_ENTRY || change.path.endsWith(`/${DOCUMENT_ENTRY}`))) throw new RequestError(422, 'create-a-document-with-valid-content')
    const scopeDir = document?.dir ?? ''
    const release = this.#locks ? await this.#locks.acquire(scopeDir, 'editor:transaction') : () => {}
    const work = async (): Promise<SourceTransactionAnswer> => {
      const current = listDocumentEntries(this.#config)
      for (const [index, change] of changes.entries()) {
        this.#assertEditable(scope, change.path, member, current)
        if (this.#documentHolding(change.path, current)?.dir !== documents[index]?.dir) throw new RequestError(409, 'source-scope-changed')
      }
      // Read every preimage before creating directories or writing any file.
      const snapshots = changes.map(change => {
        const written = typeof change.content === 'string' ? Buffer.from(change.content, 'utf8') : Buffer.from(change.content)
        if (change.base !== null) {
          const before = this.#readBytes(scope, change.path, member, known)
          const version = versionOf(before)
          if (version !== change.base) throw new RequestError(409, `${change.path} changed since it was opened`, { conflict: { path: change.path, version, content: before.toString('utf8') } })
          if (BINARY.test(change.path) || before.includes(0)) throw new RequestError(415, `${change.path} is not a text file`)
          try { new TextDecoder('utf-8', { fatal: true }).decode(before) } catch { throw new RequestError(415, `${change.path} is not UTF-8 text`) }
          const executable = (lstatSync(join(this.#config.root, change.path)).mode & 0o111) !== 0
          return { path: change.path, before, written, executable }
        }
        const file = join(this.#config.root, change.path)
        let parent = this.#config.root
        for (const part of change.path.split('/').slice(0, -1)) {
          parent = join(parent, part)
          const found = lstatSync(parent, { throwIfNoEntry: false })
          if (found && (!found.isDirectory() || realpathSync(parent) !== parent)) throw new RequestError(403, `${change.path} has no regular workspace parent`)
          if (!found) break
        }
        if (lstatSync(file, { throwIfNoEntry: false })) throw new RequestError(409, `${change.path} already exists`, { exists: true })
        return { path: change.path, before: undefined, written, executable: false }
      })
      for (const snapshot of snapshots) if (snapshot.path !== binaryPath) validateDocumentSource(snapshot.path, snapshot.written.toString('utf8'), snapshot.before)
      history?.check?.(snapshots)
      if (dryRun) return { versions: snapshots.map(snapshot => ({ path: snapshot.path, version: versionOf(snapshot.written) })) }
      const created: string[] = []
      const edited = snapshots.filter(snapshot => snapshot.before && !snapshot.written.equals(snapshot.before))
      const touched = snapshots.filter(snapshot => !snapshot.before || !snapshot.written.equals(snapshot.before)).map(snapshot => snapshot.path)
      if (touched.length) await this.#beforeWrite?.(touched, Boolean(history))
      const lang = history && touched.length && document ? readDocumentSummary(this.#config, document).lang : undefined
      const write = async (next: DocumentFileChange[]) => document ? await this.#writer.write(next) : writeChanges(this.#config, next, true)
      try {
        // Exclusive creation prevents replacing a file created outside serve after validation.
        for (const snapshot of snapshots) if (!snapshot.before) {
          await this.#writer.create(snapshot.path, snapshot.written, document === undefined)
          created.push(snapshot.path)
        }
        if (edited.length) await write(edited.map(snapshot => ({ path: snapshot.path, content: snapshot.written, ...snapshot.executable ? { executable: true } : {} })))
        const revision = history && touched.length ? await history.commit(touched, lang) : undefined
        return { versions: snapshots.map(snapshot => ({ path: snapshot.path, version: versionOf(snapshot.written) })), ...revision ? { revision } : {} }
      } catch (error) {
        try {
          await write([
            ...snapshots.flatMap(snapshot => snapshot.before ? [{ path: snapshot.path, content: snapshot.before, ...snapshot.executable ? { executable: true } : {} }] : []),
            ...created.map(path => ({ path, remove: true as const })),
          ])
        } catch (rollback) {
          throw new Error(`source transaction failed (${error instanceof Error ? error.message : String(error)}); restoring sources also failed (${rollback instanceof Error ? rollback.message : String(rollback)})`)
        }
        throw error
      }
    }
    try {
      return await (history ? history.run(work) : work())
    } finally {
      release()
    }
  }

  /**
   * Writes the text over the version the editor opened. `commit` makes a change a revision while the document's lock
   * is still held; when it fails, the file is put back as it was and the save fails.
   */
  async save(scope: Scope, path: string, content: string, base: string, member: Member, commit?: (path: string, lang: string | undefined) => Promise<Revision | undefined>): Promise<SavedAnswer> {
    const documents = listDocumentEntries(this.#config)
    const document = this.#documentHolding(path, documents)
    const outside = document === undefined
    const scopeDir = document?.dir ?? ''
    const release = this.#locks ? await this.#locks.acquire(scopeDir, 'editor:save') : () => {}
    try {
      const readBase = () => {
        const bytes = this.#readBytes(scope, path, member, documents)
        const now = versionOf(bytes)
        if (now === base) return bytes
        const conflict: Omit<ConflictAnswer, 'error'> = { conflict: { version: now, content: bytes.toString('utf8') } }
        throw new RequestError(409, `${path} changed since it was opened`, conflict)
      }
      const bytes = readBase()
      validateSourceText(path, content)
      const written = Buffer.from(content, 'utf8')
      validateDocumentSource(path, content, bytes)
      if (written.byteLength > MAX_SOURCE) throw new RequestError(413, `the text is larger than the editor saves (${MAX_SOURCE} bytes)`)
      if (written.equals(bytes)) return { version: base }
      if (this.#beforeWrite) {
        await this.#beforeWrite([path], false)
        // External editors do not take our lock while the history baseline is being prepared.
        readBase()
      }
      const change: DocumentFileChange = { path, content: written, ...(lstatSync(join(this.#config.root, path)).mode & 0o111) !== 0 ? { executable: true } : {} }
      const lang = commit && document ? readDocumentSummary(this.#config, document).lang : undefined
      const write = async (next: DocumentFileChange) => (outside ? writeChanges(this.#config, [next], true) : await this.#writer.write([next]))
      await write(change)
      let revision: Revision | undefined
      if (commit) {
        try {
          revision = await commit(path, lang)
        } catch (error) {
          await write({ ...change, content: bytes })
          throw error
        }
      }
      return { version: versionOf(written), ...revision ? { revision } : {} }
    } finally {
      release()
    }
  }
}
