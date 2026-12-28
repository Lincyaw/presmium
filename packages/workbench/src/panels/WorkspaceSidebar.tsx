import { UpgradeNotice } from './UpgradeNotice.tsx'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import type { DocumentSearchHit, DocumentTree, TrashEntry } from '@lincyaw/kernel/contracts'
import { PmButton, PmDialog, PmDocTree, PmEmpty, PmIcon, PmIconButton, PmNotice, PmPopover, PmSearchList, PmInput, PmSkeleton, PmToast } from '../components.tsx'
import type { DocTreeNode, MenuItem } from '../components.tsx'
import { useMessages, useTreeMessages, useWorkbench, useWorkbenchState } from '../context.tsx'
import { folderTree } from '../folder-tree.ts'
import { storeLocalChange } from '../document-draft-store.ts'
import { timeAgo } from '../messages.ts'
import { SHORTCUTS } from '../shortcuts.ts'

/** Typing waits this long before it searches; the previous results stay while the next arrive. */
const SEARCH_DEBOUNCE = 100

export interface DocumentTreeView {
  roots: string[]
  nodes: Record<string, DocTreeNode>
  /** The tree comes from the workspace's tree route and can be changed; otherwise it is read from the document list. */
  editable: boolean
  trash: TrashEntry[]
  loading: boolean
  failed: boolean
}

/** The tree to draw: the workspace's, or (on a host without one) the document list's parents. */
export function useDocumentTreeView(): DocumentTreeView {
  const tree = useWorkbenchState(state => state.documentTree)
  const failure = useWorkbenchState(state => state.documentTreeFailure)
  const loading = useWorkbenchState(state => Boolean(state.isDocumentTreeLoading))
  const documents = useWorkbenchState(state => state.documents)
  const t = useTreeMessages()
  return useMemo(() => {
    if (tree) return { ...fromTree(tree, t), editable: true, trash: tree.trash, loading: false, failed: false }
    const list = documents?.documents ?? []
    const nodes: Record<string, DocTreeNode> = {}
    const roots: string[] = []
    for (const doc of list) nodes[doc.id ?? doc.dir] = { id: doc.id ?? doc.dir, title: doc.title, path: doc.dir, children: [] }
    for (const doc of list) {
      const id = doc.id ?? doc.dir
      const parent = doc.parent ? nodes[doc.parent] : undefined
      if (parent) (parent.children as string[]).push(id); else roots.push(id)
    }
    return { roots, nodes, editable: false, trash: [], loading: loading || (!documents && !failure), failed: Boolean(failure && failure !== 'tree-unavailable' && !documents) }
  }, [tree, documents, failure, loading, t])
}

function fromTree(tree: DocumentTree, t: ReturnType<typeof useTreeMessages>): { roots: string[], nodes: Record<string, DocTreeNode> } {
  const nodes: Record<string, DocTreeNode> = {}
  for (const { id, title, path, children, issues } of Object.values(tree.nodes)) {
    const warning = issues?.some(issue => issue.code === 'tree.duplicate-id') ? t.duplicateId : issues?.length ? t.treeIssue : undefined
    nodes[id] = { id, title, path, children, warning }
  }
  return { roots: tree.roots, nodes }
}

export interface DocumentAction { id: string, action: 'rename' | 'duplicate' | 'move' | 'trash' }

/**
 * The workspace's sidebar: its name, search (Ctrl+K), Home, Recent, the document tree with New Document, and the
 * trash. `onNavigate` closes a drawer that holds it.
 */
interface SidebarProps {
  onDocumentAction?(operation: DocumentAction): void
  settings?: { label: string, open(): void }
  onHome(): void
  onNavigate?(): void
  closeLabel?: string
  onClose?(): void
}

export function WorkspaceSidebar(props: SidebarProps) {
  // Studio can finish restoring the profile after the first render. Read its preferences together.
  const workspace = useWorkbenchState(state => state.workspaceId)
  return <Sidebar key={workspace} workspace={workspace} {...props} />
}

