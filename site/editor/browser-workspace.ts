import { applyDocumentAuthoringAction, applyDocumentOperations, AUTHORING_API_VERSION, fnv1a64 } from '@lincyaw/kernel'
import type { DocumentAuthoringActionPlan, DocumentChange, DocumentEvent, DocumentHistoryChange, Member, PresmiumDocument } from '@lincyaw/kernel'
import { workspaceClient, Workbench } from '@lincyaw/workbench'
import type { Locale, WorkspaceClient } from '@lincyaw/workbench'
import { persist } from './drafts.ts'
import { media, project } from './project.ts'
import type { Payload } from './project.ts'
import type { Workspace } from './workspace.ts'
import type { Session } from './session.ts'
import { snapshot } from './snapshot.ts'
import { serialize } from './workspace.ts'

const member: Member = { id: 'local', name: 'Presmium', roles: ['owner'] }
const subscribe = () => () => {}
const allocate = () => crypto.randomUUID()
const digest = (doc: PresmiumDocument) => fnv1a64(serialize(doc))

async function measure(file: File, kind: 'image' | 'video') {
  const url = URL.createObjectURL(file)
  try {
    if (kind === 'image') {
      const image = new Image()
      image.src = url
      await image.decode()
      return { width: image.naturalWidth, height: image.naturalHeight }
    }
    const video = document.createElement('video')
    video.preload = 'metadata'
    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve()
      video.onerror = () => reject(Error('asset'))
      video.src = url
    })
    return { width: video.videoWidth, height: video.videoHeight }
  } finally { URL.revokeObjectURL(url) }
}

// No Studio routes, EventSource connections, or credentials on the static host.
function offline(workspace?: Workspace): WorkspaceClient {
  const client = workspaceClient(undefined, undefined, { fetch: async () => { throw Error('offline') } })
  return {
    ...client, capabilities: { production: false, export: false, diagnostics: 'none', narration: true },
    readTree: undefined, operateTree: undefined, readAttention: undefined, subscribeTree: undefined,
    addDocumentMaterials: undefined, readDocumentLinks: undefined, subscribeAgentActivity: undefined,
    readTelemetry: async () => ({ enabled: false }), subscribeReview: subscribe, subscribeDocument: subscribe,
    subscribeIr: subscribe, subscribeDiagnostics: subscribe, subscribeJobs: subscribe, subscribeApprovals: subscribe,
    readDocuments: async () => ({ title: workspace?.name ?? '', templates: [], single: true, git: false,
      documents: (workspace?.paths ?? []).map(path => ({ dir: path, title: path })) }),
    readChanges: async () => ({ files: [] }), readRevisions: async () => ({ revisions: [] }),
    readFocus: async () => ({ focus: null }), writeFocus: async () => ({ focus: null }),
  }
}

export function documentList(workspace: Workspace, locale: Locale, open: (path: string) => Promise<void>) {
  class BrowserList extends Workbench {
    override openDocument(path: string) { return open(path) }
  }
  return new BrowserList({ client: offline(workspace), locale })
}

