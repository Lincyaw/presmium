import { createHash, randomUUID } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { basename, dirname, extname, join, relative, resolve } from 'node:path'
import { MOTION_PACKAGE, PAPER_TEMPLATES, paperDefinition, ANCHOR_LOCK_PATH, AnchorLock, DEFAULT_LANG, IR_VERSION, PROCESS_SANDBOX, createAnchorResolverRegistry, docBlocks, environmentExecutor, errorMessage, failedRun, fnv1a64, isRecord, productionAssetIds, validateDocument } from '@lincyaw/kernel'
import { operatorSpeechSecrets, productionAssetFile } from '@lincyaw/kernel/node'
import type { AnchorResolverRegistry, CanonicalSource, CodeNode, EnvironmentContext, EnvironmentProvider, EnvironmentSpec, ExecuteConfig, Executor, Finding, IRDocument, IRPass, IRSection, NodeServiceContext, PassContext, RunContext, RunRequest, RunResult, ServiceToken, SourceCapabilities, SourceReader, PresmiumDocument, DocumentId } from '@lincyaw/kernel'
import { audienceDocument, emptyReferences, filterForAudience, scanOutputs, withheld } from './audience.ts'
import type { AudienceMark, Withheld } from './audience.ts'
import { runAllChecks } from './compilation-actions.ts'
import { enqueueCompile } from './compile-queue.ts'
import { checkLanguages, checkRuns, checkSecrets, environmentExecutors, environmentProviders, toExecuteConfig } from './environments.ts'
import { executePass, FREEZE_DIR, FreezeCache, runEnvironment } from './execute.ts'
import type { RunEnvironmentOptions, RunStats } from './execute.ts'
import { numberFootnotes } from './footnotes.ts'
import { checkForbidden } from './forbid.ts'
import { CompileInputs } from './inputs.ts'
import type { CommittedFiles, GitRead } from './inputs.ts'
import { checkLinks } from './links.ts'
import { pluginLogger } from './logging.ts'
import { NodeServices } from './node-services.ts'
import { componentTemplate, lowerDocument } from './document-lowering.ts'
import { DECK_ENTRY, resolveEntry } from './paths.ts'
import { bundledDir, currentPluginName, DECK_PLUGIN, directoryComponents, isRetiredPlugin, listedPlugins, loadOperatorPlugins, loadPlugins, pluginId } from './plugins.ts'
import type { LoadedPlugin, PluginProblem, PluginSources } from './plugins.ts'
import { resolveReferences } from './references.ts'
import { applyTranslations, translationFields } from './translations.ts'
import { validateIR } from './validate.ts'
import { configuredRoot, createSourceReader, findWorkspaceRoot } from './workspace.ts'
import { operatorDir, operatorPlugins, WORKSPACE_CONFIG, workspaceSettings } from './workspace-settings.ts'
import { effectiveDocumentIn } from './document-tree.ts'
import { embeddedPlugins, workspaceLinks } from './document-links.ts'
import type { DocumentLinks } from './document-links.ts'
import type { OperatorSettings } from './workspace-settings.ts'

export { DECK_ENTRY, resolveEntry }

const BUILTIN_RENDERERS = ['web', 'slides', 'notebook']


export interface CompilerOptions {
  priority?: 'interactive' | 'background'
  settings?: OperatorSettings
  services?: [ServiceToken<unknown>, unknown][]
  workspaceRoot?: string
  bundled?: string
  operatorDir?: string
  secret?: (name: string) => string | undefined
  execution?: RunEnvironmentOptions
  audience?: string
  headmatter?: Record<string, unknown>
  deckDir?: string
}

export interface AudienceCompilation {
  name: string
  withheld: Withheld[]
  scan(dir: string, paths?: string[], options?: { quote?: boolean }): Promise<Finding[]>
}

export interface DeclaredEnvironment {
  name: string
  spec: EnvironmentSpec
  provider: EnvironmentProvider
  context: EnvironmentContext
}