function Sidebar({ workspace, onHome, onNavigate, closeLabel, onClose, settings, onDocumentAction }: SidebarProps & { workspace?: string }) {
  const t = useTreeMessages()
  const workbench = useWorkbench()
  const view = useDocumentTreeView()
  const title = useWorkbenchState(state => state.documents?.title)
  const open = useWorkbenchState(state => state.document)
  const renaming = useWorkbenchState(state => state.renamingDocument)
  const busy = useWorkbenchState(state => Boolean(state.isDocumentTreeBusy))
  const readOnly = workbench.client.capabilities?.readOnly === true
  const atHome = open === undefined
  const documents = useWorkbenchState(state => state.documents?.documents)
  const folders = useMemo(() => folderTree(view, documents ?? []), [view, documents])
  const suffix = workspace ? `:${workspace}` : ''
  const folderKey = `presmium.sidebar-by-folder${suffix}`, favoritesKey = `presmium.favorite-documents${suffix}`
  const [byFolder, setByFolder] = useState<boolean | undefined>(() => {
    try {
      const saved = localStorage.getItem(folderKey)
      if (saved === 'true' || saved === 'false') return saved === 'true'
    } catch { /* Use the workspace hierarchy when preferences are unavailable. */ }
  })
  const grouped = (byFolder ?? folders?.preferFolders) ? folders : undefined
  const tree = grouped ?? view
  // The first title names both the folder and first page. Keep this row local until the author names it.
  const [draftParent, setDraftParent] = useState<string>()
  const draftId = useId()
  const parentNode = draftParent && tree.nodes[draftParent]
  const nodes = useMemo(() => parentNode ? {
    ...tree.nodes,
    [parentNode.id]: { ...parentNode, children: [...parentNode.children, draftId] },
    [draftId]: { id: draftId, title: '', children: [] },
  } : tree.nodes, [tree.nodes, parentNode, draftId])
  const selected = grouped && open !== undefined ? grouped.byPath.get(open) : workbench.tree.idOf(open)
  const toggleFolders = () => {
    setByFolder(!grouped)
    try { storeLocalChange(folderKey, String(!grouped)) } catch { /* In-memory only. */ }
  }
  const expandedKey = workspace && `presmium.sidebar-expanded:${workspace}`
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(() => {
    try {
      const ids: unknown = expandedKey && JSON.parse(localStorage.getItem(expandedKey) ?? '[]')
      if (Array.isArray(ids)) return new Set(ids.filter(id => typeof id === 'string'))
    } catch { /* Storage is optional. */ }
    return new Set()
  })
  useEffect(() => {
    if (expandedKey) try {
      const next = JSON.stringify([...expanded])
      if ((localStorage.getItem(expandedKey) ?? '[]') !== next) storeLocalChange(expandedKey, next)
    } catch { /* In-memory only. */ }
  }, [expanded, expandedKey])
  const [searching, setSearching] = useState(false)
  const [trashOpen, setTrashOpen] = useState(false)
  const [actionDialog, setActionDialog] = useState<DocumentAction>()
  const [favoritesOpen, setFavoritesOpen] = useState(false)
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const ids: unknown = JSON.parse(localStorage.getItem(favoritesKey) ?? '[]')
      if (Array.isArray(ids)) return ids.filter(id => typeof id === 'string')
    } catch { /* Storage is optional. */ }
    return []
  })
  const starred = favorites.filter(id => Object.hasOwn(view.nodes, id))
  const [recentOpen, setRecentOpen] = useState(false)
  const editable = view.editable && !readOnly
  const labels = useMemo(() => ({ expand: t.expand, collapse: t.collapse, newChild: t.newChildIn, more: t.more, renameField: t.renameField, untitled: t.untitled }), [t])
  const count = Object.keys(view.nodes).length

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || !(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'k') return
      event.preventDefault()
      setSearching(true)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  const openDocument = (id: string) => {
    const node = grouped?.nodes[id]
    if (node?.kind === 'unplaced' && node.path !== undefined) void workbench.openDocument(node.path)
    else void workbench.tree.openPlace({ document: id })
    onNavigate?.()
  }
  const openWindow = window.presmiumDesktop?.openDocumentWindow
  const menu = (id: string): MenuItem[] => [
    { id: 'favorite', label: favorites.includes(id) ? t.unfavorite : t.favorite, icon: 'favorite' },
    { id: 'side', label: t.openOnSide, icon: 'rail', disabled: open === undefined || selected === id },
    ...openWindow && view.nodes[id]?.path !== undefined
      ? [{ id: 'window', label: t.openInWindow, icon: 'external' as const, afterClose: true }] : [],
    { id: 'rename', label: t.rename, icon: 'edit', disabled: busy, separator: true },
    { id: 'child', label: t.newChild, icon: 'document-add', disabled: busy, afterClose: true },
    { id: 'duplicate', label: t.duplicate, icon: 'copy', disabled: busy },
    { id: 'move', label: t.moveTo, icon: 'move', disabled: busy || count < 2 },
    { id: 'trash', label: t.moveToTrash, icon: 'trash', danger: true, separator: true, disabled: busy },
  ]
  const onMenu = (id: string, action: string) => {
    if (action === 'favorite') {
      const next = favorites.includes(id) ? favorites.filter(item => item !== id) : [id, ...favorites]
      setFavorites(next)
      try { storeLocalChange(favoritesKey, JSON.stringify(next)) } catch { /* In-memory only. */ }
    }
    else if (action === 'side') { workbench.tree.peek({ document: id }); onNavigate?.() }
    else if (action === 'window') {
      const directory = view.nodes[id]?.path
      if (directory !== undefined) void openWindow?.(directory, id).catch(() => workbench.tree.toast(t.windowFailed, 'danger'))
    }
    else if (action === 'child') createChild(id)
    else if (action === 'rename' || action === 'duplicate' || action === 'move' || action === 'trash') {
      const show = onDocumentAction ?? setActionDialog
      show({ id, action })
    }
  }
  const createChild = (parent: string) => {
    setExpanded(current => new Set(current).add(parent))
    setDraftParent(parent)
  }
  const create = async (parent: string | null, title?: string) => {
    if (await workbench.tree.create(parent, title)) onNavigate?.()
  }

  return (
    <nav className="pmw-sidebar" aria-label={t.sidebar}>
      <header className="pmw-sidebar__header" data-pm-window-drag>
        <span className="pmw-sidebar__mark" aria-hidden="true">{(title ?? '').trim().slice(0, 1) || <PmIcon name="folder" />}</span>
        <span className="pmw-sidebar__workspace">
          <span className="pmw-sidebar__name" title={title}>{title ?? ''}</span>
          <span className="pmw-sidebar__meta">{t.documentCount(folders?.byPath.size ?? count)}</span>
        </span>
        {onClose && closeLabel && <PmIconButton icon="close" small label={closeLabel} onClick={onClose} />}
      </header>
      <button type="button" className="pm-ui-search-trigger pmw-sidebar__search" onClick={() => setSearching(true)}>
        <PmIcon name="search" /><span className="pm-ui-search-trigger__label">{t.search}</span><kbd className="pm-ui-shortcut">{SHORTCUTS.search}</kbd>
      </button>
      <ul className="pmw-sidebar__places">
        <li><button type="button" className="pm-ui-nav-item" aria-current={atHome ? 'page' : undefined} onClick={() => { onHome(); onNavigate?.() }}><PmIcon name="home" />{t.home}</button></li>
        <li>
          <PmPopover open={recentOpen} label={t.recent} placement="below-start" onOpenChange={setRecentOpen}
            trigger={<button type="button" className="pm-ui-nav-item" aria-expanded={recentOpen}><PmIcon name="recent" />{t.recent}</button>}>
            <RecentList onOpen={id => { setRecentOpen(false); openDocument(id) }} />
          </PmPopover>
        </li>
        <li>
          <PmPopover open={favoritesOpen} label={t.favorites} placement="below-start" onOpenChange={setFavoritesOpen}
            trigger={<button type="button" className="pm-ui-nav-item" aria-expanded={favoritesOpen}><PmIcon name="favorite" />{t.favorites}</button>}>
            {starred.length ? <ul className="pmw-recent">{starred.map(id =>
              <li key={id}><button type="button" className="pm-ui-nav-item" onClick={() => { setFavoritesOpen(false); openDocument(id) }}>
                <PmIcon name="document" /><span>{view.nodes[id]!.title || t.untitled}</span>
              </button></li>)}</ul> : <p className="pmw-muted pmw-recent__empty">{t.favoritesEmpty}</p>}
          </PmPopover>
        </li>
      </ul>
      <div className="pmw-sidebar__section">
        <h2 className="pmw-sidebar__heading" id="pmw-sidebar-tree">{grouped ? t.folders : t.documents}</h2>
        {folders && <PmIconButton icon="folder" small label={t.byFolder} aria-pressed={Boolean(grouped)} onClick={toggleFolders} />}
        {editable && <PmIconButton icon="plus" small label={t.newDocument} loading={busy} onClick={() => void create(null)} />}
      </div>
      <div className="pmw-sidebar__tree">
        {view.loading ? <PmSkeleton shape="list" label={t.treeLoading} />
          : view.failed ? <PmNotice tone="danger" action={<PmButton small onClick={() => void workbench.loadDocuments()}>{t.retry}</PmButton>}>{t.treeFailed}</PmNotice>
            : tree.roots.length === 0 ? <MigrationOrEmpty />
              : <PmDocTree
                key={grouped ? 'folders' : 'documents'}
                label={grouped ? t.folders : t.tree}
                roots={tree.roots}
                nodes={nodes}
                selected={parentNode ? draftId : selected}
                expanded={expanded}
                onExpandedChange={(id, next) => setExpanded(current => { const value = new Set(current); if (next) value.add(id); else value.delete(id); return value })}
                onOpen={openDocument}
                labels={labels}
                renaming={parentNode ? draftId : renaming}
                onRenamingChange={id => { setDraftParent(undefined); workbench.tree.startRenaming(id) }}
                disabled={!editable}
                {...editable ? {
                  onRename: (id: string, value: string) => {
                    if (id === draftId && parentNode) void create(parentNode.id, value)
                    else void workbench.tree.rename(id, value)
                  },
                  onCreateChild: createChild,
                  onTrash: (id: string) => (onDocumentAction ?? setActionDialog)({ id, action: 'trash' }),
                  onMove: grouped ? undefined : (id: string, parent: string | null, after: string | null) => void workbench.tree.move(id, parent, after),
                  menu, onMenu,
                } : {}}
              />}
      </div>
      {view.editable && <button type="button" className="pm-ui-nav-item pmw-sidebar__trash" onClick={() => setTrashOpen(true)}>
        <PmIcon name="trash" />{t.trash}{view.trash.length > 0 && <span className="pm-ui-nav-item__count">{view.trash.length}</span>}
      </button>}
      {settings && <button type="button" className="pm-ui-nav-item" onClick={settings.open}><PmIcon name="sliders" />{settings.label}</button>}
      {searching && <SearchDialog onClose={() => setSearching(false)} onOpen={(id, section, block, query) => { setSearching(false); void workbench.tree.openPlace({ document: id, ...section ? { section } : {}, ...block ? { block } : {} }, { query }); onNavigate?.() }} />}
      {trashOpen && <TrashDialog entries={view.trash} onClose={() => setTrashOpen(false)} />}
      {actionDialog && <DocumentActionDialog {...actionDialog} onClose={() => setActionDialog(undefined)} />}
    </nav>
  )
}

