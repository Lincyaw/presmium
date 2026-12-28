import { copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { randomBytes } from 'node:crypto'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { versionOf } from './source-editor.ts'
import { splitPages } from '../domain/split-pages.ts'
import type { DocumentSplit } from '@lincyaw/kernel'
import { fnv1a64, copyEmbeddedBlock, DOCUMENT_ENTRY, documentFolderName, withReferenceFallbacks, freshDocumentId, hasRole, isRecord, ranksBetween, validateDocument } from '@lincyaw/kernel'
import type { BlockId, DocumentId, Member, PresmiumDocument, TreeOperation, TreeOperationResult } from '@lincyaw/kernel'
import { isWithin } from '../domain/paths.ts'
import { effectiveContent, isDocumentDir } from './config.ts'
import type { WorkspaceConfig } from './config.ts'
import { TRASH_DIR, TRASH_RECORD } from './document-index.ts'
import type { DocumentIndex, TrashRecord } from './document-index.ts'
import { documentsDiff } from './document-operations.ts'
import type { DocumentsChange } from './document-operations.ts'
import { updateDocumentPaths } from './project-files.ts'
import { RequestError } from './errors.ts'
import { lockedError } from './locks.ts'
import type { DocumentLocks } from './locks.ts'
import type { Revisions } from './revisions.ts'
import { DEFAULT_TEMPLATE, listTemplates } from './templates.ts'
import { makeDocumentDir, realDirectory } from './writer.ts'
import type { DocumentWriter } from './writer.ts'

/** Default container for top-level documents. */
export const NEW_DOCUMENTS_DIR = 'docs'
const TITLE_MAX = 200
/** Settings a document created under a parent leaves to it (see the inherited settings in docs/ir.md). */
const INHERITED_METADATA = ['lang', 'plugins', 'presmium', 'renderers', 'execute', 'checks'] as const
const AUTOMATIC_TRAILER = 'Presmium-Automatic'
/** How long titles must stay the same before references to them are updated. */
const TITLES_SETTLE_MS = 2000
/** The author of the revisions Presmium records on its own (reference titles brought up to date). */
const AUTOMATIC_MEMBER: Member = { id: 'presmium', name: 'Presmium', roles: ['owner'] }

export interface TreeOperationsOptions {
  config: WorkspaceConfig
  index: DocumentIndex
  writer: DocumentWriter
  locks: DocumentLocks
  revisions?: Revisions
  baseline?: Promise<void>
  /** Documents were added or removed. */
  changed(change: DocumentsChange): Promise<void> | void
  /** Documents (by folder) changed title or place without any being added or removed. */
  placed?(dirs: string[]): Promise<void> | void
  warn?(message: string): void
}

/** The undo log of one operation: what it moved, wrote and created, undone in reverse when it fails. */
class Journal {
  readonly #root: string
  readonly #before: (paths: string[]) => Promise<void>
  readonly #undo: (() => void)[] = []
  readonly #after: (() => void)[] = []
  readonly paths = new Set<string>()
  /** `before` records the files' state before they change, so the revision shows the change (the local history's baseline). */
  constructor(root: string, before: (paths: string[]) => Promise<void>) { this.#root = root; this.#before = before }
  #abs(path: string) { return join(this.#root, path) }
  async #touch(...paths: string[]) {
    // A moved folder already has a preimage. Never checkpoint an intermediate version of its children.
    const fresh = paths.filter(path => ![...this.paths].some(root => isWithin(path, root)))
    if (fresh.length) await this.#before(fresh)
    for (const path of paths) this.paths.add(path)
  }
  async write(path: string, content: string) {
    await this.#touch(path)
    const file = this.#abs(path), before = existsSync(file) ? readFileSync(file) : undefined
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, content)
    this.#undo.push(() => { if (before) writeFileSync(file, before); else rmSync(file, { force: true }) })
  }
  async move(from: string, to: string) {
    await this.#touch(from, to)
    const target = this.#abs(to)
    if (lstatSync(target, { throwIfNoEntry: false })) throw new RequestError(409, 'tree.folder-conflict')
    mkdirSync(dirname(target), { recursive: true })
    renameSync(this.#abs(from), target)
    this.#undo.push(() => renameSync(target, this.#abs(from)))
  }
  async created(path: string) {
    await this.#touch(path)
    this.#undo.push(() => rmSync(this.#abs(path), { recursive: true, force: true }))
  }
  async copyFile(from: string, to: string) {
    const target = this.#abs(to)
    if (existsSync(target)) return
    await this.created(to)
    mkdirSync(dirname(target), { recursive: true })
    copyFileSync(this.#abs(from), target)
  }
  /** Removed for good only once the operation is recorded; until then it waits beside the workspace's state. */
  async discard(path: string) {
    await this.#touch(path)
    const parked = join(this.#root, '.presmium', `discarded-${randomBytes(6).toString('hex')}`)
    mkdirSync(dirname(parked), { recursive: true })
    renameSync(this.#abs(path), parked)
    this.#undo.push(() => renameSync(parked, this.#abs(path)))
    this.#after.push(() => rmSync(parked, { recursive: true, force: true }))
  }
  rollback() { for (const undo of this.#undo.reverse()) { try { undo() } catch { /* Every other step is still undone. */ } } }
  finish() { for (const done of this.#after) { try { done() } catch { /* A leftover in .presmium is harmless. */ } } }
}

/**
 * The workspace's tree operations (docs/authoring-actions.md): each is atomic, the documents it changes are written
 * together and recorded as one revision, under the documents' locks. Reordering changes only placement.
 * Explicitly renaming a document also moves its directory, including any nested documents.
 */
export class TreeOperations {
  readonly #options: TreeOperationsOptions
  /** Documents whose titles changed, waiting for them to settle before the references to them are updated. */
  readonly #titled = new Set<DocumentId>()
  #titleTimer?: ReturnType<typeof setTimeout>
  #refreshing = false
  #stop: () => void

  constructor(options: TreeOperationsOptions) {
    this.#options = options
    this.#stop = options.index.onTitles((changed) => {
      for (const id of changed) this.#titled.add(id)
      clearTimeout(this.#titleTimer)
      this.#titleTimer = setTimeout(() => {
        void this.refreshFallbacks().catch(error => options.warn?.(`could not refresh reference titles: ${error instanceof Error ? error.message : String(error)}`))
      }, TITLES_SETTLE_MS)
      this.#titleTimer.unref?.()
    })
  }

  close(): void {
    this.#stop()
    clearTimeout(this.#titleTimer)
  }

  /** The document folders of the workspace, from the index. */
  #dirs(): string[] {
    return [...this.#options.index.scan().documents.values()].map(entry => entry.dir)
  }

  get #root() { return this.#options.config.root }

  #read(dir: string): PresmiumDocument {
    try { return JSON.parse(readFileSync(join(this.#root, dir, DOCUMENT_ENTRY), 'utf8').replace(/^﻿/, '')) as PresmiumDocument }
    catch { throw new RequestError(422, 'document-invalid') }
  }

  async #write(journal: Journal, dir: string, document: PresmiumDocument) {
    const checked = validateDocument(document)
    if (!checked.document || checked.issues.some(issue => issue.severity === 'error')) throw new RequestError(422, 'document-invalid', { issues: checked.issues.filter(issue => issue.severity === 'error').slice(0, 3) })
    await journal.write(`${dir}/${DOCUMENT_ENTRY}`, `${JSON.stringify(document, null, 2)}\n`)
  }

  #live(id: DocumentId) {
    const found = this.#options.index.scan().documents.get(id)
    if (!found) throw new RequestError(404, 'tree.not-found', { id })
    return found
  }

  /** The rank between `after` (or the start) and the sibling following it, among `parent`'s children other than `moving`. */
  #rankAfter(parent: DocumentId | null, after: DocumentId | null | undefined, moving?: DocumentId): string {
    const { tree, documents } = this.#options.index.scan()
    const siblings = (tree?.children.get(parent) ?? []).filter(id => id !== moving)
    const rank = (id: DocumentId | undefined) => id === undefined ? null : documents.get(id)?.placement.rank || null
    if (after === null || after === undefined) return ranksBetween(null, rank(siblings[0]), 1)[0]!
    const at = siblings.indexOf(after)
    if (at < 0) throw new RequestError(400, 'tree.not-found', { after })
    return ranksBetween(rank(after), rank(siblings[at + 1]), 1)[0]!
  }

  #freshDir(title: string, parent: DocumentId | null): string {
    const container = parent === null ? NEW_DOCUMENTS_DIR : this.#live(parent).dir
    const folder = join(this.#root, container)
    const newContainer = parent === null && !lstatSync(folder, { throwIfNoEntry: false })
    if (!this.#options.index.includesFolder(container) || (!newContainer && !realDirectory(this.#root, container))
      || (parent === null && existsSync(join(folder, DOCUMENT_ENTRY)))) throw new RequestError(409, 'tree.folder-conflict')
    return this.#unusedDir(`${container}/${documentFolderName(title)}`)
  }

  /** Keep collisions local, including when the original name is reserved for output or translations. */
  #unusedDir(base: string, current?: string): string {
    const { config, index } = this.#options
    const source = current && lstatSync(join(this.#root, current))
    for (let n = 1; ; n++) {
      const dir = n === 1 ? base : `${base}-${n}`
      if (isDocumentDir(config, dir) && index.includesFolder(dir)) {
        const existing = lstatSync(join(this.#root, dir), { throwIfNoEntry: false })
        if (!existing) return dir
        // On a case-insensitive volume a differently cased spelling may be the same folder.
        if (current && source && existing.dev === source.dev && existing.ino === source.ino) return current
      } else if (n > 1) {
        // An exclusion pattern can hide every suffix.
        throw new RequestError(409, 'tree.folder-conflict')
      }
    }
  }

  #title(value: string): string {
    const title = value.replace(/\s+/g, ' ').trim()
    if (!title) throw new RequestError(400, 'tree.title-empty')
    return [...title].slice(0, TITLE_MAX).join('')
  }

  /** The documents below `id` in tree order, deepest last. */
  #descendants(id: DocumentId): DocumentId[] {
    const { tree } = this.#options.index.scan()
    const out: DocumentId[] = []
    const walk = (at: DocumentId) => { for (const child of tree?.children.get(at) ?? []) { out.push(child); walk(child) } }
    walk(id)
    return out
  }

  /**
   * Runs the operation's changes under the documents' locks and the history's lock, then records them as one revision;
   * on any failure every change is undone and nothing is recorded.
   */
  async #run(kind: TreeOperation['type'] | 'split', locked: string[], member: Member, origin: 'editor' | 'agent', work: (journal: Journal) => Promise<{ summary: string, body?: string, documents: DocumentId[], created?: DocumentId, converted?: TreeOperationResult['converted'], toTopLevel?: TreeOperationResult['toTopLevel'] }>, automatic = false): Promise<TreeOperationResult> {
    const { locks, revisions, index } = this.#options
    await index.ready()
    const before = this.#dirs()
    const execute = async () => {
      const claim = locks.claimAll(locked, `document:tree-${kind}`)
      if ('holder' in claim) throw lockedError(claim.document, claim.holder)
      const journal = new Journal(this.#root, async paths => { await revisions?.checkpoint(paths) })
      try {
        const done = await work(journal)
        const paths = [...journal.paths]
        const revision = revisions ? await revisions.commitWhileLocked({ paths, summary: done.summary, body: done.body ?? '', origin: { kind: origin, member }, ...automatic ? { trailers: [[AUTOMATIC_TRAILER, 'reference-titles']] } : {} }) : undefined
        journal.finish()
        return { ...done, revision: revision?.id, paths: [...journal.paths], dirs: [...locked, ...[...journal.paths].map(path => path.endsWith(`/${DOCUMENT_ENTRY}`) ? path.slice(0, -DOCUMENT_ENTRY.length - 1) : path)] }
      } catch (error) {
        journal.rollback()
        throw error
      } finally { claim.release() }
    }
    const done = revisions ? await revisions.transaction(execute) : await execute()
    // A renamed folder can contain nested documents whose files did not change.
    await index.changed(done.paths, kind === 'rename' && !automatic && done.paths.some(path => !path.endsWith(`/${DOCUMENT_ENTRY}`)))
    const change = documentsDiff(before, this.#dirs())
    if (change.added.length || change.removed.length) await this.#options.changed(change)
    else await this.#options.placed?.(done.dirs)
    return {
      tree: this.#options.index.tree(),
      ...done.created ? { created: done.created } : {},
      revisions: done.revision ? done.documents.map(document => ({ document, revision: done.revision! })) : [],
      ...done.converted?.length ? { converted: done.converted } : {},
      ...done.toTopLevel?.length ? { toTopLevel: done.toTopLevel } : {},
    }
  }

  async split(from: string, request: DocumentSplit, member: Member, preview: boolean) {
    if (!hasRole(member, 'editor')) throw new RequestError(403, 'authoring-permission-denied')
    const { index, writer } = this.#options
    if (!preview) await this.#options.baseline
    await index.ready()
    const title = this.#title(request.title)
    const { source, parent, after } = request
    const directory = this.#freshDir(title, parent)
    const prepare = () => {
      if (this.#live(source.documentId).dir !== from) throw new RequestError(409, 'document-version-changed')
      if (parent !== null) this.#live(parent)
      const bytes = readFileSync(join(this.#root, from, DOCUMENT_ENTRY))
      if (versionOf(bytes) !== source.version || fnv1a64(bytes.toString('utf8')) !== source.fingerprint) throw new RequestError(409, 'document-version-changed')
      const original = this.#read(from)
      if (original.id !== source.documentId) throw new RequestError(409, 'document-version-changed')
      const { documents } = index.scan()
      const result = splitPages(original, request.sections)
      if (result.error) throw new RequestError(409, result.error)
      const { retained, extracted } = result
      for (const entry of documents.values()) {
        for (const { target } of entry.sites) {
          if (target.document === original.id && (target.section && Object.hasOwn(extracted.sections, target.section)
            || target.block && Object.hasOwn(extracted.blocks, target.block))) throw new RequestError(409, 'page-referenced', { document: entry.dir })
        }
      }
      extracted.id = freshDocumentId(new Set(documents.keys()))
      extracted.metadata.title = title
      extracted.placement = { parent, rank: this.#rankAfter(parent, after) }
      for (const doc of [retained, extracted]) {
        const issues = validateDocument(doc).issues.filter(issue => issue.severity === 'error')
        if (issues.length) throw new RequestError(422, 'document-invalid', { issues: issues.slice(0, 3) })
      }
      return { retained, extracted }
    }
    const summary = (retained: PresmiumDocument) => ({ directory, moved: request.sections.length, remaining: retained.sectionOrder.length })
    if (preview) return summary(prepare().retained)
    let remaining = 0
    const result = await this.#run('split', [from, directory], member, 'agent', async journal => {
      const { retained, extracted } = prepare()
      remaining = retained.sectionOrder.length
      makeDocumentDir(this.#root, directory)
      await journal.created(directory)
      await writer.copy(from, directory, extracted.id, title)
      await this.#write(journal, directory, extracted)
      await this.#write(journal, from, retained)
      return { summary: `Split pages into ${title}`, documents: [retained.id, extracted.id], created: extracted.id }
    })
    return { directory, moved: request.sections.length, remaining, created: result.created, revision: result.revisions[0]?.revision }
  }

  async apply(operation: TreeOperation, member: Member, origin: 'editor' | 'agent' = 'editor'): Promise<TreeOperationResult> {
    if (!hasRole(member, 'editor')) throw new RequestError(403, 'authoring-permission-denied')
    if (this.#options.config.singleDeck) throw new RequestError(409, 'tree.single-document')
    const { index } = this.#options
    // Resolve IDs and descendants only after the initial history snapshot and any intervening file events.
    await this.#options.baseline
    await index.ready()
    switch (operation.type) {
      case 'create': {
        const title = this.#title(operation.title)
        const dir = this.#freshDir(title, operation.parent)
        return this.#run('create', [dir], member, origin, async (journal) => {
          const templates = listTemplates(this.#options.config)
          const template = templates.includes(DEFAULT_TEMPLATE) ? DEFAULT_TEMPLATE : templates[0]
          if (!template) throw new RequestError(409, 'tree.template-missing')
          const id = freshDocumentId(new Set(index.scan().documents.keys()))
          makeDocumentDir(this.#root, dir)
          await journal.created(dir)
          await this.#options.writer.template(dir, template, title, id)
          const document = this.#read(dir)
          document.placement = { parent: operation.parent, rank: this.#rankAfter(operation.parent, operation.after) }
          if (operation.parent !== null) for (const field of INHERITED_METADATA) delete document.metadata[field]
          await this.#write(journal, dir, document)
          return { summary: `Create document ${title}`, body: `Folder: ${dir}`, documents: [id], created: id }
        })
      }
      case 'move': {
        const moved = this.#live(operation.id)
        if (operation.parent !== null) {
          this.#live(operation.parent)
          if (operation.parent === operation.id || this.#descendants(operation.id).includes(operation.parent)) throw new RequestError(409, 'tree.cycle')
        }
        return this.#run('move', [moved.dir], member, origin, async (journal) => {
          const document = this.#read(moved.dir)
          document.placement = { parent: operation.parent, rank: this.#rankAfter(operation.parent, operation.after, operation.id) }
          await this.#write(journal, moved.dir, document)
          const under = operation.parent === null ? 'to the top level' : `under ${index.scan().documents.get(operation.parent)?.title ?? operation.parent}`
          return { summary: `Move document ${document.metadata.title} ${under}`, documents: [operation.id] }
        })
      }
      case 'rename': {
        const title = this.#title(operation.title)
        return this.#run('rename', [''], member, origin, async journal => {
          const { dir: from, title: was } = this.#live(operation.id)
          const parent = index.tree().nodes[operation.id]!.parent
          const container = parent === null ? from.split('/').slice(0, -1).join('/') : this.#live(parent).dir
          if (!from || isWithin(container, from) || !realDirectory(this.#root, from) || !realDirectory(this.#root, container)) throw new RequestError(409, 'tree.folder-conflict')
          const to = this.#unusedDir((container ? container + '/' : '') + documentFolderName(title), from)
          const documents: DocumentId[] = []
          const writes = new Map<string, PresmiumDocument>()
          // Plan against the original tree. An unsupported link or excluded child must leave the folder in place.
          for (const { dir, id } of index.scan().documents.values()) {
            if (from === to && id !== operation.id) continue
            const next = isWithin(dir, from) ? to + dir.slice(from.length) : dir
            if (dir !== next && (!isDocumentDir(this.#options.config, next) || !index.includesFolder(next))) throw new RequestError(409, 'tree.folder-conflict')
            const document = this.#read(dir)
            if (document.id !== id) throw new RequestError(409, 'document-version-changed')
            const before = JSON.stringify(document)
            if (from !== to) updateDocumentPaths(document, dir, next, { op: 'rename', dir: from, to })
            if (id === operation.id) {
              const first = document.sections[document.sectionOrder[0]!]
              if (first && first.title === document.metadata.title) first.title = title
              document.metadata.title = title
            }
            if (JSON.stringify(document) !== before) writes.set(next, document)
            if (writes.has(next) || dir !== next) documents.push(id)
          }
          if (from !== to) await journal.move(from, to)
          for (const [dir, document] of writes) await this.#write(journal, dir, document)
          return { summary: `Rename document ${was} to ${title}`, body: `Folder: ${from} → ${to}`, documents }
        })
      }
      case 'duplicate': {
        const original = this.#live(operation.id)
        const english = (effectiveContent(this.#options.config, original.dir, this.#read(original.dir)).metadata.lang ?? '').startsWith('en')
        const parent = operation.parent === undefined ? index.tree().nodes[operation.id]!.parent : operation.parent
        const title = operation.title !== undefined ? this.#title(operation.title) : [...`${original.title}${english ? ' (copy)' : ' 副本'}`].slice(0, TITLE_MAX).join('')
        const dir = this.#freshDir(title, parent)
        return this.#run('duplicate', [dir], member, origin, async (journal) => {
          const id = freshDocumentId(new Set(index.scan().documents.keys()))
          makeDocumentDir(this.#root, dir)
          await journal.created(dir)
          await this.#options.writer.copy(original.dir, dir, id, title)
          if (operation.parent !== undefined && operation.parent !== original.placement.parent) {
            const document = this.#read(dir)
            document.placement = { parent: operation.parent, rank: this.#rankAfter(operation.parent, null) }
            await this.#write(journal, dir, document)
          }
          return { summary: `Duplicate document ${original.title}`, body: `Folder: ${dir}`, documents: [id], created: id }
        })
      }
      case 'trash': {
        const root = this.#live(operation.id)
        const ids = [operation.id, ...this.#descendants(operation.id)]
        // A parent folder must be empty of other documents before it moves. Tree moves only change placement.
        const found = ids.map(id => this.#live(id)).sort((a, b) => b.dir.length - a.dir.length)
        const moving = new Set(found.map(item => item.dir))
        return this.#run('trash', [...moving], member, origin, async (journal) => {
          if (index.containsOtherDocuments(moving)) throw new RequestError(409, 'tree.contains-other-documents')
          const deletedAt = new Date().toISOString()
          for (const item of found) {
            const record: TrashRecord = { deletedAt, from: item.dir, parent: item.placement.parent, rank: item.placement.rank, children: item.id === operation.id ? ids.slice(1) : [], ...item.id === operation.id ? {} : { with: operation.id } }
            const target = `${TRASH_DIR}/${item.id}`
            await journal.move(item.dir, target)
            await journal.write(`${target}/${TRASH_RECORD}`, `${JSON.stringify(record, null, 2)}\n`)
          }
          return { summary: `Move document ${root.title} to the trash`, body: ids.length > 1 ? `With: ${found.slice(1).map(item => item.title).join(', ')}` : '', documents: ids }
        })
      }
      case 'restore': {
        const trashed = index.trashed()
        const entry = trashed.get(operation.id)
        if (!entry) throw new RequestError(404, 'tree.trash-not-found', { id: operation.id })
        const ids = [operation.id, ...entry.record.children.filter(id => trashed.get(id)?.record.with === operation.id)]
        return this.#run('restore', [], member, origin, async (journal) => {
          const live = index.scan().documents
          const restored = new Set(ids)
          const folders = new Map<string, string>()
          const toTopLevel: NonNullable<TreeOperationResult['toTopLevel']> = []
          // Restore outer folders first. A collision can give the whole subtree a new base.
          const entries = ids.map(id => trashed.get(id)!).sort((a, b) => a.record.from.length - b.record.from.length)
          for (const item of entries) {
            const { id, record: { from, parent } } = item
            const parts = from.split('/')
            const name = parts.pop()!
            let container = ''
            let original = ''
            for (const part of parts) {
              original = original ? `${original}/${part}` : part
              container = folders.get(original) ?? (container ? `${container}/${part}` : part)
            }
            const target = container ? `${container}/${name}` : name
            const dir = isDocumentDir(this.#options.config, target) && realDirectory(this.#root, container)
              ? this.#unusedDir(target) : this.#freshDir(item.title, parent !== null && live.has(parent) ? parent : null)
            await journal.move(item.dir, dir)
            folders.set(from, dir)
            const record = `${dir}/${TRASH_RECORD}`
            await journal.discard(record)
            if (parent !== null && !live.has(parent) && !restored.has(parent)) {
              const document = this.#read(dir)
              document.placement = { parent: null, rank: this.#rankAfter(null, (index.scan().tree?.children.get(null) ?? []).at(-1)) }
              await this.#write(journal, dir, document)
              toTopLevel.push({ document: id, parent: trashed.has(parent) ? 'trashed' : 'missing' })
            }
          }
          return { summary: `Restore document ${entry.title}`, documents: ids, toTopLevel }
        })
      }
      case 'purge': {
        const trashed = index.trashed()
        const entry = trashed.get(operation.id)
        if (!entry) throw new RequestError(404, 'tree.trash-not-found', { id: operation.id })
        const ids = [operation.id, ...entry.record.children.filter(id => trashed.get(id)?.record.with === operation.id)]
        const purged = new Set(ids)
        const hosts = [...index.scan().documents.values()].filter(host => host.sites.some(site => site.kind === 'embed' && purged.has(site.target.document)))
        return this.#run('purge', hosts.map(host => host.dir), member, origin, async (journal) => {
          const converted: { document: DocumentId, block: BlockId }[] = []
          for (const host of hosts) {
            let document = this.#read(host.dir)
            for (const site of host.sites) {
              if (site.kind !== 'embed' || !purged.has(site.target.document)) continue
              const source = await index.read(site.target.document)
              if (!source) throw new RequestError(409, 'embed.missing')
              document = await this.#copyEmbed(journal, host.dir, document, site.block, source.dir, source.document)
              converted.push({ document: host.id, block: site.block })
            }
            await this.#write(journal, host.dir, document)
          }
          for (const id of ids) await journal.discard(trashed.get(id)!.dir)
          return { summary: `Delete document ${entry.title} for good`, body: converted.length ? `Synced blocks converted to copies in: ${[...new Set(hosts.map(host => host.title))].join(', ')}` : '', documents: [...ids, ...new Set(converted.map(item => item.document))], converted }
        })
      }
      case 'embed-to-copy': {
        const host = this.#live(operation.document)
        const block = this.#read(host.dir).blocks[operation.block]
        if (block?.type !== 'embed') throw new RequestError(404, 'tree.not-found', { block: operation.block })
        const located = await index.read(block.source.document)
        if (!located || !Object.hasOwn(located.document.blocks, block.source.block)) throw new RequestError(409, 'embed.missing')
        return this.#run('embed-to-copy', [host.dir], member, origin, async (journal) => {
          const document = await this.#copyEmbed(journal, host.dir, this.#read(host.dir), operation.block, located.dir, located.document)
          await this.#write(journal, host.dir, document)
          return { summary: `Convert a synced block from ${located.document.metadata.title} to a copy`, documents: [operation.document] }
        })
      }
    }
  }

  /** The host with the synced block replaced by a copy; the files it needs are copied into the host's folder. */
  async #copyEmbed(journal: Journal, hostDir: string, host: PresmiumDocument, block: BlockId, sourceDir: string, source: PresmiumDocument): Promise<PresmiumDocument> {
    const hostRoot = join(this.#root, hostDir), sourceRoot = join(this.#root, sourceDir)
    const located = (location: string): string => {
      if (/^[a-z][a-z0-9+.-]*:/i.test(location) || location.startsWith('/')) return location
      const file = resolve(sourceRoot, location)
      const inside = relative(sourceRoot, file)
      // A file outside the source's folder stays where it is; the copy points at it from the host.
      if (inside.startsWith('..') || inside.startsWith(sep)) return relative(hostRoot, file).split(sep).join('/')
      const plain = inside.split(sep).join('/')
      const same = join(hostRoot, plain)
      if (!existsSync(same) || (existsSync(file) && readFileSync(same).equals(readFileSync(file)))) return plain
      return `synced/${source.id.slice(0, 8)}/${plain}`
    }
    const copied = copyEmbeddedBlock(host, block, source, located)
    for (const file of copied.files) {
      const from = resolve(sourceRoot, file.from), to = resolve(hostRoot, file.to)
      if (from === to || !existsSync(from) || !isWithin(relative(this.#root, to).split(sep).join('/'), hostDir)) continue
      await journal.copyFile(relative(this.#root, from).split(sep).join('/'), relative(this.#root, to).split(sep).join('/'))
    }
    return copied.document
  }

  /**
   * Brings reference fallbacks up to date in the documents that cite a title which changed (and in the documents whose
   * titles changed, for their own new references), one automatic revision per document that needs it; a busy (locked)
   * document is tried again with the next change. Runs once titles have not changed for a moment, so typing a title
   * does not record a revision per keystroke, and reads only those documents.
   */
  async refreshFallbacks(): Promise<void> {
    if (this.#refreshing || this.#options.config.singleDeck || !this.#titled.size) return
    this.#refreshing = true
    const { index } = this.#options
    try {
      await this.#options.baseline
      await index.ready()
      const candidates = index.citing([...this.#titled])
      this.#titled.clear()
      for (const item of candidates) {
        if (this.#options.locks.holder(item.dir) !== undefined) continue
        let current: PresmiumDocument
        try { current = this.#read(item.dir) } catch { continue }
        if (current.id !== item.id || withReferenceFallbacks(current, target => index.titleOf(target)) === current) continue
        try {
          await this.#run('rename', [item.dir], AUTOMATIC_MEMBER, 'editor', async (journal) => {
            const latest = this.#read(item.dir)
            if (!isRecord(latest) || latest.id !== item.id) throw new RequestError(409, 'document-version-changed')
            const document = withReferenceFallbacks(latest, target => index.titleOf(target))
            if (document !== latest) await this.#write(journal, item.dir, document)
            return { summary: (latest.metadata.lang ?? '').startsWith('en') ? 'Update the titles of references' : '更新引用的标题', documents: [item.id] }
          }, true)
        } catch (error) {
          this.#options.warn?.(`the reference titles in ${item.dir} were not updated: ${error instanceof Error ? error.message : String(error)}`)
        }
      }
    } finally { this.#refreshing = false }
  }
}
