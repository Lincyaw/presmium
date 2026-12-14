import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { brandMarkup } from '@lincyaw/design'
import type { PresmiumDocument } from '@lincyaw/kernel'
import { documentBlockSection, localeOf } from '@lincyaw/kernel'
import { PmButton, PmIconButton, PmInput, PmNotice, PmSegmented } from '@lincyaw/workbench/components'
import { workspaceClient } from '../../packages/workbench/src/workspace-client.ts'
import { WorkbenchProvider } from '../../packages/workbench/src/context.tsx'
import { Workbench } from '../../packages/workbench/src/workbench.ts'
import { DocumentEditor } from '../../packages/workbench/src/document-editor/DocumentEditor.tsx'
import type { DocumentEditorCommands } from '../../packages/workbench/src/document-editor/DocumentEditor.tsx'
import { DocumentBlockFallback } from '../../packages/workbench/src/document-editor/DocumentBlockFallback.tsx'
import { archive, blank, folder, localFile, picker, serialize } from './workspace.ts'
import type { Workspace } from './workspace.ts'
import { Properties } from './Properties.tsx'
import { Preview } from './Preview.tsx'
import type { Place } from './Preview.tsx'
import { project, media } from './project.ts'
import { github } from './github.ts'
import { openDocument, Session } from './session.ts'
import { list, persist } from './drafts.ts'
import type { Draft } from './drafts.ts'
import { messages } from './messages.ts'
import '@lincyaw/design/design.css'
import '@lincyaw/workbench/styles.css'
import './style.css'

if (!isSecureContext && location.protocol === 'http:') location.replace('https:' + location.href.slice(5))

const language = localeOf(new URLSearchParams(location.search).get('lang')) ?? localeOf(navigator.language) ?? 'zh-CN'
// The shared editor uses Workbench context for comments. This host has no Studio routes.
const client = workspaceClient(undefined, undefined, { fetch: async () => { throw Error('offline') } })
client.readTelemetry = async () => ({ enabled: false })
const workbench = new Workbench({ locale: language, client })