export interface Compilation {
  doc: IRDocument
  sourceCapabilities?: SourceCapabilities
  options: CompilerOptions
  /** The canonical JSON authoring entry read by this compilation. */
  sourceFiles: string[]
  /** Fingerprints of exact authoring text, including BOM. Keys are absolute source paths. */
  sourceFingerprints?: Record<string, string>
  /** The other files the compilation read, and the files it read at a git ref. */
  /** `documents`: the IDs references and synced blocks named that no workspace document has yet. */
  inputs: { files: string[], gitReads: GitRead[], documents: DocumentId[] }
  runStats: RunStats
  deckDir: string
  entry: string
  /** The entry's headmatter, merged with `CompilerOptions.headmatter`. */
  headmatter: Record<string, unknown>
  workspaceRoot: string
  src: SourceReader
  resolvers: AnchorResolverRegistry
  lock: AnchorLock
  plugins: LoadedPlugin[]
  components: Map<string, string>
  service<T>(token: ServiceToken<T>): T | undefined
  settings: OperatorSettings
  operatorDir?: string
  pluginSources: PluginSources
  execute: ExecuteConfig
  environments: DeclaredEnvironment[]
  executors: Executor[]
  runContext: RunContext
  run(node: CodeNode, signal?: AbortSignal): Promise<RunResult>
  audience?: AudienceCompilation
  /** The document for one audience, with the blocks that leak withheld content removed. */
  audienceDocument(name: string): IRDocument
  audienceCompilation(name: string): AudienceCompilation
  publishChecks(options?: { externalLinks?: boolean }): Promise<Finding[]>
  check(options?: { externalLinks?: boolean }): Promise<Finding[]>
}

export interface CompileOptions {
  pruneCache?: boolean
  signal?: AbortSignal
}

/** Plugin services assembled from the exact authoring source, without running compilation passes. */
export interface DocumentNodeServices {
  source: CanonicalSource
  findings: Finding[]
  service<T>(token: ServiceToken<T>): T | undefined
}

interface Workspace {
  root: string
  src: SourceReader
  settings: OperatorSettings
  problem?: string
  needsMigration: boolean
  sources: PluginSources
  operatorDir?: string
  operatorProblem?: string
}

interface Plugins {
  key: string
  plugins: LoadedPlugin[]
  problems: PluginProblem[]
}

type Report = (finding: Finding) => void

type HeadmatterLine = (needle: string) => { file: string, line: number }

/** What the plugins of one compilation contribute to it. */
interface Contributions {
  resolvers: AnchorResolverRegistry
  executors: Executor[]
  components: Map<string, string>
  environments: Map<string, EnvironmentProvider>
  environmentContext: EnvironmentContext
}

/** The state of one compilation that its steps share. */
interface CompileRun {
  workspace: Workspace
  headmatter: Record<string, unknown>
  lang: string
  plugins: LoadedPlugin[]
  configOf(plugin: LoadedPlugin): Record<string, unknown>
  service<T>(token: ServiceToken<T>): T | undefined
  execute: ExecuteConfig
  inputs: CompileInputs
  findings: Finding[]
  report: Report
  at: HeadmatterLine
  signal?: AbortSignal
  /** The document with its inherited settings; `stored` is it as saved. */
  document: PresmiumDocument
  stored: PresmiumDocument
  rawSource: string
  /** The workspace's other documents, for references and synced blocks; scanned only when one is resolved. */
  links: DocumentLinks
}

interface PassResults {
  lock: AnchorLock
  runStats: RunStats
  runContext: RunContext
  cache: FreezeCache
  filled: WeakSet<object>
  invalid: Finding[]
}

export class Compiler {
  readonly entry: string
  readonly deckDir: string
  readonly options: CompilerOptions
  #workspace?: Workspace
  readonly #committed: CommittedFiles = new Map()
  #plugins?: Plugins
  readonly #environments = new WeakMap<EnvironmentProvider, Map<string, Executor>>()

  constructor(deck: string, options: CompilerOptions = {}) {
    this.entry = resolveEntry(deck)
    this.deckDir = options.deckDir ? resolve(options.deckDir) : dirname(this.entry)
    this.options = options
  }