/** While documents wait for the upgrade the list is not empty: it says how many and offers Upgrade. */
function MigrationOrEmpty() {
  const t = useTreeMessages()
  const workbench = useWorkbench()
  const migration = useWorkbenchState(state => state.documents?.migration)
  if (migration && workbench.client.migrateWorkspace && !workbench.client.capabilities?.readOnly) return <UpgradeNotice />
  return <p className="pmw-muted pmw-sidebar__empty">{t.treeEmpty}</p>
}

export function RecentList({ onOpen }: { onOpen(id: string): void }) {
  const t = useTreeMessages()
  const workbench = useWorkbench()
  const recent = useWorkbenchState(state => state.recentDocuments ?? [])
  const locale = useWorkbenchState(state => state.locale)
  useWorkbenchState(state => state.documentTree)
  const known = recent.filter(entry => workbench.tree.title(entry.id) !== undefined)
  if (!known.length) return <p className="pmw-muted pmw-recent__empty">{t.recentEmpty}</p>
  return <ul className="pmw-recent">{known.map(entry => (
    <li key={entry.id}><button type="button" className="pm-ui-nav-item pmw-recent__item" onClick={() => onOpen(entry.id)}>
      <PmIcon name="document" /><span className="pmw-recent__title" title={workbench.tree.title(entry.id)}>{workbench.tree.title(entry.id)}</span>
      <span className="pmw-recent__path">{workbench.tree.ancestors(entry.id).map(item => item.title).join(' › ')}</span>
      <span className="pmw-recent__time">{timeAgo(entry.at, locale)}</span>
    </button></li>
  ))}</ul>
}