function App() {
  const [dark, setDark] = useState(matchMedia('(prefers-color-scheme: dark)').matches)
  const [workspace, setWorkspace] = useState<Workspace>()
  const [session, setSession] = useState<Session>()
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [remote, setRemote] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const locale = localeOf(session?.draft.document.metadata.lang) ?? language
  const t = messages[locale]
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])
  useEffect(() => { document.documentElement.lang = locale }, [locale])
  const refresh = () => list().then(setDrafts).catch(() => setError(t.errors.draft))
  useEffect(() => { void refresh() }, [session])

  async function run(action: () => Promise<void>) {
    if (busy) return
    setBusy(true)
    setError('')
    try { await action() }
    catch (reason) {
      if (!(reason instanceof DOMException && reason.name === 'AbortError')) {
        const key = reason instanceof Error ? reason.message : ''
        setError(Object.hasOwn(t.errors, key) ? t.errors[key as keyof typeof t.errors] : t.errors.failed)
      }
    } finally { setBusy(false) }
  }

  async function open(promise: Promise<Workspace>) {
    const source = await promise
    if (!source.paths.length) throw Error('empty')
    if (source.paths.length === 1) setSession(await openDocument(source, source.paths[0]!, drafts, t.restore))
    setQuery('')
    setWorkspace(source)
    setRemote(false)
  }

  function leave(home: boolean) {
    session?.close()
    setSession(undefined)
    if (home) setWorkspace(undefined)
    setRemote(false)
    setError('')
  }

  return <div className="shell pm-ui">
    <header className="row mast">
      <strong><span dangerouslySetInnerHTML={{ __html: brandMarkup() }} /> Presmium</strong>
      <span className="grow">{session?.draft.document.metadata.title ?? workspace?.name}{workspace?.branch && ' · ' + workspace.branch}</span>
      <PmIconButton icon={dark ? 'sun' : 'moon'} label={dark ? t.light : t.dark} onClick={() => setDark(!dark)} />
    </header>
    {error && <PmNotice tone="danger" action={<PmIconButton icon="close" label={t.close} onClick={() => setError('')} />}>{error}</PmNotice>}
    {session ? <Editor dark={dark} key={session.draft.id} session={session} busy={busy} run={run} leave={leave} fail={setError} /> :
      <main className="start">
        <h1>{workspace ? t.choose : remote ? t.github : t.title}</h1>
        {busy && <span role="status">{t.loading}</span>}
        <fieldset disabled={busy} className="stack">
          {workspace ? <>
            <PmInput label={t.find} type="search" prefixIcon="search" value={query} onChange={event => setQuery(event.target.value)} />
            <PmButton icon="arrow-left" onClick={() => leave(true)}>{t.home}</PmButton>
            {workspace.paths.filter(path => path.toLowerCase().includes(query.trim().toLowerCase())).map(path => <PmButton key={path} icon="document" onClick={() => run(async () => setSession(await openDocument(workspace, path, drafts, t.restore)))}>{path}</PmButton>)}
          </> : remote ? <form className="stack" onSubmit={event => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            void run(() => open(github(String(data.get('repo')), String(data.get('branch')), String(data.get('token')).trim())))
          }}>
            <PmInput label={t.repo} name="repo" placeholder="owner/repository" required autoFocus />
            <PmInput label={t.branch} name="branch" placeholder={t.branchHint} />
            <PmInput label={t.token} name="token" type="password" autoComplete="off" hint={t.hint} />
            <div className="row">
              <PmButton icon="arrow-left" onClick={() => leave(true)}>{t.back}</PmButton>
              <PmButton type="submit" variant="primary" icon="branch">{t.connect}</PmButton>
            </div>
          </form> : <>
            <p>{t.intro}</p>
            <div className="actions">
              <PmButton density="regular" variant="primary" icon="plus" onClick={() => {
                setError('')
                setSession(new Session({ id: crypto.randomUUID(), source: '', path: 'index.pmd', original: '', document: blank(t.untitled, language), additions: new Map(), updated: 0 }))
              }}>{t.create}</PmButton>
              {picker.showDirectoryPicker && <PmButton density="regular" icon="folder" onClick={() => run(() => open(folder()))}>{t.folder}</PmButton>}
              {picker.showOpenFilePicker && <PmButton density="regular" icon="document" onClick={() => run(() => open(localFile()))}>{t.file}</PmButton>}
              <PmButton density="regular" icon="upload" onClick={() => input.current?.click()}>{t.import}</PmButton>
              <PmButton density="regular" icon="branch" onClick={() => { setRemote(true); setError('') }}>{t.github}</PmButton>
              <PmButton density="regular" icon="play" onClick={() => run(() => open(import('./example.ts').then(m => m.example())))}>{t.example}</PmButton>
              <input hidden ref={input} type="file" accept=".pmd,.zip" onChange={event => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (file) void run(() => open(/\.zip$/i.test(file.name) ? archive(file) : Promise.resolve({ name: file.name, paths: [file.name], read: async () => file })))
              }} />
            </div>
            <p>{t.local}</p>
            {!!drafts.length && <h2>{t.drafts}</h2>}
            {drafts.map(item => <div key={item.id} className="row">
              <PmButton icon="restore" onClick={() => run(async () => {
                const source = item.source === 'example:fourier' ? await (await import('./example.ts')).example() : undefined
                setWorkspace(source)
                setSession(new Session(item, source))
              })}>{item.document.metadata.title}</PmButton>
              <small className="grow">{new Date(item.updated).toLocaleString(locale)}</small>
              <PmIconButton icon="trash" label={t.remove} onClick={() => {
                if (confirm(t.confirm)) void run(async () => { await persist(item.id); await refresh() })
              }} />
            </div>)}
          </>}
        </fieldset>
      </main>}
  </div>
}