  compile(options: CompileOptions = {}): Promise<Compilation> {
    return enqueueCompile(() => this.#compile(options), this.options.priority === 'interactive')
  }

  /** Authoring services must also work when a scene or a compilation pass cannot be built. */
  async nodeServices(options: Pick<CompileOptions, 'signal'> = {}): Promise<DocumentNodeServices> {
    const run = await this.#start(options)
    options.signal?.throwIfAborted()
    return {
      source: { documentId: run.document.id, version: createHash('sha256').update(run.rawSource).digest('hex').slice(0, 20), fingerprint: fnv1a64(run.rawSource) },
      findings: [...run.findings],
      service: run.service,
    }
  }

  async #compile(options: CompileOptions): Promise<Compilation> {
    const run = await this.#start(options)
    const { headmatter, execute, findings, report } = run
    const contributions = await this.#collectContributions(run)
    const { sections, marks, sourceFiles, sourceFingerprints } = await this.#compileSections(run, contributions)

    const { title: _title, lang: _lang, plugins: _plugins, presmium, renderers, sectionDepth: _sectionDepth, execute: _execute, translations: _translations, translationOf: _translationOf, ...rest } = headmatter
    const doc: IRDocument = {
      ir: IR_VERSION,
      source: { documentId: run.document.id, version: createHash('sha256').update(run.rawSource).digest('hex').slice(0, 20), fingerprint: fnv1a64(run.rawSource) },
      meta: { ...rest, title: titleOf(headmatter, this.entry), lang: run.lang, entry: this.entry, documentId: run.document.id },
      config: {
        plugins: listedPlugins(stringList(headmatter.plugins)),
        presmium: isRecord(presmium) ? presmium : {},
        renderers: isRecord(renderers) ? recordOfRecords(renderers) : {},
        ...Object.keys(execute).length > 0 ? { execute } : {},
      },
      sections,
      diagnostics: [],
      production: structuredClone(run.document.production),
      productionAssets: Object.fromEntries(productionAssetIds(run.document.production, run.document.sectionOrder.map(id => ({ id, stepIds: run.document.sections[id]!.stepOrder }))).map(id => [id, structuredClone(run.document.assets[id]!)])),
    }
    if (this.options.execution?.env === 'serve' && !this.options.audience) {
      // A first batch can arrive before any paper scene has been saved in this document.
      const builtins = run.plugins.some(plugin => plugin.name === MOTION_PACKAGE)
        ? Object.keys(PAPER_TEMPLATES).map(paperDefinition) : []
      doc.componentTemplates = Object.fromEntries([...builtins, ...Object.values(run.document.definitions)].flatMap(definition => {
        const node = componentTemplate(run.document.id, definition, this.deckDir)
        return node ? [[definition.id, { ...node, blockIds: [] }]] : []
      }))
      for (const block of Object.values(run.document.blocks)) {
        if (block.type === 'component' && Object.hasOwn(doc.componentTemplates, block.definitionId)) {
          doc.componentTemplates[block.definitionId]!.blockIds.push(block.id)
        }
      }
    }
    applyTranslations(doc, translationFields(headmatter), report)
    // The cover names an image asset; its pages and its site's cards show the asset's file.
    if (doc.meta.cover !== undefined) {
      const asset = typeof doc.meta.cover === 'string' ? run.document.assets[doc.meta.cover] : undefined
      if (asset?.kind === 'image') doc.meta.cover = asset.location
      else {
        delete doc.meta.cover
        const english = run.lang.startsWith('en')
        report({ checkId: 'presmium.cover', severity: 'warning', message: english ? 'metadata.cover names no image asset of this document, so it has no cover' : 'metadata.cover 不是本文稿的图片资源，文稿没有封面', source: { file: this.entry, line: 1 } })
      }
    }
    let audience: AudienceCompilation | undefined
    if (this.options.audience) {
      const name = this.options.audience
      const filtered = filterForAudience(doc, name, marks)
      doc.sections = filtered.doc.sections
      doc.meta.audience = name
      doc.production = filtered.doc.production
      doc.productionAssets = filtered.doc.productionAssets
      audience = audienceCompilation(name, withheld(filtered.removed, doc))
      const left = findings.filter(finding => !filtered.keeps(finding))
      findings.splice(0, findings.length, ...findings.filter(filtered.keeps))
      if (left.length > 0) {
        const severity = left.some(f => f.severity === 'error') ? 'error' : left.some(f => f.severity === 'warning') ? 'warning' : 'info'
        report({ checkId: 'presmium.audience', severity, message: `${left.length} finding${left.length === 1 ? ' is' : 's are'} in the content left out for ${name}, not shown here: presmium check without --audience shows ${left.length === 1 ? 'it' : 'them'}`, source: { file: this.entry, line: 1 } })
      }
    }
    checkRuns(doc, execute, report)
    const unsupported = checkLanguages(doc, execute, contributions.executors, report)

    numberFootnotes(doc, sourceFiles)

    const passes = await this.#runPasses(doc, run, contributions, unsupported)
    findings.push(...passes.invalid)
    options.signal?.throwIfAborted()
    doc.diagnostics = sortFindings(findings)
    // Reassert provenance after extension passes; authored metadata cannot replace the source identity.
    doc.source = { documentId: run.document.id, version: createHash('sha256').update(run.rawSource).digest('hex').slice(0, 20), fingerprint: fnv1a64(run.rawSource) }
    if (options.pruneCache && !audience && !findings.some(f => f.severity === 'error')) passes.cache.prune()
    return this.#assemble(doc, run, contributions, { sourceFiles, sourceFingerprints, marks, audience, passes })
  }