/** Search across the workspace's titles and text (`documents/search`); Enter opens the result at its place. */
export function SearchDialog({ onClose, onOpen }: { onClose(): void, onOpen(id: string, section?: string, block?: string, query?: string): void }) {
  const t = useTreeMessages()
  const workbench = useWorkbench()
  const [query, setQuery] = useState('')
  const [hits, setHits] = useState<DocumentSearchHit[]>([])
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const [value, setValue] = useState('')
  useEffect(() => {
    const text = query.trim()
    if (!text || !workbench.client.searchDocuments) { setHits([]); setLoading(false); return }
    const controller = new AbortController()
    setLoading(true); setFailed(false)
    const timer = setTimeout(() => {
      workbench.client.searchDocuments!(text, 20, controller.signal).then(answer => { setHits(answer); setValue(answer[0] ? key(answer[0]) : '') }, () => { if (!controller.signal.aborted) setFailed(true) })
        .finally(() => { if (!controller.signal.aborted) setLoading(false) })
    }, SEARCH_DEBOUNCE)
    return () => { clearTimeout(timer); controller.abort() }
  }, [query, workbench])
  const key = (hit: DocumentSearchHit) => `${hit.id}\0${hit.section ?? ''}\0${hit.block ?? ''}`
  const items = hits.map(hit => ({ value: key(hit), label: hit.title, icon: 'document' as const,
    description: [hit.ancestors.join(' › '), hit.match === 'content' && hit.excerpt ? t.contentMatch(hit.excerpt) : ''].filter(Boolean).join(' · ') }))
  const activate = (selected: string) => {
    const hit = hits.find(item => key(item) === selected)
    if (hit) onOpen(hit.id, hit.section, hit.block, query.trim())
  }
  return (
    <PmDialog open label={t.searchTitle} closeLabel={t.close} name="pmw-search" onClose={onClose}>
      <PmSearchList label={t.documents} searchLabel={t.searchField} searchPlaceholder={t.searchPlaceholder} items={items} value={value} filter={false}
        query={query} onQueryChange={setQuery} onValueChange={setValue} onActivate={activate} autoFocus
        resultsLabel={t.searchResults} emptyLabel={query.trim() ? t.searchEmpty : ''} loadingLabel={t.searching} loading={loading} error={failed ? t.searchFailed : undefined} />
    </PmDialog>
  )
}

