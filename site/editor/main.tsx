import { useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { brandMarkup } from '@lincyaw/design'
import { localeOf } from '@lincyaw/kernel'
import { PmButton, PmIconButton, PmInput, PmMenu, PmNotice, PmToolbarButton } from '@lincyaw/workbench/components'
import { HomePanel, DocumentView, WorkbenchProvider, WorkbenchToast } from '@lincyaw/workbench'
import { browserWorkspace, documentList } from './browser-workspace.ts'
import { archive, blank, folder, localFile, picker, serialize } from './workspace.ts'
import type { Workspace } from './workspace.ts'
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
function App() {
  const [dark, setDark] = useState(matchMedia('(prefers-color-scheme: dark)').matches)
  const [workspace, setWorkspace] = useState<Workspace>()
  const [session, setSession] = useState<Session>()
  const [drafts, setDrafts] = useState<Draft[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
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
    {!session && <header className="row mast">
      <strong><span dangerouslySetInnerHTML={{ __html: brandMarkup() }} /> Presmium</strong>
      <span className="grow">{workspace?.name}{workspace?.branch && ' · ' + workspace.branch}</span>
      <PmIconButton icon={dark ? 'sun' : 'moon'} label={dark ? t.light : t.dark} onClick={() => setDark(!dark)} />
    </header>}
    {error && <PmNotice tone="danger" action={<PmIconButton icon="close" label={t.close} onClick={() => setError('')} />}>{error}</PmNotice>}
    {session ? <Editor toggle={() => setDark(!dark)} dark={dark} key={session.draft.id} session={session} busy={busy} run={run} leave={leave} fail={setError} /> :
      workspace ? <Documents workspace={workspace} back={() => leave(true)}
        open={path => run(async () => setSession(await openDocument(workspace, path, drafts, t.restore)))} /> :
      <main className="start">
        <h1>{remote ? t.github : t.title}</h1>
        {busy && <span role="status">{t.loading}</span>}
        <fieldset disabled={busy} className="stack">
          {remote ? <form className="stack" onSubmit={event => {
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

function Documents({ workspace, open, back }: { workspace: Workspace, open(path: string): Promise<void>, back(): void }) {
  const current = useRef(open)
  current.current = open
  const workbench = useMemo(() => documentList(workspace, language, path => current.current(path)), [workspace])
  useEffect(() => () => workbench.dispose(), [workbench])
  return <WorkbenchProvider workbench={workbench}>
    <HomePanel actions={<PmButton icon="arrow-left" onClick={back}>{messages[language].home}</PmButton>} />
  </WorkbenchProvider>
}

interface EditorProps {
  toggle(): void
  dark: boolean
  session: Session
  busy: boolean
  run(action: () => Promise<void>): Promise<void>
  leave(home: boolean): void
  fail(message: string): void
}

function Editor({ toggle, dark, session, busy, run, leave, fail }: EditorProps) {
  const { workspace, draft } = session
  const locale = localeOf(draft.document.metadata.lang) ?? language
  const t = messages[locale]
  const [trusted, setTrusted] = useState(!!workspace?.example)
  const [status, setStatus] = useState(draft.updated ? t.cached : '')
  const [message, setMessage] = useState('')
  const [committing, setCommitting] = useState(false)
  const [focused, setFocused] = useState(false)
  const remote = !!workspace?.branch
  const hasFiles = Object.values(draft.document.definitions).some(definition => definition.implementation.type === 'file')
  const { workbench, directory, provide, trust } = useMemo(() => browserWorkspace(session, locale, () => setStatus(t.cached)), [session])
  useEffect(() => {
    window.pagesPreview = provide
    void workbench.openDocument(directory)
    return () => { delete window.pagesPreview; workbench.dispose() }
  }, [workbench])
  useEffect(() => workbench.setDark(dark), [dark, workbench])

  const flush = async () => {
    try { await workbench.flushPendingEdits() } catch { throw Error('draft') }
  }
  function exit() {
    void run(async () => {
      await flush()
      if (draft.updated && workspace?.save && !confirm(t.leave)) return
      leave(!workspace || workspace.paths.length < 2)
    })
  }
  async function save(commit = false) {
    await flush()
    const doc = draft.document
    if (!workspace?.save || remote && !commit) {
      if (workspace?.save && !draft.updated) return
      draft.updated ||= Date.now()
      await persist(draft.id, draft)
      setStatus(t.cached)
      return
    }
    if (!draft.updated) { setCommitting(false); return }
    const text = serialize(doc)
    const files = session.files(text)
    if (workspace.singleFile && files.size > 1) throw Error('folder')
    await workspace.save(draft.path, draft.original, files, message.trim())
    draft.original = text
    setCommitting(false)
    setMessage('')
    if (draft.document === doc) {
      draft.updated = 0
      setStatus(t.saved)
      await persist(draft.id).catch(() => fail(t.errors.cleanup))
    } else await persist(draft.id, draft)
  }
  useEffect(() => {
    function shortcut(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault()
        if (!event.repeat && !committing) void run(save)
      } else if (event.key === 'F5') {
        event.preventDefault()
        if (!focused && !committing && !event.repeat) void run(async () => {
          await flush()
          if (!event.shiftKey) workbench.goToSection(draft.document.sectionOrder[0]!)
          const source = workbench.authoringClientSnapshot(0)?.source
          if (source) await workbench.executeAuthoringClientAction({ type: 'view.set', view: 'presentation' }, source, new AbortController().signal)
        })
      }
    }
    function unload(event: BeforeUnloadEvent) {
      if (draft.updated && workspace?.save || workbench.getState().authoring?.dirty) event.preventDefault()
    }
    window.addEventListener('keydown', shortcut, true)
    window.addEventListener('beforeunload', unload)
    return () => {
      window.removeEventListener('keydown', shortcut, true)
      window.removeEventListener('beforeunload', unload)
    }
  })

  const file = [...new Set([workspace?.name, workspace?.branch, draft.path].filter(Boolean))].join(' · ')
  const actions = <>
    {workspace?.save && !!draft.updated && <small role="status">{remote ? t.uncommitted : t.unsynced}</small>}
    <PmToolbarButton asChild><PmIconButton small icon="save" disabled={busy}
      label={workspace?.save && !remote ? t.save : t.draftSave} hint={busy ? t.saving : status || file} onClick={() => run(save)} /></PmToolbarButton>
    <PmMenu toolbarItem icon={remote ? 'branch' : 'folder'} label={t.files} description={[file, status].filter(Boolean).join(' · ')}
      items={[
        ...remote && workspace?.save ? [{ id: 'commit', label: t.commit, icon: 'branch' as const, disabled: busy }] : [],
        { id: 'download', label: t.download, icon: 'download', disabled: busy },
        { id: 'theme', label: dark ? t.light : t.dark, icon: dark ? 'sun' : 'moon' },
      ]} onSelect={action => {
        if (action === 'theme') toggle()
        if (action === 'commit') setCommitting(true)
        if (action === 'download') void run(async () => { await flush(); await session.download(); setStatus(t.exported) })
      }} />
  </>
  return <WorkbenchProvider workbench={workbench}>
    {!focused && committing && <form className="row tools" onSubmit={event => { event.preventDefault(); void run(() => save(true)) }}>
      <PmInput label={t.message} value={message} onChange={event => setMessage(event.target.value)} required autoFocus />
      <PmButton disabled={busy || !message.trim()} variant="primary" type="submit">{t.commit} · {workspace?.branch}</PmButton>
      <PmButton disabled={busy} onClick={() => setCommitting(false)}>{t.close}</PmButton>
    </form>}
    {!focused && remote && !workspace?.save ? <PmNotice>{t.anonymous}</PmNotice> :
      !focused && !workspace && draft.source ? <PmNotice>{t.copy}</PmNotice> : null}
    {!focused && hasFiles && !trusted && (workspace && !workspace.singleFile && (workspace.archive || workspace.save || remote)
      ? <PmNotice action={<PmButton onClick={() => run(async () => { await flush(); trust(); setTrusted(true) })}>{t.trust}</PmButton>}>{t.warning}</PmNotice>
      : <PmNotice>{t.missing}</PmNotice>)}
    <div className="desk">
      <DocumentView actions={actions} onFocusMode={setFocused} onBack={exit} />
      <WorkbenchToast />
    </div>
  </WorkbenchProvider>
}

createRoot(document.getElementById('root')!).render(<App />)