  /** Reads the entry's headmatter, loads the plugins with their Node services and reads the execution settings. */
  async #start(options: CompileOptions): Promise<CompileRun> {
    options.signal?.throwIfAborted()
    const workspace = this.#workspace ??= await this.#openWorkspace()
    const { root: workspaceRoot, settings } = workspace
    const findings: Finding[] = []
    const report = (finding: Finding) => findings.push(finding)
    const read = await readFile(this.entry, 'utf8').catch(() => undefined)
    if (read === undefined) throw new Error(`${this.entry} not found`)
    const text = read.replace(/^\uFEFF/, '')
    if (workspace.problem) report({ checkId: 'presmium.workspace', severity: 'error', message: workspace.problem, source: { file: this.entry, line: 1 } })
    if (workspace.operatorProblem) report({ checkId: 'presmium.workspace', severity: 'error', message: workspace.operatorProblem, source: { file: this.entry, line: 1 } })
    let parsed: unknown
    try { parsed = JSON.parse(text) } catch (error) { throw new Error(`Invalid ${DECK_ENTRY}: ${errorMessage(error)}`) }
    const validated = validateDocument(parsed)
    if (!validated.document) throw new Error(validated.issues.map(issue => `${issue.path || '/'}: ${issue.message}`).join('\n'))
    if (workspace.needsMigration) report({ checkId: 'presmium.workspace', severity: 'error', message: `${WORKSPACE_CONFIG} still lists documents:, which documents no longer use; run presmium migrate to place them in the document tree`, source: { file: join(workspaceRoot, WORKSPACE_CONFIG), line: 1 } })
    // Settings the document leaves out come from its ancestors and the workspace defaults.
    const stored = validated.document
    // Studio can open a folder without a config. Only an inferred Git root may be unrelated to the document tree.
    const treeRoot = this.options.workspaceRoot || existsSync(join(workspaceRoot, WORKSPACE_CONFIG)) ? workspaceRoot : this.deckDir
    const document = effectiveDocumentIn(treeRoot, this.entry, stored)
    const headmatter = withHeadmatter({ ...document.metadata }, this.options.headmatter)
    const defaultVoice = document.production.defaults.voiceSource
    const declared = isRecord((headmatter.renderers as Record<string, unknown> | undefined)?.lecture)
    const lecture = declared ? (headmatter.renderers as Record<string, Record<string, unknown>>).lecture : {}
    if (lecture && Object.hasOwn(lecture, 'script')) throw new Error('/metadata/renderers/lecture/script: External lecture scripts are not supported. Author narration in the document narrations and bind it through each step narrationIds.')
    // The production defaults configure the lecture form where the document builds it; they never add the form.
    if (declared && (defaultVoice?.type === 'tts' || document.production.defaults.trailingPauseMs !== undefined || Object.keys(lecture ?? {}).length)) headmatter.renderers = { ...(isRecord(headmatter.renderers) ? headmatter.renderers : {}), lecture: { ...lecture, ...defaultVoice?.type === 'tts' ? { voice: defaultVoice.voice } : {}, ...document.production.defaults.trailingPauseMs !== undefined ? { gap: document.production.defaults.trailingPauseMs } : {} } }
    const lang = typeof headmatter.lang === 'string' && headmatter.lang.trim() ? headmatter.lang.trim() : DEFAULT_LANG
    const inputs = new CompileInputs(workspaceRoot, this.#committed)
    const presmium = isRecord(headmatter.presmium) ? headmatter.presmium : {}
    const configOf = (plugin: LoadedPlugin) => {
      const config = presmium[pluginId(plugin)]
      return isRecord(config) ? config : {}
    }

    const listed = stringList(headmatter.plugins)
    // Use only the installation's bundled plugin for an undeclared preview capability.
    if (this.options.execution?.env === 'serve' && !this.options.audience
      && !listedPlugins(listed).includes(MOTION_PACKAGE) && bundledDir(MOTION_PACKAGE, workspace.sources)) {
      headmatter.plugins = [...listed, MOTION_PACKAGE]
    }
    // Synced blocks can show components whose plugins only their source documents name: those plugins are loaded for
    // this compile too (and listed in the snapshot's plugins), never written into the document.
    const links = workspaceLinks(treeRoot)
    const needs = embeddedPlugins(document, links)
    const own = listedPlugins(stringList(headmatter.plugins))
    const borrowed = new Set(listedPlugins(needs.packages).filter(name => !own.includes(name)))
    const loaded = await this.#loadPlugins([...own, ...borrowed], workspace)
    const plugins = loaded.plugins.filter(plugin => !borrowed.has(plugin.name) || needs.ids.has(pluginId(plugin)))
    const kept = [...borrowed].filter(name => plugins.some(plugin => plugin.name === name))
    if (kept.length) headmatter.plugins = [...stringList(headmatter.plugins), ...kept]
    const problems = loaded.problems.filter(problem => !borrowed.has(problem.name))
    const unprovided = [...needs.ids].filter(id => id !== DECK_PLUGIN && !plugins.some(plugin => pluginId(plugin) === id))
    if (unprovided.length) {
      const why = loaded.problems.filter(problem => borrowed.has(problem.name)).map(problem => problem.message)
      report({ checkId: 'embed.plugin-missing', severity: 'error', message: `synced blocks show components of ${unprovided.join(', ')}, which no plugin of this document or of the source documents (${needs.packages.join(', ') || 'none'}) provides${why.length ? `: ${why.join('; ')}` : ''}`, source: { file: this.entry, line: 1 } })
    }
    const services = new NodeServices(this.options.services)
    for (const plugin of plugins) addServices(services, plugin, {
      deckDir: this.deckDir,
      workspaceRoot,
      config: configOf(plugin),
      settings: settings[pluginId(plugin)] ?? {},
      lang,
      secret: this.options.secret ?? operatorSpeechSecrets(workspace.operatorDir, name => process.env[name]),
      ...workspace.operatorDir ? { operatorDir: workspace.operatorDir } : {},
      log: pluginLogger(pluginId(plugin)),
      service: token => services.tryGet(token),
    }, problems)
    const service = <T>(token: ServiceToken<T>) => services.tryGet(token)
    const at = (_name: string) => ({ file: this.entry, line: 1, format: 'json' as const, pointer: '/metadata' })
    for (const p of problems) report({ checkId: 'presmium.plugins', severity: p.severity, message: p.message, source: at(p.name) })
    for (const name of listed) {
      if (isRetiredPlugin(name)) report({ checkId: 'presmium.plugins', severity: 'info', message: `plugin "${name}" is no longer needed: the viewer shows the slides itself; remove it from plugins`, source: at(name) })
      else if (currentPluginName(name) !== name) report({ checkId: 'presmium.plugins', severity: 'info', message: `plugin "${name}" is now named "${currentPluginName(name)}"; the old name still works`, source: at(name) })
    }
    const execute = toExecuteConfig(headmatter.execute, report, at)
    checkSecrets(headmatter, report, at)
    return { workspace, headmatter, lang, plugins, configOf, service, execute, inputs, findings, report, at, signal: options.signal, document, stored, rawSource: read, links }
  }

