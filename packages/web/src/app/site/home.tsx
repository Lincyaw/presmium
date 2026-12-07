import { PmBadge, PmDrawer, PmEmpty, PmIcon, useMessages } from '@lincyaw/host'
import { useEffect, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { documentTreeNodes, WEB_MESSAGES } from '../../domain/index.ts'
import type { AppConfig, DirectoryNode, HomeDocument, SiteAction, SiteLandingPage, SiteLandingSection } from '../../domain/index.ts'
import { NavLinks, SiteFooter, SiteHeader, siteRoot, siteThemeAttributes } from './layout.tsx'

function HomeHeader({ config }: { config: AppConfig }) {
  const t = useMessages(WEB_MESSAGES)
  const [open, setOpen] = useState(false)
  const configured = config.site.nav ?? config.site.shell.nav ?? []
  const documents = (config.documents ?? []).map(document => ({ text: document.title, link: document.href }))
  const items = configured.length ? configured : documents.length ? documents : [{ text: t.backHome, link: config.base }]
  return <><SiteHeader config={config} titleHref={config.base} hrefIn={locale => locale.base} onMenu={() => setOpen(true)} />
    <PmDrawer open={open} label={t.mobileNav} closeLabel={t.close} name="pm-site-menu" onOpenChange={setOpen}>
      <NavLinks items={items} root={siteRoot(config)} vertical onNavigate={() => setOpen(false)} />
    </PmDrawer></>
}

export function WorkspaceHome({ config }: { config: AppConfig }) {
  return config.landingPage ? <IndependentLanding config={config} page={config.landingPage} /> : <AutomaticWorkspaceHome config={config} />
}

function LandingActions({ actions }: { actions?: SiteAction[] }) {
  if (!actions?.length) return null
  return <div className="pm-site-landing__actions">{actions.map((action, index) => <a key={`${action.link}-${index}`} className={`pm-ui-button${action.variant === 'secondary' ? '' : ' pm-ui-button--primary'}`} href={action.link}><span className="pm-ui-button__content">{action.text}</span></a>)}</div>
}

/**
 * The documents placed under a card's document in the workspace's document tree, as the sidebar nests them: one line
 * each, the deeper ones indented under theirs.
 */
function ChildDocuments({ nodes, title }: { nodes: DirectoryNode<HomeDocument>[], title?: string }) {
  const t = useMessages(WEB_MESSAGES)
  if (!nodes.length) return null
  return <ul className="pm-site-home__children" aria-label={title === undefined ? undefined : t.childDocuments(title)}>{nodes.map(node => <li key={node.dir} data-document={node.dir}>
    <a className="pm-site-home__child" href={node.doc!.href} lang={node.doc!.lang}><span className="pm-site-home__child-title">{node.doc!.title}</span>{node.doc!.pages ? <span className="pm-site-home__child-meta">{t.pages(node.doc!.pages)}</span> : null}</a>
    <ChildDocuments nodes={node.children} />
  </li>)}</ul>
}

/**
 * The site's documents as its theme lists them: a course's numbered rows, the cards of a showcase or of docs, each with
 * its cover. A document names only what tells it from the others: a tag every document carries, the site's own language
 * and a single page are left out. Many documents get a search and their tags as filters.
 */
function DocumentCollection({ config, documents }: { config: AppConfig, documents: HomeDocument[] }) {
  const t = useMessages(WEB_MESSAGES)
  const [query, setQuery] = useState('')
  const [tag, setTag] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  const theme = config.site.shell.theme?.id ?? 'docs', course = theme === 'course'
  const shared = new Set((documents[0]?.tags ?? []).filter(name => documents.length > 1 && documents.every(doc => doc.tags?.includes(name))))
  // A filter is a tag that gathers documents: carried by two or more, not by all.
  const tags = [...new Set(documents.flatMap(doc => doc.tags ?? []))].filter(name => !shared.has(name) && documents.filter(doc => doc.tags?.includes(name)).length > 1).sort()
  const filters = documents.length > FILTERED_FROM
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  const shown = documents.filter(doc => (!tag || doc.tags?.includes(tag)) && words.every(word => `${doc.title} ${doc.dir} ${doc.description ?? ''} ${(doc.tags ?? []).join(' ')}`.toLowerCase().includes(word)))
  // A course numbers the documents at the top of the tree; those under them are listed in their cards.
  const order = new Map(documentTreeNodes(documents).map((node, index) => [node.dir, index + 1]))
  useEffect(() => {
    if (!filters) return
    const key = (event: KeyboardEvent) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && input.current) { event.preventDefault(); input.current.focus() } }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [filters])
  const List = course ? 'ol' : 'ul'
  const card = ({ doc: found, children }: DirectoryNode<HomeDocument>) => {
    const doc = found!
    const labels = [...(doc.tags ?? []).filter(name => !shared.has(name)), ...doc.pages && doc.pages > 1 ? [t.pages(doc.pages)] : [], ...doc.lang && doc.lang !== config.lang ? [doc.lang] : []]
    const checks = theme === 'docs' && doc.problems
    const card = !course, media = card && doc.cover !== undefined
    return <li key={doc.dir} className={`pm-site-home__document${card ? ' pm-ui-card pm-ui-card--interactive' : ''}${media ? ' pm-ui-card--media' : ''}`} data-document={doc.dir} data-cover={doc.cover ? '' : undefined}>
      {course && <span className="pm-site-home__order" aria-hidden="true">{order.has(doc.dir) ? String(order.get(doc.dir)).padStart(2, '0') : ''}</span>}
      {doc.cover && <img className={`pm-site-home__cover${media ? ' pm-ui-card__media' : ''}`} src={doc.cover} alt="" loading="lazy" />}
      <div className={`pm-site-home__card-content${media ? ' pm-ui-card__body' : ''}`}>
        <h3 className="pm-site-home__card-title"><a className="pm-site-home__link" href={doc.href} lang={doc.lang}>{doc.title}</a></h3>
        {doc.description && <p className="pm-site-home__description">{doc.description}</p>}
        {(labels.length > 0 || theme === 'docs' || doc.slides) && <div className="pm-site-home__meta">
          {theme === 'docs' && <PmBadge className="pm-site-home__dir">{doc.dir}/</PmBadge>}
          {checks && <PmBadge tone={checks.errors ? 'danger' : checks.warnings ? 'warn' : 'ok'}>{checks.errors ? t.errors(checks.errors) : checks.warnings ? t.warnings(checks.warnings) : t.checked}</PmBadge>}
          {labels.map(label => <span key={label} className="pm-site-home__label">{label}</span>)}
          {doc.slides && <a className="pm-site-home__slides" href={doc.slides}><PmIcon name="slides" />{t.slides}</a>}
        </div>}
        <ChildDocuments nodes={children} title={doc.title} />
      </div>
    </li>
  }
  return <>
    {filters && <div className="pm-site-home__filters"><label className="pm-ui-search pm-site-home__search-box"><PmIcon name="search" /><input ref={input} className="pm-site-home__search" type="search" value={query} placeholder={t.searchDocuments} aria-label={t.searchDocuments} onChange={event => setQuery(event.target.value)} /><kbd className="pm-ui-kbd">{t.searchShortcut}</kbd></label>{tags.length > 0 && <div className="pm-site-home__tags pm-ui-segmented" role="group" aria-label={t.tags}><button type="button" className="pm-site-home__tag pm-ui-segmented__option" aria-pressed={tag === undefined} onClick={() => setTag(undefined)}>{t.allTags}</button>{tags.map(name => <button key={name} type="button" className="pm-site-home__tag pm-ui-segmented__option" aria-pressed={tag === name} onClick={() => setTag(tag === name ? undefined : name)}>{name}</button>)}</div>}</div>}
    {shown.length ? <List className="pm-site-home__documents" data-covers={shown.some(doc => doc.cover) ? '' : undefined}>{documentTreeNodes(shown).map(card)}</List> : <PmEmpty icon="document">{t.noDocuments}</PmEmpty>}
  </>
}