/** The trash: restore a document (with its children) or delete it permanently after a warning. */
function TrashDialog({ entries, onClose }: { entries: TrashEntry[], onClose(): void }) {
  const t = useTreeMessages()
  const workbench = useWorkbench()
  const locale = useWorkbenchState(state => state.locale)
  const busy = useWorkbenchState(state => Boolean(state.isDocumentTreeBusy))
  const [purging, setPurging] = useState<TrashEntry>()
  const readOnly = workbench.client.capabilities?.readOnly === true
  return (
    <PmDialog open compact label={t.trashTitle} closeLabel={t.close} name="pmw-trash" description={t.trashHint} busy={busy} onClose={onClose}>
      {entries.length === 0 ? <PmEmpty icon="trash" title={t.trashEmpty} />
        : <ul className="pmw-trash">{entries.map(entry => (
          <li key={entry.id} className="pmw-trash__item">
            <PmIcon name="document" />
            <span className="pmw-trash__text">
              <span className="pmw-trash__title">{entry.title}</span>
              <span className="pmw-trash__meta">{[t.deletedAt(timeAgo(entry.deletedAt, locale)), entry.children.length ? t.childCount(entry.children.length) : '', entry.parentTrashed ? t.parentTrashed : ''].filter(Boolean).join(' · ')}</span>
            </span>
            <PmButton small icon="restore" disabled={busy || readOnly} onClick={() => void workbench.tree.restore(entry.id)}>{t.restore}</PmButton>
            <PmButton small variant="text" disabled={busy || readOnly} onClick={() => setPurging(entry)}>{t.deletePermanently}</PmButton>
          </li>
        ))}</ul>}
      {purging && <PmDialog open name="pm-ui-confirm" label={t.deletePermanentlyTitle} closeLabel={t.close} busy={busy} onClose={() => setPurging(undefined)}
        footer={<>
          <PmButton disabled={busy} onClick={() => setPurging(undefined)}>{t.cancel}</PmButton>
          <PmButton variant="danger" loading={busy} onClick={async () => { if (await workbench.tree.purge(purging.id)) setPurging(undefined) }}>{t.deleteAction}</PmButton>
        </>}>
        <p>{t.deleteConfirm(purging.title)}</p>
        <PmNotice tone="warn">{t.deleteSynced}</PmNotice>
      </PmDialog>}
    </PmDialog>
  )
}