  /** Collects the plugins' anchor resolvers, executors, environment providers and components. */
  async #collectContributions(run: CompileRun): Promise<Contributions> {
    const { plugins, configOf, execute, report, at } = run
    const resolvers = createAnchorResolverRegistry()
    const executors: Executor[] = []
    const providers = new Map<string, EnvironmentProvider>()
    const components = new Map<string, string>()
    for (const loaded of plugins) {
      for (const name of await directoryComponents(loaded.dir)) {
        const owner = components.get(name)
        if (owner === undefined) components.set(name, pluginId(loaded))
        else report({ checkId: 'presmium.plugins', severity: 'warning', message: `plugin ${pluginId(loaded)}: component ${name} is already registered by ${owner}; its component is ignored`, source: at(loaded.name) })
      }
      const { plugin } = loaded
      if (!plugin) continue
      try {
        for (const resolver of plugin.resolvers ?? []) resolvers.register(resolver)
      } catch (error) {
        report({ checkId: 'presmium.plugins', severity: 'error', message: `plugin ${plugin.id}: ${errorMessage(error)}`, source: at(loaded.name) })
      }
      executors.push(...plugin.executors ?? [])
      for (const [kind, provider] of Object.entries(plugin.environments ?? {})) if (!providers.has(kind)) providers.set(kind, provider)
    }
    for (const name of await directoryComponents(this.deckDir)) components.set(name, DECK_PLUGIN)
    const secret = this.options.secret ?? (name => process.env[name])
    const environmentContext: EnvironmentContext = { deckDir: this.deckDir, workspaceRoot: run.workspace.root, secret, log: pluginLogger('presmium.execute') }
    const environments = environmentProviders(execute, providers, report, at)
    executors.push(...await environmentExecutors(execute, environments, environmentContext, this.#environments, report, at))
    return { resolvers, executors, components, environments, environmentContext }
  }

  /** Validated JSON is the sole runtime source; compiler output remains a derived snapshot. */
  async #compileSections(run: CompileRun, _contributions: Contributions): Promise<{ sections: IRSection[], marks: AudienceMark[], sourceFiles: string[], sourceFingerprints: Record<string, string> }> {
    const sections = lowerDocument(run.document, this.entry, this.deckDir, run.report, (...files) => run.inputs.watch(...files), run.stored, run.links)
    for (const id of productionAssetIds(run.document.production, run.document.sectionOrder.map(id => ({ id, stepIds: run.document.sections[id]!.stepOrder })))) {
      const asset = run.document.assets[id], file = asset && productionAssetFile(this.deckDir, asset.location)
      if (file) run.inputs.watch(file)
    }
    run.inputs.watch(this.entry)
    return { sections, marks: [], sourceFiles: [this.entry], sourceFingerprints: { [this.entry]: fnv1a64(run.rawSource) } }
  }