interface EditorProps {
  dark: boolean
  session: Session
  busy: boolean
  run(action: () => Promise<void>): Promise<void>
  leave(home: boolean): void
  fail(message: string): void
}

function Editor({ dark, session, busy, run, leave, fail }: EditorProps) {
  const { workspace, draft } = session
  const locale = localeOf(draft.document.metadata.lang) ?? language
  const t = messages[locale]
  const commands = useRef<DocumentEditorCommands>()
  const [doc, setDoc] = useState(draft.document)
  const [properties, setProperties] = useState<{ blockId: string, stepId?: string }>()
  function change(next: PresmiumDocument) {
    draft.document = next
    draft.updated = Date.now()
    setDoc(next)
    setStatus(t.dirty)
  }
  const [view, setView] = useState<'edit' | 'read'>('edit')
  const [presenting, setPresenting] = useState(false)
  const [outline, setOutline] = useState(() => matchMedia('(min-width: 769px)').matches)
  const [trusted, setTrusted] = useState(!!workspace?.example)
  const [page, setPage] = useState(doc.sectionOrder[0]!)
  const [steps, setSteps] = useState<Record<string, number>>({})
  const section = doc.sections[page] ? page : doc.sectionOrder[0]!
  const stepAt = (id: string) => Math.min(steps[id] ?? 0, Math.max(0, (doc.sections[id]?.stepOrder.length ?? 1) - 1))
  const step = stepAt(section)
  const sheet = useRef<HTMLElement>(null)
  const hasFiles = Object.values(doc.definitions).some(definition => definition.implementation.type === 'file')
  const mediaKeys = JSON.stringify(Object.values(doc.blocks).flatMap(block => block.type === 'component' &&
    doc.definitions[block.definitionId]?.implementation.type === 'plugin' ? [block.parameters] : []))
  const resources = useMemo(() => {
    let modules: ReturnType<typeof project> | undefined, assets: ReturnType<typeof media> | undefined
    return async () => {
      modules ??= project(session, doc, trusted)
      assets ??= media(session, doc)
      return { modules: await modules, assets: await assets }
    }
  }, [session, trusted, mediaKeys, JSON.stringify(doc.assets), JSON.stringify(doc.definitions)])
  function move({ section, step }: Place) {
    setPage(section)
    setSteps(previous => previous[section] === step ? previous : { ...previous, [section]: step })
  }
  function select(id: string) {
    setPage(id)
    if (matchMedia('(max-width: 768px)').matches) setOutline(false)
    if (view === 'edit') requestAnimationFrame(() => scrollToPage(id))
  }
  function scrollToPage(id: string) {
    sheet.current?.querySelector('[data-document-section="' + CSS.escape(id) + '"]')?.scrollIntoView({ block: 'start' })
  }
  function present(first = false) {
    if (first) move({ section: doc.sectionOrder[0]!, step: 0 })
    setPresenting(true)
  }
  function stop() {
    setPresenting(false)
    select(section)
  }
  const [status, setStatus] = useState(draft.updated ? t.cached : '')
  const [message, setMessage] = useState('')
  const [committing, setCommitting] = useState(false)
  const dirty = !!draft.updated
  const remote = !!workspace?.branch
  const multiple = workspace && workspace.paths.length > 1
  function exit(home: boolean) {
    if (busy || (dirty && (workspace?.save || status === t.dirty) && !confirm(t.leave))) return
    if (!dirty) return leave(home)
    void run(async () => {
      try { await persist(draft.id, draft) }
      catch { if (status !== t.exported) throw Error('draft') }
      leave(home)
    })
  }

  useEffect(() => {
    if (!dirty || busy) return
    const timer = setTimeout(() => {
      void persist(draft.id, draft).then(() => {
        if (draft.document === doc && draft.updated) setStatus(previous => previous === t.exported ? previous : t.cached)
      }, () => fail(t.errors.draft))
    }, 350)
    return () => clearTimeout(timer)
  }, [doc, busy, dirty])

  async function save() {
    if (!workspace?.save) return
    const text = serialize(doc)
    await workspace.save(draft.path, draft.original, session.files(text), message.trim())
    draft.original = text
    setCommitting(false)
    setMessage('')
    if (draft.document === doc) {
      draft.updated = 0
      setStatus(t.saved)
      await persist(draft.id).catch(() => fail(t.errors.cleanup))
    }
  }
  async function cache() {
    if (busy) return
    if (!draft.updated && workspace?.save) return
    draft.updated ||= Date.now()
    try {
      await persist(draft.id, draft)
      if (draft.document === doc && draft.updated) setStatus(t.cached)
    } catch { fail(t.errors.draft) }
  }
  function requestSave() {
    if (busy) return
    if (!workspace?.save || remote) void cache()
    else if (dirty) void run(save)
  }
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        if (!event.repeat && !properties) requestSave()
      } else if (event.key === 'Escape' && presenting) stop()
      else if (event.key === 'F5') {
        event.preventDefault()
        if (!presenting && !properties && !committing) present(!event.shiftKey)
      }
    }
    function unload(event: BeforeUnloadEvent) {
      if (draft.updated && (workspace?.save || status !== t.cached && status !== t.exported)) event.preventDefault()
    }
    addEventListener('keydown', shortcut, true)
    addEventListener('beforeunload', unload)
    return () => { removeEventListener('keydown', shortcut, true); removeEventListener('beforeunload', unload) }
  })

  return <>
    <div className="row tools">
      <PmIconButton icon="home" label={t.home} disabled={busy} onClick={() => exit(true)} />
      {multiple ? <PmButton icon="folder" disabled={busy} onClick={() => exit(false)}>{t.choose}</PmButton> : null}
      <PmIconButton icon="outline" label={t.outline} aria-pressed={outline} onClick={() => setOutline(!outline)} />
      <PmSegmented label={t.mode} value={view} options={[{ value: 'edit', label: t.edit, icon: 'edit' }, { value: 'read', label: t.preview, icon: 'eye' }]} onChange={value => {
        if (value === 'edit') {
          setView('edit')
          requestAnimationFrame(() => scrollToPage(section))
        } else setView('read')
      }} />
      <span className="grow" title={draft.path}>{draft.path}</span>
      <small role="status">{busy ? t.saving : status}</small>
      {view === 'edit' && <PmIconButton disabled={busy} icon="document-add" label={t.add} onClick={() => {
        const created = commands.current?.insertPage(section, t.page)
        if (created) select(created.sectionId)
      }} />}
      <PmIconButton disabled={busy} icon="download" label={t.download} onClick={() => run(async () => { await session.download(); setStatus(t.exported) })} />
      <PmButton disabled={busy || (!!workspace?.save && !dirty)} icon="save" onClick={requestSave}>
        {workspace?.save && !remote ? t.save : t.draftSave}
      </PmButton>
      {remote && workspace?.save && <PmButton disabled={busy || !dirty} icon="branch" onClick={() => setCommitting(true)}>{t.commit}</PmButton>}
      <PmButton variant="primary" icon="slides" disabled={busy || !section} onClick={() => present()}>{t.present}</PmButton>
    </div>
    {committing && <form className="row tools" onSubmit={event => { event.preventDefault(); void run(save) }}>
      <PmInput label={t.message} value={message} onChange={event => setMessage(event.target.value)} required autoFocus />
      <PmButton disabled={busy || !message.trim()} variant="primary" type="submit">{t.commit} · {workspace?.branch}</PmButton>
      <PmButton disabled={busy} onClick={() => setCommitting(false)}>{t.close}</PmButton>
    </form>}
    {remote && !workspace?.save ? <PmNotice>{t.anonymous}</PmNotice> :
      !workspace && draft.source ? <PmNotice>{t.copy}</PmNotice> : null}
    {hasFiles && !trusted && (workspace && !workspace.singleFile && (workspace.archive || workspace.save || remote)
      ? <PmNotice action={<PmButton onClick={() => setTrusted(true)}>{t.trust}</PmButton>}>{t.warning}</PmNotice>
      : <PmNotice>{t.missing}</PmNotice>)}
    {properties && <Properties {...properties} locale={locale} doc={doc} close={() => setProperties(undefined)}
      apply={next => { commands.current?.rememberComponentConfiguration(next); change(next) }} />}
    <div className="desk">
      {outline && <aside className="outline">
        <div className="row"><strong className="grow">{t.outline} · {doc.sectionOrder.length}</strong>
          <PmIconButton icon="play" label={t.fromStart} onClick={() => present(true)} /></div>
        {doc.sectionOrder.map((id, index) => <div className="page-link" key={id} data-active={id === section}>
          <PmButton variant="ghost" aria-current={id === section ? 'page' : undefined} onClick={() => select(id)}>
            {index + 1}　{doc.sections[id]!.title}
          </PmButton>
        </div>)}
      </aside>}
      <div className="paper" hidden={view !== 'edit'}>
      <main className="sheet" ref={sheet}>
      <DocumentEditor identity={draft.id} document={doc} locale={locale} readOnly={busy} onEditingPosition={position => setPage(position.sectionId)} onSectionLink={id => { select(id); return true }}
        getDocument={() => draft.document} resolveAssetURL={session.resolve}
        uploadImage={workspace?.singleFile ? undefined : session.upload}
        onReady={(_, api) => { commands.current = api }}
        onError={() => fail(t.errors.invalid)}
        nodeViews={{ renderBlock: id => {
          const block = doc.blocks[id]
          const owner = documentBlockSection(doc, id)
          const definition = block?.type === 'component' && doc.definitions[block.definitionId]
          if (!owner || view !== 'edit' || presenting || (definition && definition.implementation.type === 'file' && !trusted))
            return block && <DocumentBlockFallback block={block} document={doc} locale={locale} />
          const index = stepAt(owner), count = doc.sections[owner]!.stepOrder.length
          const schema = definition && definition.parameterSchema
          const configurable = schema && typeof schema === 'object' && schema.properties && Object.keys(schema.properties).length > 0
          const states = doc.sections[owner]!.stepOrder.map(key => doc.steps[key]!.visuals.find(item => item.blockId === id))
          return <div className="inline-preview">
            <Preview key={JSON.stringify([block, states])} move={move} mode="block" block={id} doc={doc} dark={dark} section={owner} step={index} resources={resources} save={cache} />
            {(count > 1 || configurable) && <div className="row stepper">
              {configurable && <PmButton icon="sliders" variant="ghost" onClick={() => setProperties({ blockId: id, stepId: doc.sections[owner]!.stepOrder[index] })}>{t.properties}</PmButton>}
              {count > 1 && <>
              <PmIconButton icon="chevron-left" label={t.prev} disabled={!index} onClick={() => move({ section: owner, step: index - 1 })} />
              <small>{t.step} {index + 1} / {count}</small>
              <PmIconButton icon="chevron-right" label={t.next} disabled={index + 1 >= count} onClick={() => move({ section: owner, step: index + 1 })} />
              </>}
            </div>}
          </div>
        } }}
        onChange={change} />
      </main>
      </div>
      {view === 'read' && !presenting && <Preview doc={doc} section={section} step={step} dark={dark} resources={resources} mode="read" move={move} save={cache} />}
      {presenting && <Preview doc={doc} section={section} step={step} dark={dark} resources={resources} mode="present" exit={stop} move={move} save={cache} />}
    </div>
  </>
}

createRoot(document.getElementById('root')!).render(<WorkbenchProvider workbench={workbench}><App /></WorkbenchProvider>)
