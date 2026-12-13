import { Tasks, Plan } from './Activity.tsx'
import { Members, SpacePicker, TeamDocuments, type Space } from './Workspace.tsx'
import { Account } from './Account.tsx'
import { useEffect, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'
import { brandMarkup } from '@lincyaw/design'
import { PmAgentActivity, PmButton, PmCard, PmDialog, PmEmpty, PmIcon, PmIconButton, PmInput, PmMenu, PmNotice, PmSegmented, PmSelect, PmSkeleton, PmToolbar, PmToolbarButton } from '@lincyaw/workbench/components'
import { ApiError, dateLabel, request, setCsrfToken } from './api.ts'
import type { User, AccessToken, Locale, SessionAnswer, Share, SharedDocument, Studio, StudioStage, WorkspaceDocument } from './api.ts'
import { CopyField, ErrorNotice, ResourceState, SectionHeading, Status } from './components.tsx'
import { failureMessage, useMutation, useResource } from './hooks.ts'
import { format, LANGUAGES, MESSAGES } from './messages.ts'
import type { Messages } from './messages.ts'

const MARK = { __html: brandMarkup() }
function readPreference(key: string): string | null { try { return localStorage.getItem(`presmium.cloud.${key}`) } catch { return null } }
function savePreference(key: string, value: string): void { try { localStorage.setItem(`presmium.cloud.${key}`, value) } catch { /* Preferences only. */ } }
function initialLocale(): Locale {
  const saved = readPreference('locale')
  if (saved === 'zh-CN' || saved === 'en') return saved
  return (navigator.language || '').startsWith('en') ? 'en' : 'zh-CN'
}
/** `/` opens the author's Studio (after sign-in, at once); `/settings` holds sharing and access tokens. */
type Route = { page: 'home' } | { page: 'settings' } | { page: 'shared', slug: string }
function routeOf(): Route {
  const parts = window.location.pathname.split('/').filter(Boolean)
  if (parts[0] === 's' && parts[1]) return { page: 'shared', slug: parts[1] }
  if (parts[0] === 'settings') return { page: 'settings' }
  return { page: 'home' }
}
export default function App() {
  const [locale, setLocale] = useState<Locale>(initialLocale)
  const [dark, setDark] = useState(() => readPreference('theme') === 'dark' || (readPreference('theme') === null && window.matchMedia('(prefers-color-scheme: dark)').matches))
  const [account, setAccount] = useState(false)
  const [route] = useState(routeOf)
  const session = useResource<SessionAnswer>('/api/me')
  const t = MESSAGES[locale]
  useEffect(() => { document.documentElement.lang = locale; document.title = t.pageTitle; savePreference('locale', locale) }, [locale, t.pageTitle])
  useEffect(() => { document.documentElement.classList.toggle('dark', dark); savePreference('theme', dark ? 'dark' : 'light') }, [dark])
  useEffect(() => { setCsrfToken(session.data?.csrfToken); return () => setCsrfToken(undefined) }, [session.data?.csrfToken])
  const authenticationUrl = (action: 'login' | 'register' | 'switch' | 'verify-email' | 'change-email' | 'change-password') => `/api/auth/${action}?${new URLSearchParams({ returnTo: window.location.pathname, locale, theme: dark ? 'dark' : 'light' })}`
  const logout = async () => {
    const answer = await request<{ logoutUrl?: string }>('/api/auth/logout', { method: 'POST' })
    setCsrfToken(undefined)
    window.location.assign(answer.logoutUrl ?? '/')
  }
  const user = session.data?.user
  useEffect(() => { if (user?.locale) setLocale(user.locale) }, [user?.locale])
  const toolbar = <PmToolbar label={t.interfaceControls} className="pm-ui-toolbar pmc-header-actions">
        <PmMenu icon="language" label={t.language} toolbarItem items={LANGUAGES.map(language => ({ id: language.id, label: language.label, checked: locale === language.id }))} onSelect={id => setLocale(id as Locale)} />
        <PmToolbarButton asChild><PmIconButton small icon={dark ? 'sun' : 'moon'} label={dark ? t.light : t.dark} onClick={() => setDark(value => !value)} /></PmToolbarButton>
        {user && route.page === 'settings' && <a className="pm-ui-button" href="/">{t.openStudio}</a>}
        {user && <PmToolbarButton asChild><PmIconButton small icon="account" label={t.myAccount} onClick={() => setAccount(true)} /></PmToolbarButton>}
      </PmToolbar>
  return <div className="pmc-app pm-ui">
    {(!user || route.page !== 'settings') && <header className="pm-ui-appbar pmc-appbar">
      <a className="pmc-brand" href="/"><span aria-hidden="true" dangerouslySetInnerHTML={MARK} /><strong>{t.brand}</strong></a>
      {toolbar}
    </header>}
    {user && account && <Account path={authenticationUrl} user={user} locale={locale} onSaved={value => { setLocale(value); session.refresh() }} onClose={() => setAccount(false)} logout={logout} />}
    <main className="pmc-main">
      <ErrorNotice error={session.error} t={t} retry={session.error ? session.refresh : undefined} />
      {session.loading && !session.data && <PmSkeleton label={t.loading} />}
      {session.data && route.page === 'shared' && <SharedPage slug={route.slug} t={t} signedIn={Boolean(user)} loginUrl={authenticationUrl('login')} />}
      {session.data && route.page !== 'shared' && !user && <div className="pmc-welcome"><PmCard><h1 className="pm-ui-card__title">{t.welcomeTitle}</h1><p>{t.welcomeHint}</p><div className="pmc-actions"><PmButton variant="primary" onClick={() => window.location.assign(authenticationUrl('login'))}>{t.login}</PmButton><PmButton onClick={() => window.location.assign(authenticationUrl('register'))}>{t.register}</PmButton></div></PmCard></div>}
      {user && route.page === 'home' && <Launch t={t} locale={locale} user={user} switchUrl={authenticationUrl('switch')} />}
      {user && route.page === 'settings' && <Home toolbar={toolbar} user={user} t={t} locale={locale} mcpUrl={session.data?.mcpUrl ?? ''} />}
    </main>
  </div>
}

const STAGES: StudioStage[] = ['container', 'workspace', 'studio', 'ready']
const HOPS = 'presmium.cloud.opened'
/** A progress check or start request that takes longer than this is abandoned and asked again. */
const PROGRESS_TIMEOUT = 15_000
const START_TIMEOUT = 20_000
/** A failure the next try may not meet: a timeout, a dropped connection, or the console or Hub briefly unavailable. */
const transient = (error: unknown) => error instanceof DOMException && error.name === 'TimeoutError' || error instanceof TypeError || error instanceof ApiError && error.status >= 502

/** The hops to Studio in the last minute: a Studio that sends the author back here again and again is not opened again. */
function recentHops(): number[] {
  try { return (JSON.parse(sessionStorage.getItem(HOPS) ?? '[]') as number[]).filter(time => Date.now() - time < 60_000) } catch { return [] }
}

/**
 * After sign-in: starts the author's Studio, shows how far its start has come, and opens it in this tab when it is
 * ready. The stages are the real ones (the Hub's spawn, the workspace copy of a first start, Studio's own start).
 */
function Launch({ t, locale, user, switchUrl }: { t: Messages, locale: Locale, user: User, switchUrl: string }) {
  const [stage, setStage] = useState<StudioStage>('container')
  const [failed, setFailed] = useState<unknown>()
  const [stalled, setStalled] = useState<string>()
  const [attempt, setAttempt] = useState(0)
  // Only a first start (a new author, or a workspace being prepared again) is told it takes longer.
  const [firstStart, setFirstStart] = useState(false)
  const seen = useRef(new Set<StudioStage>())
  useEffect(() => {
    let alive = true
    setFailed(undefined)
    void (async () => {
      let starts = 0, asked = false
      // A start that has not finished in five minutes will not: the author decides.
      const until = Date.now() + 300_000
      try {
        while (alive) {
          if (Date.now() > until) { setFailed(true); return }
          // A check that hangs (a dropped connection, a stalled proxy) is abandoned and asked again, so the screen
          // never waits on one request.
          let progress: { stage: StudioStage, url: string, firstStart?: boolean }
          try {
            progress = await request(`/api/studio/progress?locale=${locale}${asked ? '' : '&first=1'}`, { signal: AbortSignal.timeout(PROGRESS_TIMEOUT) })
          } catch (error) {
            if (!alive) return
            if (!transient(error)) throw error
            await new Promise(done => setTimeout(done, 1500))
            continue
          }
          if (!alive) return
          asked = true
          if (progress.firstStart || progress.stage === 'workspace') setFirstStart(true)
          if (progress.stage === 'ready') {
            seen.current.add('ready'); setStage('ready')
            const hops = recentHops()
            if (hops.length >= 3) { setStalled(progress.url); return }
            try { sessionStorage.setItem(HOPS, JSON.stringify([...hops, Date.now()])) } catch { /* Then no loop guard. */ }
            window.location.replace(progress.url)
            return
          }
          if (progress.stage === 'stopped') {
            // A start that ends stopped again has failed; one more try, then the author decides.
            if (starts++ >= 2) { setFailed(true); return }
            await request('/api/studio/start', { method: 'POST', signal: AbortSignal.timeout(START_TIMEOUT) }).catch((error: unknown) => {
              // The start goes on in the Hub; the next check sees it.
              if (!transient(error)) throw error
            })
          } else if (progress.stage !== 'stopping') {
            seen.current.add(progress.stage); setStage(progress.stage)
          }
          await new Promise(done => setTimeout(done, 700))
        }
      } catch (error) {
        if (alive) setFailed(error)
      }
    })()
    return () => { alive = false }
  }, [attempt, locale])
  const labels: Record<StudioStage, string> = { stopped: t.stageContainer, stopping: t.stageContainer, container: t.stageContainer, workspace: t.stageWorkspace, studio: t.stageStudio, ready: t.stageOpen }
  const current = STAGES.indexOf(stage)
  // A stage passed by unseen (a warm workspace, a Studio still running) is not listed.
  const shown = STAGES.filter((item, index) => index === current || index < current && (item === 'container' || seen.current.has(item)))
  return <div className="pmc-welcome"><PmCard>
    <h1 className="pm-ui-card__title">{failed === undefined ? t.launchTitle : t.launchErrorTitle}</h1>
    <div className="pmc-actions">
      <PmIcon name="account" /><span>{[user.name, user.email].filter(Boolean).join(' · ')}</span>
      {user.emailVerified && <span className="pm-ui-card__hint">{t.emailVerified}</span>}
    </div>
    {firstStart && failed === undefined && !stalled && <p className="pm-ui-section-card__description">{t.launchHint}</p>}
    <ol className="pmc-stages">{shown.map(item => <li key={item}><PmAgentActivity label={labels[item]} state={failed !== undefined && item === stage ? 'failed' : item === stage && !stalled ? 'running' : 'done'} /></li>)}</ol>
    {failed !== undefined && <>
      <PmNotice tone="danger">{failed instanceof Error ? failureMessage(failed, t) : t.launchFailed}</PmNotice>
      <div className="pmc-actions">
        <a className="pm-ui-button" href={switchUrl}>{t.switchAccount}</a>
        <PmButton variant="primary" icon="refresh" onClick={() => { seen.current.clear(); setStage('container'); setAttempt(value => value + 1) }}>{t.retry}</PmButton>
      </div>
    </>}
    {stalled && <><PmNotice>{t.launchStalled}</PmNotice><div className="pmc-actions"><a className="pm-ui-button pm-ui-button--primary" href={stalled} onClick={() => { try { sessionStorage.removeItem(HOPS) } catch { /* Nothing kept. */ } }}><span>{t.openStudio}</span></a></div></>}
    <div className="pmc-actions"><a className="pm-ui-button pm-ui-button--ghost" href="/settings"><PmIcon name="share" /><span>{t.settings}</span></a></div>
  </PmCard></div>
}

function Home({ toolbar, user, t, locale, mcpUrl }: { toolbar: ReactNode, user: User, t: Messages, locale: Locale, mcpUrl: string }) {
  const [space, setSpace] = useState<Space>()
  const studio = useResource<{ studio: Studio }>(space ? undefined : '/api/studio', 5000)
  const state = studio.data?.studio.state
  const documents = useResource<{ documents: WorkspaceDocument[] | null }>(state === 'running' ? '/api/documents' : undefined)
  const waiting = documents.error instanceof ApiError && documents.error.status === 409
  useEffect(() => {
    if (!waiting) return
    const retry = setTimeout(documents.refresh, 3000)
    return () => clearTimeout(retry)
  }, [waiting, documents.refresh])
  const shares = useResource<{ shares: Share[] }>(space ? undefined : '/api/shares', 5000)
  const mutation = useMutation()
  const [section, setSection] = useState<'tasks' | 'usage' | 'billing' | 'members' | 'documents' | 'shares' | 'studio' | 'tokens'>('documents')
  const [sharing, setSharing] = useState<WorkspaceDocument>()
  const navigation = [['contentLabel', [['documents', 'document', t.documents], ['shares', 'share', t.shares]]],
        ['manageLabel', [['members', 'people', t.members], ['tokens', 'plug', t.mcpTitle], ['tasks', 'code', t.tasksTitle], ['usage', 'overview', t.usage], ['billing', 'sliders', t.billing]]]] as const
  const title = section === 'tasks' || section === 'studio' ? t.tasksTitle : section === 'tokens' ? t.mcpTitle : t[section]
  return <div className="pmc-console">
    <header className="pm-ui-appbar pmc-appbar pmc-console__header">
      <span className="pmc-breadcrumb">{space?.name ?? user.name ?? user.email}　/　{title}</span>
      {toolbar}
    </header>
    <nav className="pmc-console__nav" aria-label={t.settings}>
      <SpacePicker user={user} t={t} selected={space} onSelect={value => { setSpace(value); setSection('documents') }} />
      {!space && <div className="pmc-nav-mobile">
        <PmSelect labelHidden label={t.settings} value={section === 'studio' ? 'tasks' : section} onChange={event => setSection(event.target.value as typeof section)}>
          {navigation.map(([group, items]) => <optgroup key={group} label={t[group]}>
            {items.map(([key, , label]) => <option key={key} value={key}>{label}</option>)}
          </optgroup>)}
        </PmSelect>
      </div>}
      <div className="pmc-nav-desktop">
      {navigation
        .flatMap(([group, items]) => space && group === 'manageLabel' ? [] : [
          <span key={group} className="pm-ui-page-heading__eyebrow">{t[group]}</span>,
          ...items.filter(([key]) => !space || key === 'documents').map(([key, icon, label]) =>
            <button type="button" key={key} className="pm-ui-nav-item" aria-current={section === key || key === 'tasks' && section === 'studio' ? 'page' : undefined} onClick={() => setSection(key)}><PmIcon name={icon} />{label}</button>)
        ])}
      </div>
    </nav>
    <div className="pmc-content">
    {space && <TeamDocuments space={space} t={t} />}
    {section === 'members' && <Members user={user} t={t} />}
    {(section === 'usage' || section === 'billing') && <Plan locale={locale} billing={section === 'billing'} go={setSection} />}
    {(section === 'tasks' || section === 'studio') && <>
      <SectionHeading title={t.tasksTitle} />
      <PmSegmented equal label={t.tasksTitle} options={[{ value: 'tasks', label: t.tasks }, { value: 'studio', label: t.environments }]} value={section} onChange={key => setSection(key === 'studio' ? 'studio' : 'tasks')} />
    </>}
    {section === 'tasks' && <Tasks locale={locale} onStart={() => setSection('studio')} />}
    {section === 'studio' && <PmCard>
      <SectionHeading title={t.studioTitle} description={t.studioHint}>{state && <Status status={state} t={t} />}</SectionHeading>
      <ResourceState resource={studio} t={t}>
        <div className="pmc-actions">
          {state === 'stopped' && <PmButton icon="play" variant="primary" loading={mutation.pending} onClick={() => void mutation.run(async () => { await request('/api/studio/start', { method: 'POST' }); studio.refresh() })}>{t.startStudio}</PmButton>}
          {studio.data && state !== 'stopped' && <a className="pm-ui-button pm-ui-button--primary" href={studio.data.studio.url} target="_blank" rel="noopener"><PmIcon name="external" /><span>{t.openStudio}</span></a>}
          {(state === 'running' || state === 'starting') && <PmButton icon="stop" loading={mutation.pending} onClick={() => void mutation.run(async () => { await request('/api/studio/stop', { method: 'POST' }); studio.refresh() })}>{t.stopStudio}</PmButton>}
        </div>
        <p className="pm-ui-section-card__description">{t.studioIdleHint}</p>
        <ErrorNotice error={mutation.error} t={t} />
      </ResourceState>
    </PmCard>}

    {!space && section === 'documents' && <>
      <SectionHeading title={t.documents} description={t.documentsHint}>{state === 'running' && <PmIconButton icon="refresh" label={t.refresh} onClick={documents.refresh} />}</SectionHeading>
      {waiting ? <PmSkeleton label={t.starting} shape="list" /> : state !== 'running' ? <ResourceState resource={studio} t={t}><PmEmpty icon="document">{t.documentsStopped}</PmEmpty><PmButton onClick={() => setSection('studio')}>{t.studioTitle}</PmButton></ResourceState> : <ResourceState resource={documents} t={t}>
        {documents.data?.documents?.length === 0 ? <PmEmpty icon="document">{t.noDocuments}</PmEmpty> : <ul className="pm-ui-document-list">{(documents.data?.documents ?? []).map(document => <li className="pm-ui-document-list__row" data-depth={Math.min(document.depth, 8)} key={document.id || document.document}>
          <span className="pm-ui-document-list__icon"><PmIcon name="document" /></span>
          <a className="pm-ui-document-list__body" href={document.url} target="_blank" rel="noopener"><span className="pm-ui-document-list__title">{document.title}</span><span className="pm-ui-document-list__meta">{document.document}</span></a>
          <PmButton small icon="share" onClick={() => setSharing(document)}>{t.share}</PmButton>
        </li>)}</ul>}
      </ResourceState>}
    </>}

    {section === 'shares' && <>
      <SectionHeading title={t.shares} description={t.sharesHint} />
      <ResourceState resource={shares} t={t}>
        {shares.data?.shares.length === 0 ? <PmEmpty icon="share">{t.noShares}</PmEmpty> : <ul className="pmc-list">{(shares.data?.shares ?? []).map(share => <ShareRow key={share.id} share={share} t={t} locale={locale} onDeleted={shares.refresh} />)}</ul>}
      </ResourceState>
    </>}

    {section === 'tokens' && <AccessTokens documents={documents.data?.documents ?? []} t={t} locale={locale} mcpUrl={mcpUrl} />}
    </div>
    {sharing && <ShareDialog document={sharing} t={t} onClose={() => setSharing(undefined)} onShared={shares.refresh} />}
  </div>
}

function shareLink(share: { slug: string }) { return new URL(`/s/${share.slug}`, window.location.origin).href }

function ShareRow({ share, t, locale, onDeleted }: { share: Share, t: Messages, locale: Locale, onDeleted(): void }) {
  const mutation = useMutation()
  return <li className="pmc-list__item">
    <div className="pmc-row"><div className="pmc-stack"><strong>{share.title}</strong><span className="pm-ui-section-card__description">{share.audience === 'members' ? t.memberAccess : t.linkAccess} · {share.allowCopy ? t.canCopy : t.viewOnly} · {dateLabel(share.createdAt, locale)}</span></div>
      <div className="pmc-actions"><Status status={share.state === 'failed' ? 'failed' : share.state} t={t} />{share.state === 'ready' && <a className="pm-ui-button" href={shareLink(share)} target="_blank" rel="noopener"><PmIcon name="external" /><span>{t.openShare}</span></a>}<PmButton small loading={mutation.pending} onClick={() => void mutation.run(async () => { await request(`/api/shares/${share.id}`, { method: 'DELETE' }); onDeleted() })}>{t.deleteShare}</PmButton></div></div>
    {share.state === 'failed' && <PmNotice tone="danger">{t.shareFailed}</PmNotice>}
    {share.state !== 'failed' && <CopyField label={t.shareLink} value={shareLink(share)} t={t} />}
    <ErrorNotice error={mutation.error} t={t} />
  </li>
}

function ShareDialog({ document, t, onClose, onShared }: { document: WorkspaceDocument, t: Messages, onClose(): void, onShared(): void }) {
  const mutation = useMutation()
  const [share, setShare] = useState<Share>()
  const [audience, setAudience] = useState('members')
  const [allowCopy, setAllowCopy] = useState(false)
  return <PmDialog open name="pm-ui-account" label={format(t.shareTitle, { title: document.title })} closeLabel={t.close} busy={mutation.pending} onClose={onClose}>
    <div className="pmc-form">
      {!share && <>
        <PmSegmented equal label={t.access} value={audience} options={[{ value: 'members', label: t.memberAccess }, { value: 'link', label: t.linkAccess }]} onChange={setAudience} />
        <PmSegmented equal label={t.canCopy} value={allowCopy ? 'copy' : 'view'} options={[{ value: 'view', label: t.viewOnly }, { value: 'copy', label: t.canCopy }]} onChange={value => setAllowCopy(value === 'copy')} />
        <span className="pm-ui-card__hint">{audience === 'members' && allowCopy ? t.teamShareHint : t.shareHint}</span>
      </>}
      {share ? <CopyField label={t.shareLink} value={shareLink(share)} t={t} /> : <div className="pmc-actions"><PmButton onClick={onClose}>{t.cancel}</PmButton><PmButton variant="primary" loading={mutation.pending} onClick={() => void mutation.run(async () => { setShare((await request<{ share: Share }>('/api/shares', { method: 'POST', body: { document: document.document, title: document.title, audience, allowCopy } })).share); onShared() })}>{t.createShare}</PmButton></div>}
      <ErrorNotice error={mutation.error} t={t} />
    </div>
  </PmDialog>
}

function AccessTokens({ documents, t, locale, mcpUrl }: { documents: WorkspaceDocument[], t: Messages, locale: Locale, mcpUrl: string }) {
  const tokens = useResource<{ tokens: AccessToken[] }>('/api/tokens')
  const mutation = useMutation()
  const [scope, setScope] = useState('one')
  const [documentId, setDocumentId] = useState('')
  const [days, setDays] = useState('30')
  const selected = documentId ? documents.find(doc => doc.id === documentId) : documents[0]
  const [configure, setConfigure] = useState(false)
  const [creating, setCreating] = useState(false), [name, setName] = useState(''), [secret, setSecret] = useState<string>()
  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (scope === 'one' && !selected) return
    void mutation.run(async () => { setSecret((await request<{ token: { secret: string } }>('/api/tokens', { method: 'POST', body: { name: name.trim(), days: Number(days), ...scope === 'one' ? { documentId: selected?.id } : {} } })).token.secret); setName(''); tokens.refresh() })
  }
  const close = () => { setCreating(false); setSecret(undefined); setScope('one'); setDocumentId(''); setDays('30'); setName(''); mutation.clear() }
  return <>
    <SectionHeading title={t.mcpTitle} description={t.mcpHint} />
    <button type="button" className="pm-ui-account-row" aria-expanded={configure} onClick={() => setConfigure(!configure)}>
      <span className="pm-ui-card__icon"><PmIcon name="sparkle" /></span>
      <span><strong>{t.assistantName}</strong><span className="pm-ui-card__hint">{t.connection}</span></span>{t.configure}
    </button>
    {configure && <CopyField label={t.mcpAddress} value={mcpUrl} t={t} />}
    <strong>{t.scopeLabel}</strong>
    {(['one', 'all'] as const).map(key => <button key={key} className="pm-ui-account-row" type="button" aria-pressed={scope === key} data-current={scope === key || undefined} onClick={() => setScope(key)}>
      <span className="pm-ui-card__icon"><PmIcon name={scope === key ? 'check' : 'document'} /></span>
      <span><strong>{key === 'one' ? t.oneDocument : t.wholeSpace}</strong>
        <span className="pm-ui-card__hint">{key === 'all' ? t.workspaceHint : selected ? selected.title + ' · ' + t.viewOnly : t.documentsStopped}</span>
      </span>
    </button>)}
    {scope === 'one' && documents.length > 1 && <PmSelect label={t.selectDocument} value={selected?.id ?? ''} onChange={event => setDocumentId(event.target.value)}>
      {documents.map(doc => <option key={doc.id} value={doc.id}>{doc.title}</option>)}
    </PmSelect>}
    <PmNotice>{t.accessNotice}</PmNotice>
    <div className="pmc-actions pmc-end">
      <PmButton variant="primary" disabled={scope === 'one' && !selected} onClick={() => { if (selected) setDocumentId(selected.id); setCreating(true) }}>{t.reviewScope}</PmButton>
    </div>
    {!creating && <ErrorNotice error={mutation.error} t={t} />}
    <ResourceState resource={tokens} t={t}>
      {tokens.data?.tokens.length === 0 ? null : <ul className="pmc-list">{(tokens.data?.tokens ?? []).map(token => <li className="pmc-list__item pmc-row" key={token.id}>
        <div className="pmc-stack"><strong>{token.name}</strong><span>{token.documentId ? t.oneDocument + ' · ' + (documents.find(doc => doc.id === token.documentId)?.title ?? token.documentId) : t.wholeSpace}</span>
          {token.expiresAt && <span>{t.expiry} · {dateLabel(token.expiresAt, locale)}</span>}<span className="pm-ui-section-card__description">{t.createdAt} {dateLabel(token.createdAt, locale)} · {t.lastUsed} {token.lastUsedAt ? dateLabel(token.lastUsedAt, locale) : t.never}</span></div>
        <PmButton small onClick={() => void mutation.run(async () => { await request(`/api/tokens/${token.id}`, { method: 'DELETE' }); tokens.refresh() })}>{t.revoke}</PmButton>
      </li>)}</ul>}
    </ResourceState>
    <PmDialog open={creating} name="pm-ui-account" label={secret ? t.tokens : t.reviewScope} closeLabel={t.close} busy={mutation.pending} onClose={close}>
      {secret ? <div className="pmc-form"><PmNotice tone="warn">{t.tokenCreated}</PmNotice><CopyField label={t.tokens} value={secret} t={t} secret /><CopyField label={t.tokenCommand} value={`claude mcp add --transport http presmium ${mcpUrl} --header "Authorization: Bearer ${secret}"`} t={t} secret /><div className="pmc-actions"><PmButton variant="primary" onClick={close}>{t.close}</PmButton></div></div>
        : <form className="pmc-form" onSubmit={submit}><PmInput label={t.tokenName} placeholder={t.tokenNamePlaceholder} value={name} onChange={event => setName(event.target.value)} maxLength={80} required autoFocus />
          {scope === 'one' ? <div className="pmc-stack"><strong>{selected?.title}</strong>{t.scopeHint}</div> : <PmNotice tone="warn">{t.workspaceHint}</PmNotice>}
          <PmSelect label={t.tokenDuration} value={days} onChange={event => setDays(event.target.value)}>
            {['7','30','90'].map(value => <option key={value} value={value}>{format(t.daysCount, { days: value })}</option>)}
          </PmSelect>
          <ErrorNotice error={mutation.error} t={t} /><div className="pmc-actions"><PmButton onClick={close}>{t.cancel}</PmButton><PmButton variant="primary" type="submit" loading={mutation.pending} disabled={!name.trim() || (scope === 'one' && !selected)}>{t.create}</PmButton></div></form>}
    </PmDialog>
  </>
}