  /** Runs the plugins' passes, resolves references and runs the code at compile time, validating the IR in between. */
  async #runPasses(doc: IRDocument, run: CompileRun, contributions: Contributions, unsupported: ReadonlySet<CodeNode>): Promise<PassResults> {
    const { plugins, configOf, workspace, inputs, report, at, signal } = run
    const { executors, resolvers } = contributions
    const lockFile = join(this.deckDir, ANCHOR_LOCK_PATH)
    let lock = AnchorLock.empty()
    try {
      lock = AnchorLock.parse(await readFile(lockFile, 'utf8').catch(() => undefined))
    } catch (error) {
      report({ checkId: 'presmium.lock', severity: 'error', message: errorMessage(error), source: { file: lockFile, line: 1 } })
    }
    const cache = new FreezeCache(join(this.deckDir, FREEZE_DIR), relative(this.deckDir, this.entry))
    const runContext = this.#runContext(workspace.root, workspace.settings, run.service, run.lang)
    const passes = plugins.flatMap(loaded => (loaded.plugin?.passes ?? []).map(pass => ({ pass, loaded })))
      .sort((a, b) => (a.pass.order ?? 0) - (b.pass.order ?? 0))
    const runPass = async ({ pass, loaded }: { pass: IRPass, loaded: LoadedPlugin }) => {
      signal?.throwIfAborted()
      const config = configOf(loaded)
      const passContext: PassContext = {
        deckDir: this.deckDir,
        workspaceRoot: workspace.root,
        lang: run.lang,
        src: inputs.reader(workspace.src),
        resolvers: inputs.resolvers(resolvers),
        lock: lock.toJSON(),
        executors,
        cache,
        config,
        configFor: section => ({ ...config, ...section.config?.[pluginId(loaded)] }),
        report: finding => report({ ...finding, source: finding.source ?? at(loaded.name) }),
        watch: (...files) => inputs.watch(...files),
        service: run.service,
      }
      try {
        await pass.run(doc, passContext)
      } catch (error) {
        report({ checkId: 'presmium.plugins', severity: 'error', message: `pass ${pass.name} of plugin ${pluginId(loaded)} failed: ${errorMessage(error)}`, source: at(loaded.name) })
      }
      signal?.throwIfAborted()
    }
    const blame = (findings: Finding[], culprit: string): Finding[] => findings.map(finding => ({ ...finding, hint: culprit }))
    let invalid = blame(validateIR(doc, this.entry), 'the IR is invalid before the plugin passes: a directive wrote it')
    for (const step of invalid.length > 0 ? [] : passes.filter(({ pass }) => pass.after !== 'execute')) {
      await runPass(step)
      invalid = validateIR(doc, this.entry)
      if (invalid.length > 0) {
        invalid = blame(invalid, `the IR is invalid after pass ${step.pass.name} of plugin ${pluginId(step.loaded)}`)
        break
      }
    }