export function browserWorkspace(session: Session, locale: Locale, changed: () => void) {
  const { draft } = session
  const directory = draft.path.split('/').slice(0, -1).join('/')
  const entry = directory ? directory + '/index.pmd' : 'index.pmd'
  let version = digest(draft.document)
  const source = () => ({ documentId: draft.document.id, version, fingerprint: version })
  const answer = () => ({ document: directory, version, fingerprint: version, content: draft.document, issues: [] })
  const assets = new Map<string, string>()
  let payload: Promise<Payload> | undefined
  let trusted = !!session.workspace?.example
  let notify: ((event: DocumentEvent) => void) | undefined
  const projectChanged = () => notify?.({ document: directory, version, valid: true, issues: [], projectRevision: String(trusted) })
  const trust = () => {
    trusted = true
    payload = undefined
    projectChanged()
  }
  let plan: DocumentAuthoringActionPlan | undefined
  const preview = async () => {
    const url = new URL('./frame.html', location.href)
    url.searchParams.set('revision', version)
    url.searchParams.set('directory', directory)
    return { document: directory, web: url.href, slides: url.href }
  }
  // Native editor undo owns individual keystrokes. Retain a bounded set of
  // acknowledged snapshots for the shared history panel during this session.
  const history: { id: string, date: string, before: PresmiumDocument, after: PresmiumDocument }[] = []
  let cursor = 0
  let generation = allocate()
  const binding = () => ({ source: { version, fingerprint: version }, snapshot: generation })
  let saving = false
  async function change({ id, baseDocumentVersion, replacement, operations, fileChanges }: DocumentChange, restoring = false) {
    if (saving || baseDocumentVersion !== version || fileChanges?.length) throw Error('conflict')
    const content = replacement ?? applyDocumentOperations(draft.document, operations ?? [])
    const next = digest(content)
    const updated = Date.now()
    saving = true
    try {
      const original = draft.original
      await persist(draft.id, { ...draft, document: content, updated })
      // A file write may have completed while IndexedDB was busy, clearing
      // the previous draft. Bind the new input to the saved bytes in that case.
      if (original !== draft.original) await persist(draft.id, { ...draft, document: content, updated })
      if (!restoring && next !== version) {
        history.splice(cursor)
        history.push({ id: allocate(), date: new Date(updated).toISOString(), before: draft.document, after: content })
        if (history.length > 20) history.shift()
        cursor = history.length
      }
      generation = allocate()
      draft.document = content
      draft.updated = updated
      version = next
      payload = undefined
      changed()
      return { ...answer(), changeId: id, files: [{ path: entry, version }] }
    } finally { saving = false }
  }
  async function restore(request: DocumentHistoryChange, redo: boolean) {
    const target = history[redo ? cursor : cursor - 1]
    if (request.snapshot !== generation || !target || target.id !== request.expect) throw Error('conflict')
    await change({ id: request.id, baseDocumentVersion: request.source.version, replacement: redo ? target.after : target.before }, true)
    cursor += redo ? 1 : -1
    return { document: directory, ok: true, ...binding(), revision: { id: generation, origin: { kind: 'editor' } },
      verification: { saved: true, compiled: 'not-requested', runtime: 'not-requested' } } as const
  }

  const client: WorkspaceClient = {
    ...offline(session.workspace),
    subscribeDocument: (_, listener) => {
      notify = listener
      projectChanged()
      return () => { notify = undefined }
    },
    readWorkbenchInfo: async () => ({ root: 'pages:' + (draft.source || draft.id), mcp: '', member }),
    readDocument: async () => {
      await Promise.all(Object.values(draft.document.assets).filter(a => a.kind !== 'file').map(async a => assets.set(a.id, await session.resolve(a.location))))
      return answer()
    },
    readRevisions: async () => ({
      historyBinding: binding(), undo: history[cursor - 1]?.id, redo: history[cursor]?.id,
      revisions: history.map(({ id, date, after }, index) => ({ id, date, message: after.metadata.title, author: 'Presmium',
        origin: { kind: 'editor' as const }, files: [entry], undone: index >= cursor,
        revertible: index === cursor - 1 || index === cursor ? undefined : false as const })).reverse(),
    }),
    undo: (_, request) => restore(request, false),
    redo: (_, request) => restore(request, true),
    revertRevision: (_, request) => restore(request, history[cursor]?.id === request.expect),
    changeDocument: (_, request) => change(request),
    documentAssetURL: (_, id) => assets.get(id) ?? '',
    async importDocumentImage(_, file, request, signal, kind = 'image') {
      const dimensions = await measure(file, kind)
      const location = await session.upload(file, signal ?? new AbortController().signal)
      const assetId = allocate()
      const replacement = structuredClone(draft.document)
      replacement.assets[assetId] = { id: assetId, kind, location }
      assets.set(assetId, await session.resolve(location))
      return { ...await change({ ...request, replacement }), dimensions, assetId }
    },
    async planDocumentAction(_, request) {
      if (request.source.version !== version || !request.action.type.startsWith('component.')) throw Error('conflict')
      const { content, effect } = applyDocumentAuthoringAction(draft.document, request.action, { member, allocate, now: new Date().toISOString() })
      const next = digest(content)
      const keys = (key: 'sections' | 'steps' | 'blocks' | 'definitions') => Object.keys(content[key]).filter(id =>
        JSON.stringify(content[key][id]) !== JSON.stringify(draft.document[key][id]))
      plan = { apiVersion: AUTHORING_API_VERSION, planId: allocate(), changeId: request.id, document: directory, source: source(),
        digest: next, expiresAt: new Date(Date.now() + 300000).toISOString(), content, effect, action: request.action, issues: [],
        files: [{ path: entry, base: version, version: next }], change: { id: request.id, baseDocumentVersion: version, replacement: content },
        impact: { sections: keys('sections'), blocks: keys('blocks'), steps: keys('steps'), definitions: keys('definitions'),
          narrations: [], assets: [], sectionOrder: false, production: false, comments: false, metadata: false } }
      return plan
    },
    async applyDocumentAction(_, reference) {
      const current = plan
      if (!current || reference.planId !== current.planId || reference.digest !== current.digest || Date.parse(current.expiresAt) < Date.now()) throw Error('conflict')
      const result = await change(current.change)
      return { ...result, planId: current.planId, digest: current.digest, effect: current.effect, action: current.action.type,
        verification: { saved: true, source: source(), plannedVersion: current.digest, actionStateVerified: true, compiled: 'not-requested', runtime: 'not-requested' } }
    },
    readIr: async () => ({ document: directory, revision: version, doc: { ...snapshot(draft.document, version), source: source() },
      diagnostics: [], sourceFingerprints: { [entry]: version }, authoring: { deletePage: true } }),
    readPreview: preview, prefetchPreview: preview,
  }
  const workbench = new Workbench({ client, locale })
  const provide = async (revision: string) => {
    if (version !== revision || session.closed) throw Error('conflict')
    const doc = draft.document
    return payload ??= Promise.all([project(session, doc, trusted), media(session, doc)]).then(([modules, assets]) =>
      ({ doc, directory, revision, modules, assets }))
  }
  return { workbench, directory, provide, trust }
}