/** A copy can be placed under its original. A move must exclude the entire subtree. */
export function DocumentActionDialog({ id, action, onClose }: DocumentAction & { onClose(): void }) {
  const copy = action === 'duplicate'
  const messages = useMessages()
  const view = useDocumentTreeView()
  const [choosing, setChoosing] = useState(!copy)
  const t = useTreeMessages()
  const workbench = useWorkbench()
  const busy = useWorkbenchState(state => Boolean(state.isDocumentTreeBusy))
  const node = view.nodes[id]
  const [title, setTitle] = useState(() => copy ? [...t.copyTitle(node?.title || t.untitled)].slice(0, 200).join('') : node?.title ?? '')
  const [target, setTarget] = useState(() => Object.values(view.nodes).find(item => item.children.includes(id))?.id ?? '')
  const choices = useMemo(() => {
    const list = [{ value: '', label: t.topLevel, description: t.childCount(view.roots.length) }]
    const titles = new Set<string>(), repeated = new Set<string>()
    for (const item of Object.values(view.nodes)) {
      if (titles.has(item.title)) repeated.add(item.title)
      titles.add(item.title)
    }
    const visit = (ids: readonly string[], path: string) => ids.forEach(child => {
      if (!copy && child === id) return
      const item = view.nodes[child]
      if (!item) return
      const label = item.title || t.untitled
      list.push({ value: child, label, description: (repeated.has(item.title) ? (workbench.tree.dirOf(child) ?? path) + ' · ' : path) + t.childCount(item.children.length) })
      visit(item.children, path + label + ' / ')
    })
    visit(view.roots, '')
    return list
  }, [view, id, t, copy, workbench])
  if (!node) return null
  if (action === 'trash') return <PmDialog open label={t.trashQuestion(node.title || t.untitled)} description={t.trashImpact}
    closeLabel={t.close} busy={busy} onClose={onClose} footer={<>
      <PmButton disabled={busy} onClick={onClose}>{t.cancel}</PmButton>
      <PmButton variant="danger" loading={busy} onClick={async () => { if (await workbench.tree.trash(id)) onClose() }}>{t.moveToTrash}</PmButton>
    </>} />
  if (action === 'rename') return <PmDialog open compact label={t.renameTitle} closeLabel={t.close} busy={busy} onClose={onClose}>
    <form className="pmw-operation" onSubmit={async event => {
      event.preventDefault()
      if (!busy && title.trim() && await workbench.tree.rename(id, title.trim())) onClose()
    }}>
      <PmInput label={t.renameField} value={title} maxLength={200} disabled={busy} onChange={event => setTitle(event.target.value)} />
      <div className="pmw-operation__actions">
        <PmButton disabled={busy} onClick={onClose}>{t.cancel}</PmButton>
        <PmButton type="submit" variant="primary" loading={busy} disabled={!title.trim()}>{messages.save}</PmButton>
      </div>
    </form>
  </PmDialog>
  return (
    <PmDialog open compact label={copy ? t.duplicate : t.moveTitle(node.title)} closeLabel={t.close} busy={busy} onClose={onClose}
      description={copy ? t.copyHint : undefined}
      footer={<>
        <PmButton disabled={busy} onClick={onClose}>{t.cancel}</PmButton>
        <PmButton variant="primary" loading={busy} disabled={(copy && !title.trim()) || !choices.some(choice => choice.value === target)} onClick={async () => {
          const parent = target || null
          if (copy) {
            if (await workbench.tree.duplicate(id, { title: title.trim(), parent })) onClose()
            return
          }
          const siblings = (parent ? view.nodes[parent]?.children ?? [] : view.roots).filter(child => child !== id)
          await workbench.tree.move(id, parent, siblings.at(-1) ?? null)
          onClose()
        }}>{copy ? t.duplicate : t.move}</PmButton>
      </>}>
      <div className="pmw-operation">
        {copy && <PmInput label={t.renameField} value={title} maxLength={200} disabled={busy} onChange={event => setTitle(event.target.value)} />}
        {!choosing ? <div className="pm-ui-account-row">
          <PmIcon name="folder" /><span>{t.destination}<span className="pm-ui-card__hint">{choices.find(choice => choice.value === target)?.label}</span></span>
          <PmButton small onClick={() => setChoosing(true)}>{t.changeLocation}</PmButton>
        </div> : <PmSearchList label={copy ? t.destination : t.moveTarget} searchLabel={t.searchDestination} searchPlaceholder={t.renameField}
          items={choices} value={target} onValueChange={setTarget} onActivate={setTarget} autoFocus
          resultsLabel={t.searchResults} emptyLabel={t.searchEmpty} loadingLabel={t.searching} disabled={busy} />}
      </div>
    </PmDialog>
  )
}

/** The open document's ancestors in the app bar, each one a way to open it (items of the bar's place list). */
export function DocumentBreadcrumb({ compact }: { compact?: boolean }) {
  const t = useTreeMessages()
  const workbench = useWorkbench()
  const open = useWorkbenchState(state => state.document)
  useWorkbenchState(state => state.documentTree)
  useWorkbenchState(state => state.documents)
  const id = workbench.tree.idOf(open)
  const trail = id ? workbench.tree.ancestors(id) : []
  const shown = compact ? trail.slice(-1) : trail
  return <>{shown.map(item => (
    <li key={item.id} className="pmw-appbar__ancestor">
      <button type="button" className="pmw-appbar__place" title={item.title} aria-label={`${t.location}: ${item.title}`} onClick={() => void workbench.tree.openPlace({ document: item.id })}>
        <span className="pmw-appbar__label">{item.title}</span>
      </button>
    </li>
  ))}</>
}

/** The workbench's one toast (what a tree operation did, with Undo). */
export function WorkbenchToast() {
  const t = useTreeMessages()
  const workbench = useWorkbench()
  const toast = useWorkbenchState(state => state.toast)
  return <PmToast toast={toast} closeLabel={t.close} onClose={workbench.tree.closeToast} />
}