    let runStats: RunStats = { executed: 0, cached: 0 }
    let filled = new WeakSet<object>()
    if (invalid.length === 0) {
      filled = emptyReferences(doc)
      resolveReferences(doc, report)
      runStats = await executePass(doc, executors, cache, report, { ...this.options.execution, signal, rerun: run.execute.rerun === 'environment', context: runContext, unsupported })
      for (const step of passes.filter(({ pass }) => pass.after === 'execute')) await runPass(step)
      invalid = validateIR(doc, this.entry)
    }
    return { lock, runStats, runContext, cache, filled, invalid }
  }

  #assemble(doc: IRDocument, run: CompileRun, contributions: Contributions, results: { sourceFiles: string[], sourceFingerprints: Record<string, string>, marks: AudienceMark[], audience?: AudienceCompilation, passes: PassResults }): Compilation {
    const { workspace, headmatter, plugins, execute, inputs } = run
    const { executors } = contributions
    const { marks, audience, passes } = results
    const { runContext } = passes
    const publish = { doc, entry: this.entry, deckDir: this.deckDir, workspaceRoot: workspace.root, renderers: Object.keys(run.document.metadata.renderers ?? {}).length ? Object.keys(run.document.metadata.renderers!) : [...new Set([...BUILTIN_RENDERERS, ...plugins.flatMap(loaded => loaded.plugin?.renderer ? [loaded.plugin.renderer.id] : [])])] }
    const compilation: Compilation = {
      doc,
      sourceCapabilities: {},
      options: this.options,
      sourceFiles: results.sourceFiles,
      sourceFingerprints: results.sourceFingerprints,
      inputs: { files: inputs.files, gitReads: inputs.gitReads, documents: [...run.links.missing] },
      runStats: passes.runStats,
      deckDir: this.deckDir,
      entry: this.entry,
      headmatter,
      workspaceRoot: workspace.root,
      src: workspace.src,
      resolvers: contributions.resolvers,
      lock: passes.lock,
      plugins,
      components: contributions.components,
      service: run.service,
      settings: workspace.settings,
      operatorDir: workspace.operatorDir,
      pluginSources: workspace.sources,
      execute,
      environments: [...contributions.environments].map(([name, provider]) => ({ name, spec: execute.environments![name]!, provider, context: contributions.environmentContext })),
      executors,
      runContext,
      run: (node, signal) => this.#run(doc, node, executors, runContext, signal),
      ...audience ? { audience } : {},
      audienceDocument: name => audienceDocument(doc, name, passes.filled, marks),
      audienceCompilation: (name) => {
        const filtered = filterForAudience(doc, name, marks)
        return audienceCompilation(name, withheld(filtered.removed, filtered.doc))
      },
      publishChecks: async (checks = {}) => [...await checkLinks(publish, checks), ...checkForbidden(publish, headmatter)],
      check: checks => runAllChecks(compilation, checks),
    }
    return compilation
  }

  #runContext(workspaceRoot: string, settings: OperatorSettings, service: <T>(token: ServiceToken<T>) => T | undefined, lang: string): RunContext {
    const passEnv = stringList(settings['presmium.exec']?.passEnv)
    const sandbox = service(PROCESS_SANDBOX)
    return {
      env: runEnvironment(this.options.execution?.env ?? 'local', passEnv, workspaceRoot),
      ...sandbox ? { sandbox } : {},
      lang,
    }
  }

  async #run(doc: IRDocument, node: CodeNode, executors: Executor[], context: RunContext, signal?: AbortSignal): Promise<RunResult> {
    const run = node.run ?? { lang: node.lang, when: 'live' as const }
    const executor = run.executor
      ? executors.find(e => e.id === run.executor && e.supports(run.lang))
      : executors.find(e => !e.id.startsWith(environmentExecutor('')) && e.supports(run.lang))
    if (!executor) return failedRun(run.executor ?? '', `no executor for ${run.executor ?? run.lang}`)
    const request = (code: CodeNode): RunRequest => {
      const spec = code.run ?? run
      return { lang: spec.lang, code: code.value, ...spec.args ? { args: spec.args } : {}, ...spec.stdin !== undefined ? { stdin: spec.stdin } : {}, ...spec.timeoutMs !== undefined ? { timeoutMs: spec.timeoutMs } : {} }
    }
    let nodes = [node]
    if (run.session) {
      const before: CodeNode[] = []
      for (const { block } of docBlocks(doc)) {
        if (block.node === node) break
        if (block.node.type === 'code' && block.node.run?.session === run.session && block.node.run.when !== 'live') before.push(block.node)
      }
      nodes = [...before, node]
    }
    const runSession = run.session ? `run:${randomUUID()}` : undefined
    const requests = nodes.map(code => ({ ...request(code), ...runSession ? { session: runSession } : {} }))
    const results = await Promise.all(requests.map(r => executor.run(r, signal, context)))
    if (runSession) await executor.endSession?.(runSession)
    return results.at(-1)!
  }

  async #openWorkspace(): Promise<Workspace> {
    const root = this.options.workspaceRoot ? resolve(this.options.workspaceRoot) : await findWorkspaceRoot(this.deckDir)
    const read = workspaceSettings(root)
    const settings = this.options.settings ?? read.settings
    const sources: PluginSources = { workspaceRoot: root, listed: operatorPlugins(settings), bundled: this.options.bundled }
    const sourceRoot = this.options.workspaceRoot ? configuredRoot(this.deckDir, root) ?? root : root
    const workspace: Workspace = { root, src: createSourceReader(sourceRoot), settings, problem: this.options.settings ? undefined : read.problem, needsMigration: Boolean(read.needsMigration), sources }
    try {
      workspace.operatorDir = operatorDir(root, this.options.operatorDir ?? process.env.PRESMIUM_OPERATOR_DIR)
    } catch (error) {
      workspace.operatorProblem = errorMessage(error)
    }
    return workspace
  }

  async #loadPlugins(names: string[], workspace: Workspace): Promise<Plugins> {
    const key = JSON.stringify(names)
    if (this.#plugins?.key === key) return this.#plugins
    const operators = await loadOperatorPlugins(workspace.sources)
    const deck = await loadPlugins(this.deckDir, names, workspace.sources)
    const dirs = new Set(operators.plugins.map(loaded => loaded.dir))
    const plugins = [...operators.plugins, ...deck.plugins.filter(loaded => !dirs.has(loaded.dir))]
    const problems = [...operators.problems, ...deck.problems]
    const loaded = { key, plugins, problems }
    // Failed discovery must be retried after a package is installed or repaired.
    this.#plugins = problems.length === 0 ? loaded : undefined
    return loaded
  }

}

