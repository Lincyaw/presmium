import { createMediaUploads } from './media-uploads.ts'
import { randomBytes } from 'node:crypto'
import { createProjectAuthoring } from './projects.ts'
import { createDocumentHistory } from './document-history.ts'
import { createAuthoringClients } from './authoring-clients.ts'
import { createAuthoringWindows } from './authoring-windows.ts'
import { createAgentActivity } from './agent-activity.ts'
import { readAuthoringDocument } from './document-editor.ts'
import { createDocumentCapture } from './capture.ts'
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { stripVTControlCharacters } from 'node:util'
import { tmpdir } from 'node:os'
import { join, relative, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { Compiler, operatorDir as resolveOperatorDir, pluginLogger, runBlock, workspacePlugins } from '@lincyaw/compiler'
import type { Compilation, CompilerOptions } from '@lincyaw/compiler'
import { CHANGE_REVIEW, DOCUMENT_FILES, DOCUMENT_LOCKS, DOCUMENT_VOICE_TASKS, errorMessage, PreviewPreparing, PRODUCTION_AUDIO_AUTHORING, REVISIONS, SPEECH, VOICEOVER, VOICEOVER_EXECUTION } from '@lincyaw/kernel'
import { compareServiceVersion, irRevision, OperatorSpeechSettings, readServiceState, removeServiceState, serveStateDir, SERVICE_VERSION, tryAcquireServiceHostLease, upgradeWorkspaceService } from '@lincyaw/kernel/node'
import type { ServiceHostLease } from '@lincyaw/kernel/node'
import { createMcpSettings } from './mcp-settings.ts'
import { speechSettingsRoute } from './speech-settings.ts'
import type { ApprovalKind, CanonicalSource, DocumentTreeService, ChangeReviewService, Finding, IRDocument, Logger, ProductionAudioAuthoring, ServiceToken, SiteSpec, SpeechService } from '@lincyaw/kernel'
import { serverConfigKey, servedDocument, startServer } from '@lincyaw/server'
import type { DiagnosticStore, PresmiumServer, ServedDocument, ServedPlugin, ServerHost } from '@lincyaw/server'
import { CompileSession } from './compile-session.ts'
import { documentSummaries, listDocuments, readWorkspaceConfig } from './config.ts'
import { DocumentOperations, documentsDiff } from './document-operations.ts'
import type { DocumentsChange } from './document-operations.ts'
import { RequestError } from './errors.ts'
import { excludeDeltaboxState, Git } from './git.ts'
import { captureLocalBaseline, startLocalHistory } from './local-history.ts'
import { createJobs, OUTPUTS_PATH } from './jobs.ts'
import { DocumentLocks } from './locks.ts'
import { AgentSessionReviews } from './review/agent-session-reviews.ts'
import { createWorkspaceReview } from './review/workspace-review.ts'
import { createWorkspaceSource } from './workspace-source.ts'
import { createWorkspaceChanges } from './workspace-changes.ts'
import { createTaskReviewService } from './review/task-reviews.ts'
import { Revisions } from './revisions.ts'
import { WORKSPACE_ID, authorizeWorkspaceRoutes, workspaceRoutes, workspaceRoutesPlugin } from './routes.ts'
import { refreshDocumentVitePlugins, siteContext, siteDocument, siteDocumentIR, siteSpec, untranslatedFindings, webRenderer } from './site.ts'
import { SourceEditor, versionOf } from './source-editor.ts'
import { createDocumentEditor } from './document-editor.ts'
import type { DocumentEditor } from './document-editor.ts'
import { createDocumentTranscriptions } from './document-transcription.ts'
import { createTranscriptionAdoption } from './document-transcription-adoption.ts'
import { createDocumentAudioAuthoring } from './document-audio.ts'
import { createDocumentImageAuthoring } from './document-images.ts'
import { createDocumentVoiceAuthoring } from './document-voice.ts'
import type { DocumentVoiceServices } from './document-voice.ts'
import { createWorkbenchBackend } from './workbench-api.ts'
import type { WorkbenchBackend } from './workbench-api.ts'
import { localWriter } from './writer.ts'
import { DocumentIndex } from './document-index.ts'
import { TreeOperations } from './tree-operations.ts'
import { documentImportRoute } from './document-import.ts'
import { documentMaterialsRoute } from './document-materials.ts'
import { workspaceMigrateRoute } from './workspace-migrate.ts'
import { hostUpgradeRoute } from './host-upgrade.ts'
import { createHostActivity } from './host-activity.ts'

export interface ServeOptions {
  dir: string
  listenAddress?: string
  port?: number
  operatorDir?: string
  bundled?: string
  check?(compilation: Compilation): Promise<Finding[]>
  previewOrigins?: string[]
  /** The address browsers use when a reverse proxy fronts the service (see `ServerOptions.publicUrl`). */
  publicUrl?: string
  env?: NodeJS.ProcessEnv
  /** Approvals given without asking, over the workspace's `approvals` (`presmium serve --allow`). */
  allow?: ApprovalKind[]
  approvalTimeoutMs?: number
  log?: Logger
  /** A launcher may reserve the shared workspace host before starting it. Released after close. */
  hostLease?: ServiceHostLease
  /** Studio waits for a previous editor to drain, and observes startup history failures via history/readiness. */
  waitForLease?: boolean
  /** A desktop editor can keep a failed service open for export and an explicit retry. */
  desktopHistoryRecovery?: boolean
  signal?: AbortSignal
  /** A CLI host ends its process after a graceful upgrade; stdio relays remain separate. */
  onUpgrade?(version: string): void
  idle?: { ms: number, stop(): void }
}

export interface WorkspaceServer {
  url: string
  root: string
  mcp: { url: string, stateFile: string }
  close(): Promise<void>
}

/** Local editing history and the separate project version-control boundary. */
interface WorkspaceHistory {
  git: Git
  revisions: Revisions
  projectRevisions?: Revisions
  operations: DocumentOperations
  agentSessionReviews: AgentSessionReviews
  taskReviews: ChangeReviewService
}

interface AuthoringServices extends DocumentVoiceServices { audio?: ProductionAudioAuthoring }
interface NodeServiceLoad { key: string, promise: Promise<AuthoringServices>, controller: AbortController }

const DISK_LOOK_MS = 1000

function makeStateDir(root: string, env: NodeJS.ProcessEnv): string {
  const dir = serveStateDir(root, env)
  mkdirSync(dir, { recursive: true })
  return dir
}

async function acquireHost(root: string, env: NodeJS.ProcessEnv, options: ServeOptions): Promise<ServiceHostLease> {
  const file = join(serveStateDir(root, env), 'server.json')
  let advertised = readServiceState(file)
  if (advertised && compareServiceVersion(advertised, SERVICE_VERSION) < 0) {
    await upgradeWorkspaceService(root, advertised, SERVICE_VERSION, env, options.signal)
    advertised = readServiceState(file)
  }
  if (advertised) throw Object.assign(new Error('workspace-service-already-running'), { code: 'workspace-service-already-running', url: advertised.url })
  const deadline = Date.now() + (options.waitForLease ? 12_000 : 0)
  for (;;) {
    const lease = options.hostLease ?? await tryAcquireServiceHostLease(root, env)
    if (lease && lease.root !== root) throw new Error('workspace-service-lease-scope')
    const state = readServiceState(file)
    if (lease && !state) return lease
    await lease?.release()
    if (state || Date.now() >= deadline) {
      throw Object.assign(new Error('workspace-service-already-running'), { code: 'workspace-service-already-running', ...state ? { url: state.url } : {} })
    }
    // Never break a lock: the lease implementation decides when a crashed owner is stale.
    await delay(50, undefined, { signal: options.signal })
  }
}

export async function serveWorkspace(options: ServeOptions): Promise<WorkspaceServer> {
  const root = realpathSync(resolve(options.dir)), env = options.env ?? process.env
  const lease = await acquireHost(root, env, options)
  let running: WorkspaceServer | undefined, closing: Promise<void> | undefined
  const close = () => closing ??= Promise.resolve().then(async () => {
    try { await running?.close() }
    finally { await lease.release() }
  })
  const compromised = () => {
    const log = options.log ?? pluginLogger('presmium serve')
    // The lease is renewed on a timer: a lost lease is most often the event loop held longer than the lease's stale time.
    log.error(`the workspace service stops: it lost the workspace's host lease (${errorMessage(lease.signal.reason ?? 'unknown reason')}); another process may host the workspace now, or the service was blocked too long`)
    void close().catch(error => log.error(errorMessage(error)))
  }
  try {
    lease.signal.throwIfAborted()
    options.signal?.throwIfAborted()
    running = await startWorkspace({ ...options, onUpgrade: version => {
      options.onUpgrade?.(version)
      void close().catch(error => (options.log ?? pluginLogger('presmium serve')).error(errorMessage(error)))
    } })
    lease.signal.throwIfAborted()
    options.signal?.throwIfAborted()
    lease.signal.addEventListener('abort', compromised, { once: true })
    return { ...running, async close() {
      lease.signal.removeEventListener('abort', compromised)
      await close()
    } }
  } catch (error) {
    await close()
    throw error
  }
}

async function startWorkspace(options: ServeOptions): Promise<WorkspaceServer> {
  const env = options.env ?? process.env
  const log = options.log ?? pluginLogger('presmium serve')
  const config = readWorkspaceConfig(options.dir)
  if (env.PRESMIUM_AGENT_CANDIDATE === '1') config.settings['presmium.assistant'] = { ...config.settings['presmium.assistant'], review: 'auto' }
  const { root } = config
  const excluded = await excludeDeltaboxState(root).catch((error: unknown) => { log.warn(`could not leave DeltaBox's state directories out of the project: ${errorMessage(error)}`); return [] })
  if (excluded.length) log.warn(`left ${excluded.join(', ')} out of the project in its git info/exclude: DeltaBox state an earlier service put in the workspace`)
  const stateDir = makeStateDir(root, env)
  const documentIndex = new DocumentIndex(config, stateDir)
  let failure: Error | undefined
  const { git, ready: baseline } = startLocalHistory(root, env, true, {
    removedLock: () => log.warn('removed the local history\'s index lock that an earlier service, ended in the middle of a git command, left behind'),
    failed(error) {
      failure = new Error(`could not prepare local editing history: ${errorMessage(error)}`, { cause: error })
      log.error(failure.message)
      return new RequestError(503, 'history-unavailable')
    },
  })
  // Observe immediately. Only cleanup uses the settled promise; every writer retains the rejecting gate.
  const settled = baseline.catch(() => {})
  const unhandled = (reason: unknown) => log.error(`an operation failed unexpectedly: ${errorMessage(reason)}`)
  process.on('unhandledRejection', unhandled)
  let stop: (() => Promise<void>) | undefined
  const close = async () => {
    try { await stop?.() }
    finally {
      // The host lease must outlive both the history index lock and any outstanding cache write.
      await Promise.allSettled([settled, documentIndex.close()])
      process.off('unhandledRejection', unhandled)
    }
  }
  try {
    await documentIndex.start()
    options.signal?.throwIfAborted()
    if (failure && !options.desktopHistoryRecovery) throw failure
    const running = await startHost(options, { config, log, stateDir, documentIndex, historyGit: git, baseline, onClose: cleanup => { stop = cleanup } })
    if (failure && !options.desktopHistoryRecovery) throw failure
    return { ...running, close }
  } catch (error) {
    await close()
    throw error
  }
}

async function startHost(options: ServeOptions, context: {
  config: ReturnType<typeof readWorkspaceConfig>, log: Logger, stateDir: string, documentIndex: DocumentIndex,
  historyGit: Git, baseline: Promise<void>, onClose(cleanup: () => Promise<void>): void
}): Promise<WorkspaceServer> {
  const { config, log, stateDir, documentIndex, historyGit, baseline } = context
  const { root } = config
  const env = options.env ?? process.env
  const operatorDirectory = resolveOperatorDir(root, options.operatorDir ?? env.PRESMIUM_OPERATOR_DIR)
  const speechSettings = new OperatorSpeechSettings(operatorDirectory, name => env[name])
  const docs = () => listDocuments(config)
  const compileSessions = new Map<string, CompileSession>()
  const agentToolListeners = new Set<(document: string) => void>()
  const locks = new DocumentLocks()
  const activity = createHostActivity()
  const writer = localWriter(config, baseline)
  const editor = new SourceEditor({ config, writer, locks, beforeWrite: (paths, historyLocked) => historyLocked ? captureLocalBaseline(historyGit, paths) : historyGit.exclusive(() => captureLocalBaseline(historyGit, paths)) })
  const check = options.check ?? (compilation => compilation.check())
  const launcherToken = env.PRESMIUM_SERVICE_TOKEN || randomBytes(32).toString('hex')
  const preview = { origins: options.previewOrigins ?? [] }
  // Behind a proxy that forwards a path (`--public-url https://host/user/a/preview/`), the site, the jobs' files and the
  // previews' links are all below that path; the server finds its own routes below it too.
  const basePath = options.publicUrl ? `${new URL(options.publicUrl).pathname.replace(/\/+$/, '')}/` : '/'
  const outputsPath = `${basePath}${OUTPUTS_PATH.slice(1)}`
  const publicOrigin = () => options.publicUrl ? new URL(options.publicUrl).origin : server?.url ?? ''

  let serverServices: [ServiceToken<unknown>, unknown][] = []
  let workspaceServices: [ServiceToken<unknown>, unknown][] = []
  let site: WorkspaceSite | undefined
  let server: PresmiumServer | undefined
  let workbench: WorkbenchBackend | undefined
  let history: WorkspaceHistory | undefined
  let documentEditor: DocumentEditor | undefined
  let documentHistory: ReturnType<typeof createDocumentHistory> | undefined
  let workspaceReview: ReturnType<typeof createWorkspaceReview> | undefined
  let workspaceSource: ReturnType<typeof createWorkspaceSource> | undefined
  let workspaceChanges: ReturnType<typeof createWorkspaceChanges> | undefined
  let projectAuthoring: ReturnType<typeof createProjectAuthoring> | undefined
  let authoringClients: ReturnType<typeof createAuthoringClients> | undefined
  let authoringWindows: ReturnType<typeof createAuthoringWindows> | undefined
  const agentActivity = createAgentActivity()
  let transcriptions: ReturnType<typeof createDocumentTranscriptions> | undefined
  let transcriptionAdoption: ReturnType<typeof createTranscriptionAdoption> | undefined
  let mediaUploads: ReturnType<typeof createMediaUploads> | undefined
  let audioAuthoring: ReturnType<typeof createDocumentAudioAuthoring> | undefined
  let imageAuthoring: ReturnType<typeof createDocumentImageAuthoring> | undefined
  let capture: ReturnType<typeof createDocumentCapture> | undefined
  let voiceAuthoring: ReturnType<typeof createDocumentVoiceAuthoring> | undefined
  let workspaceRoutesOwner: ReturnType<typeof workspaceRoutes> | undefined
  let routesPlugin: ServedPlugin | undefined
  let treeService: DocumentTreeService | undefined
  // The builds and exports, as jobs the workbench and the AI start and follow.
  const jobs = createJobs({
    stateDir,
    url: publicOrigin,
    outputsPath,
    compilation: (dir, fresh) => fresh ? compileSessionOf(dir).recompile() : compileSessionOf(dir).ready(),
    revision: compilation => irRevision(compilation.doc),
    origins: preview.origins,
    log,
  })

  const compileSessionOf = (dir: string): CompileSession => {
    const known = compileSessions.get(dir)
    if (known) return known
    const document = docs().find(doc => doc.dir === dir)
    if (!document) throw new RequestError(404, `no document ${JSON.stringify(dir)}`)
    const session = new CompileSession(dir, new Compiler(join(root, document.entry), { ...compilerOptions(), priority: 'interactive', execution: { env: 'serve' } }), log)
    let configKey: string | undefined
    session.onCompile(async (compilation) => {
      const next = serverConfigKey(compilation)
      if (configKey !== undefined && configKey !== next) void server?.unmount(dir, { preserveFocus: true }).catch((error: unknown) => {
        log.error(`the previous server contributions of ${dir || '.'} did not close: ${errorMessage(error)}`)
      })
      configKey = next
      for (const finding of untranslatedFindings(compilation, root)) {
        if (!compilation.doc.diagnostics.some(f => f.message === finding.message)) compilation.doc.diagnostics.push(finding)
      }
    })
    session.onCompile((compilation, changed) => {
      server?.diagnostics.compiled(dir, compilation.doc, root, irRevision(compilation.doc))
      workbench?.compiled(dir, compilation, changed)
      for (const listener of agentToolListeners) listener(dir)
      void site?.update(dir, compilation).catch((error: unknown) => log.warn(`the site did not take ${dir}: ${errorMessage(error)}`))
    })
    session.onFailure(error => server?.diagnostics.failed(dir, errorMessage(error), { file: relative(root, session.compiler.entry).replace(/\\/g, '/') }))
    compileSessions.set(dir, session)
    return session
  }
  documentIndex.subscribe(() => { for (const session of compileSessions.values()) session.documentsChanged() })

  const compilerOptions = (): CompilerOptions => ({
    workspaceRoot: root,
    settings: config.settings,
    services: [...serverServices, ...workspaceServices],
    bundled: options.bundled,
    operatorDir: operatorDirectory,
    secret: speechSettings.secret,
  })

  // Coalesce only in-flight discovery. A later read reassembles actual services and problems;
  // source edits or a repaired plugin cannot be hidden behind a retained capability cache.
  const nodeServiceLoads = new Map<string, NodeServiceLoad>()
  const nodeServicePending = new Set<NodeServiceLoad>()
  let authoringServicesClosed = false
  const authoringServices = (document: string, source: CanonicalSource): Promise<AuthoringServices> => {
    if (authoringServicesClosed) throw new RequestError(503, 'document-services-unavailable')
    const key = JSON.stringify(source), known = nodeServiceLoads.get(document)
    if (known?.key === key) return known.promise
    const selected = docs().find(doc => doc.dir === document)
    if (!selected) throw new RequestError(404, 'authoring-document-missing')
    const controller = new AbortController()
    const promise: Promise<AuthoringServices> = new Compiler(join(root, selected.entry), compilerOptions()).nodeServices({ signal: controller.signal }).then(loaded => {
      if (loaded.source.documentId !== source.documentId || loaded.source.version !== source.version || loaded.source.fingerprint !== source.fingerprint) throw new RequestError(409, 'document-version-changed')
      return { audio: loaded.service(PRODUCTION_AUDIO_AUTHORING), speech: loaded.service(SPEECH), voiceover: loaded.service(VOICEOVER), voiceoverExecution: loaded.service(VOICEOVER_EXECUTION), findings: loaded.findings }
    }).finally(() => { if (nodeServiceLoads.get(document) === load) nodeServiceLoads.delete(document); nodeServicePending.delete(load) })
    const load: NodeServiceLoad = { key, promise, controller }
    nodeServiceLoads.set(document, load)
    nodeServicePending.add(load)
    return promise
  }
  const closeAuthoring = async () => {
    authoringServicesClosed = true
    transcriptionAdoption?.close()
    for (const load of nodeServicePending) load.controller.abort()
    const results = await Promise.allSettled([agentActivity.close(), mediaUploads?.close(), projectAuthoring?.close(), transcriptions?.close(), audioAuthoring?.close(), voiceAuthoring?.close(), documentHistory?.close(), authoringClients?.close(), authoringWindows?.close(), workspaceRoutesOwner?.close?.()])
    await Promise.allSettled([...nodeServicePending].map(load => load.promise))
    nodeServiceLoads.clear()
    const failure = results.find(result => result.status === 'rejected')
    if (failure?.status === 'rejected') throw failure.reason
  }

  const spec: SiteSpec = siteSpec(config, docs().map(doc => siteDocument(doc)))
  const refreshSpec = (): DocumentsChange => {
    const retained = new Map(spec.documents.map(doc => [doc.dir, doc]))
    const before = [...retained.keys()]
    const now = docs()
    const listed = now.map(doc => {
      const summary = siteDocument(doc)
      const known = retained.get(doc.dir)
      if (!known) return summary
      // Undoing prose also refreshes the list: retain compiled document modules and translations.
      delete known.lang
      delete known.tags
      delete known.parent
      return Object.assign(known, summary)
    })
    spec.documents.splice(0, spec.documents.length, ...listed)
    return documentsDiff(before, now.map(doc => doc.dir))
  }

  const documentsChanged = async (change: DocumentsChange, structure = false): Promise<void> => {
    // Folder events reach the index only for folders it watches; a document written into a new nested folder (an
    // import) would wait for the occasional walk, and the list and the tree would miss it until then.
    await documentIndex.changed([...change.added, ...change.removed], structure)
    for (const dir of change.removed) {
      server?.diagnostics.forget(dir)
      compileSessions.get(dir)?.close()
      compileSessions.delete(dir)
      for (const listener of agentToolListeners) listener(dir)
    }
    const listed = refreshSpec()
    const removed = [...new Set([...change.removed, ...listed.removed])]
    for (const dir of new Set([...removed, ...change.added, ...listed.added])) await server?.unmount(dir)
    await workbench?.documentsRemoved(removed)
  }

  let lookedAt = 0
  const lookAtDisk = (): void => {
    if (Date.now() - lookedAt < DISK_LOOK_MS) return
    lookedAt = Date.now()
    const change = documentsDiff(spec.documents.map(doc => doc.dir), docs().map(doc => doc.dir))
    if (change.removed.length || change.added.length) void documentsChanged(change).catch((error: unknown) => log.warn(`the documents on disk changed, but the site did not follow: ${errorMessage(error)}`))
  }

  const openHistory = (): WorkspaceHistory | undefined => {
    const git = historyGit
    const revisions = new Revisions(git, { config, writer })
    return {
      revisions,
      ...Git.isRepository(root) ? { projectRevisions: new Revisions(new Git(root, undefined, baseline), { config, writer }) } : {},
      operations: new DocumentOperations({ config, git, revisions, writer, changed: documentsChanged, locks }),
      git,
      agentSessionReviews: new AgentSessionReviews({ config, revisions, locks, files: writer, baseline, log, flush: (documents, member) => authoringClients?.flush(documents, member) ?? Promise.resolve() }),
      taskReviews: createTaskReviewService({ config, locks, files: writer, baseline, log }),
    }
  }

  let started!: () => void
  const ready = new Promise<void>(resolve => started = resolve)

  const serverHost: ServerHost = {
    beginOperation: route => route?.plugin === WORKSPACE_ID && (route.path === 'host-upgrade' || route.path === 'candidate-idle') ? () => {} : activity.begin(),
    agentActivity: agentActivity.service,
    workspaceRoot: root,
    get authoring() { return documentEditor },
    get documentHistory() { return documentHistory?.service },
    get projectAuthoring() { return projectAuthoring?.service },
    get documentTree() { return treeService },
    get authoringClients() { return authoringClients?.service },
    get authoringWindows() { return authoringWindows?.service },
    get mediaUploads() { return mediaUploads },
    get audioAuthoring() { return audioAuthoring?.service },
    get imageAuthoring() { return imageAuthoring?.service },
    get voiceAuthoring() { return voiceAuthoring?.service },
    speechSettings,
    get workspaceReview() { return workspaceReview },
    get workspaceSource() { return workspaceSource },
    get workspaceChanges() { return workspaceChanges?.service },
    get transcriptions() { return transcriptions },
    get transcriptionAdoption() { return transcriptionAdoption?.service },
    get capture() { return capture?.service },
    get routes() { return workspaceRoutesOwner?.routes ? { [WORKSPACE_ID]: workspaceRoutesOwner.routes, ...voiceAuthoring ? { 'presmium.lecture': authorizeWorkspaceRoutes(voiceAuthoring.routes, launcherToken) } : {} } : undefined },
    agentTools(document) {
      const compiled = (document === undefined ? [...compileSessions.values()] : [compileSessions.get(document)]).flatMap(session => session?.latest ? [session.latest] : [])
      const tools = new Map(compiled.flatMap(compilation => compilation.plugins.flatMap(loaded => loaded.plugin?.tools ?? [])).map(tool => [tool.name, tool]))
      return { tools: [...tools.values()], service: <T>(token: ServiceToken<T>) => compiled[0]?.service(token) }
    },
    watchAgentTools(listener) { agentToolListeners.add(listener); return () => { agentToolListeners.delete(listener) } },
    async readSource(path, member) {
      await ready
      return editor.read(editor.scope(''), path, member)
    },
    async documents() {
      return documentSummaries(config)
    },
    async compile(document) {
      await ready
      const { doc } = await compileSessionOf(document).ready()
      return { doc, diagnostics: doc.diagnostics }
    },
    async check(document) {
      await ready
      const session = compileSessionOf(document)
      const compilation = await session.ready()
      const findings = await check(compilation)
      if (session.latest === compilation) server?.diagnostics.replace({ document, origin: 'check' }, findings, { root, irRevision: irRevision(compilation.doc) })
      return [...compilation.doc.diagnostics, ...findings]
    },
    async build(document, buildOptions = {}) {
      await ready
      // As jobs, which the workbench shows: one a renderer, waited for.
      const targets = buildOptions.to ?? (await jobs.targets(document)).filter(target => target.kind === 'render').map(target => target.id)
      const ended = await Promise.all((await Promise.all(targets.map(target => jobs.start(document, target)))).map(job => jobs.wait(job.id)))
      const outputs = ended.filter(job => job.state === 'done').map(job => ({ renderer: job.target, outDir: jobs.directory(job) }))
      const findings: Finding[] = ended.flatMap(job => [
        ...job.state === 'failed' ? [{ checkId: 'presmium.render', severity: 'error' as const, message: `${job.target}: ${job.error ?? job.state}` }] : [],
        ...job.warnings.map(message => ({ checkId: 'presmium.render', severity: 'warning' as const, message })),
      ])
      return { outputs, findings }
    },
    jobs,
    async run(document, target, signal) {
      await ready
      return runBlock(await compileSessionOf(document).ready(), target, signal)
    },
  }

  let operators: ReturnType<typeof workspacePlugins> | undefined
  let home: string | undefined
  const loadOperatorPlugins = async () => {
    await ready
    home ??= mkdtempSync(join(tmpdir(), 'presmium-home-'))
    return operators ??= workspacePlugins(root, compilerOptions())
  }
  const homeDocument = async (): Promise<ServedDocument> => {
    const loaded = await loadOperatorPlugins()
    for (const problem of loaded.problems) log.warn(`the home page: ${problem.message}`)
    const own = (token: ServiceToken<unknown>) => [...serverServices, ...workspaceServices].find(([known]) => known.id === token.id)?.[1]
    return {
      deckDir: home!,
      workspaceRoot: home!,
      plugins: [routesPlugin!, ...loaded.plugins.flatMap(({ plugin: node }) => (node ? [{ id: node.id, plugin: node, config: {} }] : []))],
      service: <T>(token: ServiceToken<T>) => (own(token) ?? loaded.service(token)) as T | undefined,
      settings: config.settings,
      operatorDir: operatorDirectory,
      home: true,
    }
  }

  const stateFile = join(stateDir, 'server.json')
  const busy = () => locks.holder('') !== undefined || jobs.list().some(job => job.state === 'running' || job.state === 'queued')
    || transcriptions?.busy() || voiceAuthoring?.busy() || audioAuthoring?.busy() || imageAuthoring?.busy()
  const idle = options.idle
  let treeOperations: TreeOperations | undefined
  const closeHost = async () => {
    // Stop advertising before releasing any authoring resource; contenders keep waiting for the lease.
    removeServiceState(stateFile)
    treeOperations?.close()
    const results = await Promise.allSettled([
      async () => server?.close(),
      async () => history?.agentSessionReviews.close(),
      closeAuthoring,
      async () => { for (const session of compileSessions.values()) session.close() },
      () => jobs.close(),
      async () => capture?.close(),
      async () => workbench?.close(),
      async () => site?.close(),
    ].map(async cleanup => cleanup()))
    removeServiceState(stateFile)
    if (home) rmSync(home, { recursive: true, force: true })
    const failure = results.find(result => result.status === 'rejected')
    if (failure?.status === 'rejected') throw failure.reason
  }
  context.onClose(closeHost)
  server = await startServer({
    ...idle ? { idle: { ms: idle.ms, stop() {
      if (!site || busy() || !activity.quiesce()) return false
      removeServiceState(stateFile)
      idle.stop()
      return true
    } } } : {},
    mode: 'serve',
    listenAddress: options.listenAddress,
    port: options.port,
    ...options.publicUrl ? { publicUrl: options.publicUrl } : {},
    forward: async (path) => {
      lookAtDisk()
      if (path.startsWith(outputsPath)) return await jobs.origin()
      if (!site) return undefined
      // Straight to the dev server of the path's document, not through the site's router: one hop less per module.
      try {
        return await site.target(path)
      } catch {
        return site.forward()
      }
    },
    settings: config.settings,
    approvals: { ...config.approvals, ...Object.fromEntries((options.allow ?? []).map(kind => [kind, 'allow' as const])) },
    operatorDir: operatorDirectory,
    serverHost,
    env: { ...env, PRESMIUM_SERVICE_TOKEN: launcherToken },
    ...options.approvalTimeoutMs ? { approvalTimeoutMs: options.approvalTimeoutMs } : {},
    log,
    async document(dir) {
      await ready
      if (dir === '' && !config.singleDeck) return await homeDocument()
      if (!docs().some(doc => doc.dir === dir)) return undefined
      const compilation = await compileSessionOf(dir).ready()
      const served = servedDocument(compilation)
      const taskReviews = history?.taskReviews
      const service = <T>(token: ServiceToken<T>) => served.service(token) ?? (taskReviews && token.id === CHANGE_REVIEW.id ? taskReviews as T : undefined)
      return { ...served, service, plugins: [routesPlugin!, ...served.plugins] }
    },
  })
  const running = server
  serverServices = running.services
  mediaUploads = createMediaUploads({ editor, url: () => `${publicOrigin()}${basePath.replace(/\/$/, '')}` })
  voiceAuthoring = createDocumentVoiceAuthoring({
    editor, baseline, uploads: mediaUploads, services: authoringServices,
    async prepareExecution(document, source, signal) {
      signal.throwIfAborted()
      const session = compileSessionOf(document)
      const matches = (compilation: Compilation) => compilation.doc.source?.documentId === source.documentId && compilation.doc.source.version === source.version && compilation.doc.source.fingerprint === source.fingerprint
      let compilation = await session.ready()
      signal.throwIfAborted()
      if (!matches(compilation)) compilation = await session.recompile()
      signal.throwIfAborted()
      if (!matches(compilation)) throw new RequestError(409, 'document-version-changed')
    },
    revision: document => { const latest = compileSessions.get(document)?.latest; return latest ? irRevision(latest.doc) : undefined },
  })
  workbench = createWorkbenchBackend({ root, compileSessionOf, serverHost, voices: voiceAuthoring.service, diagnostics: running.diagnostics, url: () => options.publicUrl ? new URL(options.publicUrl).origin : running.url, basePath, preview, log, warmSite: dir => site?.warm(dir) ?? Promise.resolve(), viewerPage: (dir, wait) => site?.app(dir, wait) ?? Promise.resolve(undefined) })
  history = openHistory()
  workspaceChanges = createWorkspaceChanges({ config, editor, locks, revisions: history?.projectRevisions, changed: documentsChanged })
  workspaceSource = createWorkspaceSource({ config, editor, revisions: history?.revisions })
  workspaceReview = history && createWorkspaceReview(history.agentSessionReviews)
  documentEditor = createDocumentEditor({ productionPlan: async (document, source) => { const audio = (await authoringServices(document, source)).audio; if (!audio) throw new RequestError(503, 'caption-production-unavailable'); return audio.readPlan({ source }) }, editor, revisions: history?.revisions, reviewRequired: config.settings['presmium.assistant']?.review === 'required' })
  projectAuthoring = createProjectAuthoring({ config, documentEditor, operations: history?.operations, revisions: history?.revisions, git: history?.git })
  authoringClients = createAuthoringClients(editor, { reviewRequired: config.settings['presmium.assistant']?.review === 'required' })
  authoringWindows = createAuthoringWindows((document, member) => {
    if (!docs().some(value => value.dir === document)) throw new RequestError(404, 'window-target-unavailable')
    return readAuthoringDocument(editor, { document, member }).content.id
  })
  documentHistory = createDocumentHistory({ config, editor, locks, revisions: history?.revisions, reviewRequired: config.settings['presmium.assistant']?.review === 'required', changed: (before, after) => documentsChanged(documentsDiff(before, after)), reverted: (target, revision) => history?.agentSessionReviews.reverted(target, revision) })
  transcriptions = createDocumentTranscriptions({ root, editor, baseline, services: authoringServices })
  transcriptionAdoption = createTranscriptionAdoption({ documentEditor, transcriptions })
  audioAuthoring = createDocumentAudioAuthoring({ root, editor, uploads: mediaUploads, revisions: history?.revisions, services: authoringServices, reviewRequired: config.settings['presmium.assistant']?.review === 'required' })
  imageAuthoring = createDocumentImageAuthoring({ root, editor, uploads: mediaUploads, revisions: history?.revisions, reviewRequired: config.settings['presmium.assistant']?.review === 'required' })
  const mcpSettings = await createMcpSettings({ root, stateFile, server: running, command: env.PRESMIUM_COMMAND })
  const routeOptions = {
      baseline,
      mcpSettings: mcpSettings.route,
      speechSettings: speechSettingsRoute(speechSettings),
      changesRoutes: workspaceChanges.routes,
      projectRevisions: history?.projectRevisions,
      config,
      editor,
      documentEditor,
      transcriptions,
      transcriptionAdoptionRoutes: transcriptionAdoption.routes,
      audioAuthoringRoutes: audioAuthoring.routes,
      imageAuthoringRoutes: imageAuthoring.routes,
      historyRoutes: documentHistory.routes,
      authoringClientRoutes: { ...authoringClients.routes, ...authoringWindows.routes, ...agentActivity.routes },
      projectRoutes: projectAuthoring.routes,
      documentImport: documentImportRoute({ config, writer, locks, revisions: history?.revisions, changed: documentsChanged }),
      documentMaterials: documentMaterialsRoute({ config, writer, locks, revisions: history?.revisions }),
      workspaceMigrate: workspaceMigrateRoute({ config, locks, revisions: history?.revisions, changed: change => documentsChanged(change, true) }),
      locks,
      ...history ? { revisions: history.revisions, operations: history.operations, reviews: history.agentSessionReviews } : {},
      documentsChanged,
      workbench,
      jobs,
      previewOrigins: preview.origins,
      ...env.PRESMIUM_AGENT_CANDIDATE === '1' ? { candidateIdle: () => !busy() && !activity.busy() } : {},
      hostUpgrade: hostUpgradeRoute(locks, jobs, () => !transcriptions?.busy() && !voiceAuthoring?.busy() && !audioAuthoring?.busy() && !imageAuthoring?.busy() && activity.quiesce(), version => options.onUpgrade?.(version)),
      ...launcherToken ? { launcherToken } : {},
  }
  // A move or rename changes titles and places in the site's list without adding or removing a document.
  const placed = (dirs: string[]) => {
    const { documents } = documentIndex.scan()
    const byDir = new Map([...documents.values()].map(entry => [entry.dir, entry]))
    for (const dir of dirs) {
      const known = spec.documents.find(document => document.dir === dir), entry = byDir.get(dir)
      if (!known || !entry) continue
      known.title = entry.title
      const parent = entry.placement.parent === null ? undefined : documents.get(entry.placement.parent)?.dir
      if (parent === undefined) delete known.parent
      else known.parent = parent
    }
  }
  const operations = treeOperations = new TreeOperations({ config, index: documentIndex, writer, locks, baseline, revisions: history?.revisions, changed: documentsChanged, placed, warn: message => log.warn(message) })
  const read = async <T>(answer: () => T) => { await documentIndex.ready(); return answer() }
  treeService = {
    candidate: env.PRESMIUM_AGENT_CANDIDATE === '1',
    ...config.singleDeck ? {} : { split: (dir, request, member, preview) => operations.split(dir, request, member, preview) },
    tree: () => read(() => documentIndex.tree()),
    apply: (operation, member, origin) => operations.apply(operation, member, origin),
    links: id => read(() => documentIndex.links(id)),
    search: (query, limit) => read(() => documentIndex.search(query, limit)),
    preview: (id, target) => read(() => documentIndex.preview(id, target)),
    embedSource: async (document, block) => { await documentIndex.ready(); return documentIndex.embedSource(document, block) },
  }
  const routeOptionsWithTree = { ...routeOptions, index: documentIndex, treeOperations }
  workspaceRoutesOwner = workspaceRoutes(routeOptionsWithTree)
  routesPlugin = { id: WORKSPACE_ID, plugin: workspaceRoutesPlugin(routeOptionsWithTree, workspaceRoutesOwner.routes), config: {} }
  workspaceServices = [
    ...history ? [[REVISIONS, history.revisions] as [ServiceToken<unknown>, unknown]] : [],
    [DOCUMENT_FILES, writer],
    [DOCUMENT_LOCKS, locks],
    [DOCUMENT_VOICE_TASKS, voiceAuthoring.service],
  ]
  await history?.agentSessionReviews.recover(docs().map(doc => doc.dir), options.waitForLease)
  options.signal?.throwIfAborted()

  // A picture right after a save shows what was saved: the document is compiled first when its file is newer.
  const savedCompilation = async (dir: string): Promise<Compilation> => {
    const session = compileSessionOf(dir)
    const compilation = await session.ready()
    const entry = docs().find(doc => doc.dir === dir)?.entry
    const saved = entry ? versionOf(readFileSync(join(root, entry))) : undefined
    return saved && compilation.doc.source?.version !== saved ? await session.recompile() : compilation
  }
  capture = createDocumentCapture({ root, url: () => running.url, viewerPage: dir => site?.app(dir, true) ?? Promise.resolve(undefined), compiled: async dir => (await savedCompilation(dir)).doc, dir: join(stateDir, 'captures') })
  started()

  const compileForSite = async (dir: string): Promise<IRDocument> => {
    const compilation = await compileSessionOf(dir).ready()
    refreshDocumentVitePlugins(spec, dir, compilation)
    return workbench!.stampPreviewRevision(compilation, siteDocumentIR(compilation))
  }
  site = await startWorkspaceSite({ root, spec, basePath, bundled: options.bundled, stateDir, compile: compileForSite, stampPreviewRevision: (compilation, doc) => workbench!.stampPreviewRevision(compilation, doc), diagnostics: running.diagnostics, preview, log })
  options.signal?.throwIfAborted()
  // Publish only the fully assembled authoring host. Another MCP client may discover it immediately.
  writeFileSync(stateFile, `${JSON.stringify({ url: running.url, mcp: `${running.url}/mcp`, token: running.mcpToken, pid: process.pid, launcherToken, version: SERVICE_VERSION }, null, 2)}\n`, { mode: 0o600 })
  chmodSync(stateFile, 0o600)

  return {
    url: running.url,
    root,
    mcp: { url: `${running.url}/mcp`, stateFile },
    close: closeHost,
  }
}

interface WorkspaceSiteOptions {
  root: string
  basePath: string
  spec: SiteSpec
  bundled?: string
  stateDir: string
  compile(dir: string): Promise<IRDocument>
  stampPreviewRevision(compilation: Compilation, doc: IRDocument): IRDocument
  preview: { origins: string[] }
  log: Logger
  diagnostics: DiagnosticStore
}

type WorkspaceSite = Awaited<ReturnType<typeof startWorkspaceSite>>

/** The bundler's failure as a diagnostic: the file and the module it could not find, when that is the failure. */
function codeFailure(error: unknown): Finding {
  const text = stripVTControlCharacters(errorMessage(error))
  const unresolved = /failed to resolve import "([^"]+)" from "([^"]+)"/.exec(text)
  if (unresolved) {
    return {
      checkId: 'presmium.preview.code',
      severity: 'error',
      message: `the document's code could not be bundled: ${unresolved[1]} cannot be found from this file`,
      hint: 'Name the plugin that provides it in metadata.plugins, or add its package to the project’s dependencies.',
      source: { file: unresolved[2]! },
    }
  }
  const reason = text.split('\n').map(line => line.replace(/^Error:\s*/, '').trim()).find(line => line && !/^Build failed/.test(line)) ?? text
  return { checkId: 'presmium.preview.code', severity: 'error', message: `the document's code could not be bundled: ${reason}` }
}

/** The workspace site's dev router in this process, which serve forwards the site's paths to. */
async function startWorkspaceSite(options: WorkspaceSiteOptions) {
  const { root, spec, log } = options
  const renderer = await webRenderer(root, options.bundled)
  const findings: Finding[] = []
  const work = join(options.stateDir, 'site', 'full')
  const ctx = siteContext({ root, outDir: work, workDir: work, base: options.basePath, findings })
  ctx.preview = options.preview
  const dev = await renderer.devSite!(spec, ctx, options.compile)
  const origin = new URL(dev.url).origin
  log.info(`the workspace site's dev router is at ${origin} (this machine only; pages reach it through serve)`)
  return {
    forward: (): string => origin,
    target: (path: string): Promise<string> => dev.target?.(path) ?? Promise.resolve(origin),
    update: (dir: string, compilation: Compilation): Promise<void> => {
      refreshDocumentVitePlugins(spec, dir, compilation)
      const revision = irRevision(compilation.doc)
      return dev.update(dir, options.stampPreviewRevision(compilation, siteDocumentIR(compilation))).then(() => {
        if (options.diagnostics.irRevision(dir) === revision) options.diagnostics.clear(dir, 'preview', 'web')
      }, (error: unknown) => {
        const message = `the site did not take ${dir}: ${errorMessage(error)}`
        if (options.diagnostics.irRevision(dir) === revision) options.diagnostics.replace({ document: dir, origin: 'preview', renderer: 'web' }, [{ checkId: 'presmium.preview', severity: 'error', message }], { irRevision: revision })
        log.warn(message)
      })
    },
    warm: (dir: string): Promise<void> => dev.warm?.(dir) ?? Promise.resolve(),
    app: async (dir: string, wait: boolean): Promise<string | undefined> => {
      // A file of the document's own code (a scene, a component) that does not bundle fails alone: what imports it
      // shows its failure. Each such file is a diagnostic, where the author, the workbench's AI and MCP clients find
      // it, until a preview bundles it; when none of the code bundles, the preview fails, and the reason is one.
      const source = { document: dir, origin: 'preview', renderer: 'web', instance: 'code' } as const
      try {
        const page = await (dev.app?.(dir, wait) ?? Promise.resolve(undefined))
        if (wait && page) options.diagnostics.replace(source, dev.codeFindings?.(dir) ?? [], { root, irRevision: options.diagnostics.irRevision(dir) })
        return page
      } catch (error) {
        if (wait && !(error instanceof PreviewPreparing)) options.diagnostics.replace(source, [codeFailure(error)], { root, irRevision: options.diagnostics.irRevision(dir) })
        throw error
      }
    },
    close: (): Promise<void> => dev.close(),
  }
}