/** Up to this many documents, a course's lectures among them, are listed without a search. */
const FILTERED_FROM = 12

function LandingSection({ config, section, documents }: { config: AppConfig, section: SiteLandingSection, documents: HomeDocument[] }) {
  const t = useMessages(WEB_MESSAGES), titleId = useId()
  const title = section.title ?? (section.type === 'documents' ? t.documentsHeading : undefined)
  let content: ReactNode
  switch (section.type) {
    case 'features': content = <ul className="pm-site-landing__features">{section.items.map((item, index) => <li key={index} className={`pm-site-landing__feature pm-ui-card${item.link ? ' pm-ui-card--interactive' : ''}`}>
      {item.image && <img className="pm-site-landing__feature-image" src={item.image} alt={item.imageAlt ?? ''} loading="lazy" />}
      <h3 className="pm-ui-card__title">{item.link ? <a className="pm-site-home__link" href={item.link}>{item.title}</a> : item.title}</h3>
      {item.description && <p className="pm-site-home__description">{item.description}</p>}
    </li>)}</ul>; break
    case 'documents': {
      const shown = documents.filter(document => (!section.directories?.length || section.directories.includes(document.dir)) && (!section.tags?.length || section.tags.some(tag => document.tags?.includes(tag))))
      content = <DocumentCollection config={config} documents={shown} />
      break
    }
    case 'media': content = <figure className="pm-site-landing__media">{section.kind === 'image'
      ? <img src={section.src} alt={section.alt ?? ''} loading="lazy" />
      : <video src={section.src} controls preload="metadata" poster={section.poster} aria-label={section.alt ?? title}>{Object.entries(section.captions ?? {}).map(([language, src]) => <track key={language} kind="captions" src={src} srcLang={language} label={language} />)}</video>}</figure>; break
    case 'text': content = <div className="pm-site-landing__text">{section.body.split(/\n\s*\n/).filter(paragraph => paragraph.trim()).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>; break
    case 'cta': content = <LandingActions actions={section.actions} />; break
  }
  return <section id={section.id} className={`pm-site-landing__section pm-site-landing__section--${section.type}${section.type === 'cta' ? ' pm-ui-card' : ''}`} aria-labelledby={title ? titleId : undefined}>
    {(title || section.description) && <header className="pm-site-landing__section-heading">{title && <h2 id={titleId} className="pm-site-landing__section-title">{title}</h2>}{section.description && <p className="pm-site-landing__description">{section.description}</p>}</header>}
    {content}
  </section>
}

/** A site's own page is independent from documents and their viewer state. */
export function IndependentLanding({ config, page }: { config: AppConfig, page: SiteLandingPage }) {
  const t = useMessages(WEB_MESSAGES), hero = page.hero, title = hero?.title ?? page.title, description = hero?.description ?? page.description
  return <div className="pm-site pm-site--landing" {...siteThemeAttributes(config)}>
    <a className="pm-site__skip" href="#pm-site-main">{t.skipToContent}</a><HomeHeader config={config} />
    <main id="pm-site-main" className="pm-site-landing pm-ui" data-shape="pill" tabIndex={-1}>
      {/* Without a hero the page starts at its first section; its title still names it to screen readers. */}
      {hero ? <header className="pm-site-landing__hero" data-with-image={hero.image ? '' : undefined}>
        <div className="pm-site-landing__hero-content">
          {hero.eyebrow && <p className="pm-site-eyebrow">{hero.eyebrow}</p>}
          <h1 className="pm-site-landing__title">{title}</h1>
          {description && <p className="pm-site-landing__description">{description}</p>}
          <LandingActions actions={hero.actions} />
        </div>
        {hero.image && <figure className="pm-site-landing__hero-visual"><img src={hero.image} alt={hero.imageAlt ?? ''} /></figure>}
      </header> : <h1 className="pm-ui-sr-only">{page.title}</h1>}
      {page.sections.map(section => <LandingSection key={section.id} config={config} section={section} documents={config.documents ?? []} />)}
      <SiteFooter config={config} />
    </main>
  </div>
}

function AutomaticWorkspaceHome({ config }: { config: AppConfig }) {
  const t = useMessages(WEB_MESSAGES)
  const documents = config.documents ?? []
  const theme = config.site.shell.theme?.id ?? 'docs', course = theme === 'course', showcase = theme === 'showcase'
  return <div className="pm-site pm-site--home" {...siteThemeAttributes(config)}><a className="pm-site__skip" href="#pm-site-main">{t.skipToContent}</a><HomeHeader config={config} /><main id="pm-site-main" className="pm-site-home pm-ui" data-shape="pill" tabIndex={-1}>
    <header className="pm-site-home__hero">
      {theme !== 'docs' && <p className="pm-site-eyebrow">{t.documentCount(documents.length)}</p>}
      <h1 className="pm-site-home__title">{config.site.title}</h1>
      {config.site.shell.head?.description && <p className="pm-site-home__intro">{config.site.shell.head.description}</p>}
      {(course && documents[0] || showcase) && <div className="pm-site-home__actions">{course && documents[0] && <a className="pm-ui-button pm-ui-button--primary" href={documents[0].href}><span className="pm-ui-button__content">{t.startReading}<PmIcon name="chevron-right" /></span></a>}{showcase && <a className="pm-ui-button pm-ui-button--primary" href="#pm-site-home-documents"><span className="pm-ui-button__content">{t.browseDocuments}<PmIcon name="chevron-down" /></span></a>}</div>}
    </header>
    <section className="pm-site-home__section" aria-labelledby="pm-site-home-documents"><header className="pm-site-home__section-heading"><h2 id="pm-site-home-documents" className="pm-site-home__section-title">{course ? t.courseContents : t.documentsHeading}</h2></header><DocumentCollection config={config} documents={documents} /></section>
    <SiteFooter config={config} />
  </main></div>
}
export function MissingPage({ config }: { config: AppConfig }) { const t = useMessages(WEB_MESSAGES); return <div className="pm-site pm-site--missing" {...siteThemeAttributes(config)}><HomeHeader config={config} /><main id="pm-site-main" className="pm-site-missing" data-shape="pill"><p className="pm-site-missing__code">404</p><h1 className="pm-site-missing__title">{t.notFound}</h1><p className="pm-site-missing__text">{t.notFoundText}</p><a className="pm-ui-button pm-ui-button--primary" href={config.site.root ?? config.base}>{t.backHome}</a></main></div> }