function SharedPage({ slug, t, signedIn, loginUrl }: { slug: string, t: Messages, signedIn: boolean, loginUrl: string }) {
  const shared = useResource<{ share: SharedDocument }>(`/api/shared/${encodeURIComponent(slug)}`)
  const mutation = useMutation()
  const frame = useRef<HTMLIFrameElement>(null)
  const share = shared.data?.share
  useEffect(() => {
    if (share?.state !== 'pending') return
    const timer = setTimeout(shared.refresh, 3000)
    return () => clearTimeout(timer)
  }, [share, shared.refresh])
  if (!signedIn && shared.error instanceof ApiError && shared.error.status === 401) return <div className="pmc-welcome"><PmCard>
    <strong>{t.memberAccess}</strong><a className="pm-ui-button pm-ui-button--primary" href={loginUrl}>{t.login}</a>
  </PmCard></div>
  return <div className="pmc-content">
    <ResourceState resource={shared} t={t}>{share && <>
      <PmCard>
        <SectionHeading title={share.title} description={format(t.sharedBy, { name: share.owner })}>
          {share.state === 'ready' && share.allowCopy && (signedIn
            ? <PmButton variant="primary" icon="copy" loading={mutation.pending} onClick={() => void mutation.run(async () => { const copy = await request<{ open: string }>(`/api/shared/${encodeURIComponent(slug)}/fork`, { method: 'POST' }); window.location.assign(copy.open) })}>{mutation.pending ? t.copying : t.makeCopy}</PmButton>
            : <PmButton variant="primary" onClick={() => window.location.assign(loginUrl)}>{t.loginToCopy}</PmButton>)}
        </SectionHeading>
        <p className="pm-ui-section-card__description">{share.allowCopy ? t.makeCopyHint : t.viewOnly}</p>
        <ErrorNotice error={mutation.error} t={t} />
      </PmCard>
      {share.state === 'pending' && <PmNotice>{t.sharedPending}</PmNotice>}
      {share.state === 'failed' && <PmNotice tone="danger">{t.sharedFailed}</PmNotice>}
      {share.state === 'ready' && <iframe ref={frame} className="pmc-shared-frame" title={t.previewLabel} src={share.siteUrl} sandbox={new URL(share.siteUrl).origin === window.location.origin ? 'allow-scripts allow-popups' : 'allow-scripts allow-same-origin allow-popups'} />}
    </>}</ResourceState>
  </div>
}