function addServices(services: NodeServices, loaded: LoadedPlugin, context: NodeServiceContext, problems: PluginProblem[]): void {
  const contribute = loaded.plugin?.services
  if (!contribute) return
  try {
    for (const message of services.add(pluginId(loaded), contribute.call(loaded.plugin, context))) problems.push({ name: loaded.name, severity: 'warning', message })
  } catch (error) {
    problems.push({ name: loaded.name, severity: 'error', message: `plugin ${pluginId(loaded)}: services() failed: ${errorMessage(error)}` })
  }
}

export async function workspacePlugins(root: string, options: CompilerOptions = {}): Promise<{ plugins: LoadedPlugin[], problems: PluginProblem[], service<T>(token: ServiceToken<T>): T | undefined }> {
  const settings = options.settings ?? workspaceSettings(root).settings
  const { plugins, problems } = await loadOperatorPlugins({ workspaceRoot: root, listed: operatorPlugins(settings), bundled: options.bundled })
  let operator: string | undefined
  try {
    operator = operatorDir(root, options.operatorDir ?? process.env.PRESMIUM_OPERATOR_DIR)
  } catch {
  }
  const services = new NodeServices(options.services)
  for (const loaded of plugins) {
    addServices(services, loaded, {
      deckDir: root,
      workspaceRoot: root,
      config: {},
      settings: settings[pluginId(loaded)] ?? {},
      lang: DEFAULT_LANG,
      secret: options.secret ?? operatorSpeechSecrets(operator, name => process.env[name]),
      ...operator ? { operatorDir: operator } : {},
      service: token => services.tryGet(token),
      log: pluginLogger(pluginId(loaded)),
    }, problems)
  }
  return { plugins, problems, service: token => services.tryGet(token) }
}

export function audienceCompilation(name: string, left: Withheld[]): AudienceCompilation {
  return { name, withheld: left, scan: (dir, paths, options = {}) => scanOutputs(left, paths ?? [dir], name, dir, options.quote) }
}

function withHeadmatter(own: Record<string, unknown>, replaced?: Record<string, unknown>): Record<string, unknown> {
  if (!replaced) return own
  const merged = { ...own, ...replaced }
  for (const [key, value] of Object.entries(replaced)) if (value === undefined) delete merged[key]
  return merged
}

function titleOf(headmatter: Record<string, unknown>, entry: string): string {
  return typeof headmatter.title === 'string' ? headmatter.title : basename(entry, extname(entry))
}

export function sortFindings(findings: Finding[]): Finding[] {
  const file = (f: Finding) => f.source?.file ?? ''
  const line = (f: Finding) => f.source?.line ?? 0
  return findings.toSorted((a, b) => file(a) < file(b) ? -1 : file(a) > file(b) ? 1 : line(a) - line(b))
}

function publishedRenderers(doc: IRDocument, plugins: LoadedPlugin[]): string[] {
  const configured = Object.keys(doc.config.renderers)
  if (configured.length > 0) return configured
  return [...new Set([...BUILTIN_RENDERERS, ...plugins.flatMap(loaded => (loaded.plugin?.renderer ? [loaded.plugin.renderer.id] : []))])]
}

function stringList(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
}

function recordOfRecords(value: Record<string, unknown>): Record<string, Record<string, unknown>> {
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, isRecord(v) ? v : {}]))
}
