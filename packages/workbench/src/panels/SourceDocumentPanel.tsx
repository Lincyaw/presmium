import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { MutableRefObject, ReactNode } from 'react'
import { isTouchDevice } from '@blocknote/core'
import { useVirtualKeyboard } from '@blocknote/react'
import { hasRole } from '@lincyaw/kernel'
import { AssetLibrary } from './AssetLibrary.tsx'
import { PmButton, PmIcon, PmNotice, PmSkeleton } from '../components.tsx'
import { useMessages, useTreeMessages, useWindowHost, useWorkbench, useWorkbenchState } from '../context.tsx'
import { DocumentReference, insertSyncedBlock, parseSyncedLink, ReferenceEditorTools, referenceSlashItems, SyncedBlock } from '../document-editor/references.tsx'
import { DocumentEditor } from '../document-editor/DocumentEditor.tsx'
import { DOCUMENT_EDITOR_MESSAGES } from '../document-editor/messages.ts'
import { DocumentBlockFallback } from '../document-editor/DocumentBlockFallback.tsx'
import { DocumentBlockPreview } from '../document-editor/DocumentBlockPreview.tsx'
import { FigureEditorDialog } from '../document-editor/FigureEditorDialog.tsx'
import { insertFigure } from '../document-editor/figure-insertion.ts'
import { FIGURE_MESSAGES } from '../document-editor/figure-messages.ts'
import { nativeEditingCursor } from '../document-editor/selection.ts'
import { hasBlockPreview } from '../document-editor/projection.ts'
import { revealTarget } from '../document-editor/outline.ts'
import type { DocumentNodeViews, NativeDocumentEditor } from '../document-editor/schema.tsx'
import { isAgentChanging } from '../workbench-state.ts'
import { effectiveOf } from '../effective-settings.ts'

function DocumentViewportPublisher() {
  useVirtualKeyboard()
  return null
}

// Even at a horizontal limit, a table can take both axes of a mostly vertical trackpad gesture.
function tableWheelDelta(event: Event): number {
  if (!(event instanceof WheelEvent) || event.defaultPrevented || event.deltaMode !== WheelEvent.DOM_DELTA_PIXEL
    || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !event.deltaX || Math.abs(event.deltaX) >= Math.abs(event.deltaY)
    || !(event.target instanceof Element) || event.target.closest('input,textarea,select,.bn-source-block-popup')) return 0
  const table = event.target.closest('[data-pm-desktop-scroll] .pm-ui-block-editor .tableWrapper')
  return table && table.scrollHeight <= table.clientHeight ? event.deltaY : 0
}

/** Prepares desktop viewport variables while loading; the library's toolbar retains them after mount. */
function DocumentViewportInitialization({ directory, enabled, handoff }: { directory: string, enabled: boolean, handoff: MutableRefObject<((directory: string) => void) | undefined> }) {
  const [pending, setPending] = useState(enabled)
  useLayoutEffect(() => {
    const finish = (source: string) => { if (source === directory) setPending(false) }
    handoff.current = finish
    return () => { if (handoff.current === finish) handoff.current = undefined }
  }, [directory, handoff])
  return pending ? <DocumentViewportPublisher /> : null
}

/** Source editing is available before the first successful runtime compilation. */
export function SourceDocumentPanel({ commentsPortal, onCommentDraftRestore, onOpenComments, after }: { commentsPortal?: HTMLElement | null, onCommentDraftRestore?(): void, onOpenComments?(): void, /** Shown below the page (the references on a narrow screen). */ after?: ReactNode }) {
  const workbench = useWorkbench(), t = useMessages()
  const windowHost = useWindowHost()
  const source = useWorkbenchState(state => state.authoring)
  const activities = useWorkbenchState(state => state.agentActivities)
  const agentActivities = useMemo(() => activities?.filter(activity => activity.document === source?.directory), [activities, source?.directory])
  const sourceAcknowledged = () => {
    const current = workbench.getState().authoring
    return Boolean(current && current.identity === source?.identity && current.reset === source?.reset
      && !current.loading && !current.dirty && !current.saving && !current.error && !current.restored && !current.recovering && !current.composing)
  }
  const positionFailure = useWorkbenchState(state => state.documentPositionFailure)
  const locale = useWorkbenchState(state => state.locale), messages = DOCUMENT_EDITOR_MESSAGES[locale]
  const tt = useTreeMessages()
  const [library, setLibrary] = useState<{ editor: NativeDocumentEditor, anchor: string }>()
  const [figure, setFigure] = useState<{ identity: string, blockId: string, stepId: string }>()
  const targetPicker = useMemo<{ open?: (mode: 'reference' | 'synced') => void }>(() => ({}), [])
  const navigation = useWorkbenchState(state => state.documentNavigation)
  const readOnly = useWorkbenchState(state => state.mode !== 'editing' || workbench.client.capabilities?.readOnly === true || Boolean(state.authoring?.member && !hasRole(state.authoring.member, 'editor')) || Boolean(state.authoring?.loading) || isAgentChanging(state))
  const nodeViews = useMemo<DocumentNodeViews>(() => {
    const effective = effectiveOf(source?.content, source?.inherited)
    return {
      renderBlock: id => {
        const block = effective?.blocks[id]
        if (!block || !effective) return undefined
        const fallback = <DocumentBlockFallback block={block} document={effective} locale={locale} />
        return hasBlockPreview(block, effective.metadata.plugins) ? <DocumentBlockPreview blockId={id} fallback={fallback} deferRefresh={Boolean(figure && figure.identity === source?.identity)} onEditFigure={readOnly ? undefined : setFigure} /> : fallback
      },
      renderReference: (target, label, fallback, replace) => <DocumentReference replace={readOnly ? undefined : replace} document={target.document} section={target.section} block={target.block} label={label} fallback={fallback} />,
      renderEmbed: (id, embed, replace) => <SyncedBlock replace={readOnly ? undefined : replace} id={id} document={embed.document} block={embed.block} />,
      mathEditor: workbench.client.mathEditor,
      reportCopy: success => success ? workbench.tree.toast(messages.blocksCopied) : workbench.tree.toast(messages.copyBlocksFailed, 'danger'),
      slashItems: editor => readOnly ? [] : [
        { title: FIGURE_MESSAGES[locale].name, subtext: FIGURE_MESSAGES[locale].insertHint, group: tt.documents,
          aliases: [...FIGURE_MESSAGES[locale].aliases.split('|'), 'figure', 'diagram'], icon: <PmIcon name="overview" />,
          onItemClick: () => insertFigure(editor, FIGURE_MESSAGES[locale].name) },
        { title: t.assetLibrary, group: tt.documents, aliases: ['assets', 'media'], icon: <PmIcon name="folder" />,
          onItemClick: () => setLibrary({ editor, anchor: editor.getTextCursorPosition().block.id }) },
        ...referenceSlashItems(editor, tt, tt.documents, workbench, mode => targetPicker.open?.(mode)),
      ],
      ...workbench.tree.available ? {
        editorChildren: editor => readOnly ? null : <ReferenceEditorTools editor={editor} picker={targetPicker} />,
        pasteText: (text, editor) => {
          const source = parseSyncedLink(text)
          if (!source || readOnly) return false
          insertSyncedBlock(editor, source)
          return true
        },
        copySyncedLink: link => { void navigator.clipboard.writeText(link).then(() => workbench.tree.toast(tt.linkCopied), () => workbench.tree.toast(tt.copyFailed, 'danger')) },
      } : {},
    }
  }, [source?.content, source?.inherited, source?.identity, figure, locale, workbench, workbench.client.mathEditor, workbench.tree.available, readOnly, t, tt, targetPicker])
  const container = useRef<HTMLElement>(null)
  const viewportInitialization = useRef<(directory: string) => void>()
  const consumedNavigation = useRef<string>()
  const bodyEditor = useRef<NativeDocumentEditor>()
  const editingPosition = useRef<{ nativeBlockId: string, sectionId: string, position: number, editor: NativeDocumentEditor, identity: string, reset: number | undefined }>()
  const cancelReading = useRef<() => void>()
  useEffect(() => {
    const element = container.current
    if (element && source?.identity && source.content) return workbench.editing.attachViewport(element, source.identity)
  }, [workbench, source?.identity, Boolean(source?.content)])
  // The editor applies `readOnly` while committing, so it is editable by the time this runs.
  useEffect(() => { if (!readOnly) workbench.editing.editorEditable() }, [workbench, readOnly])
  useEffect(() => {
    if (!windowHost || readOnly || !source?.identity || !source.content || source.error || source.restored) return
    const editor = bodyEditor.current
    if (!editor) return
    const frame = requestAnimationFrame(() => {
      const current = workbench.getState().authoring
      if (current?.identity !== source.identity || current?.reset !== source.reset || current?.loading || bodyEditor.current !== editor) return
      const view = editor.prosemirrorView
      if (!view.isDestroyed && editor.isEditable && view.dom.isContentEditable && view.dom.getClientRects().length) windowHost.editorReady()
    })
    return () => cancelAnimationFrame(frame)
  }, [workbench, windowHost, readOnly, source?.identity, source?.reset, source?.error, source?.restored, Boolean(source?.content)])
  useEffect(() => {
    if (!navigation) return
    const request = JSON.stringify([source?.identity, navigation.request])
    if (consumedNavigation.current === request) return
    const heading = container.current?.querySelector(`[data-document-section="${CSS.escape(navigation.section)}"]`)
    const block = navigation.block ? source?.content?.blocks[navigation.block] : undefined
    const text = block?.type === 'text' ? block.content[0] : undefined
    const nativeId = text?.type === 'list' ? text.children[0]?.id : text?.id ?? navigation.block
    const preview = navigation.block && container.current?.querySelector(`[data-block-preview="${CSS.escape(navigation.block)}"]`)
    const native = nativeId && container.current?.querySelector(`[data-id="${CSS.escape(nativeId)}"]`)
    const query = navigation.query?.toLowerCase()
    const match = query && block?.type === 'text' && block.content.flatMap(node => node.type === 'list' ? node.children.map(item => item.id) : [node.id])
      .map(id => container.current?.querySelector(`[data-id="${CSS.escape(id)}"]`))
      .find(element => element?.textContent?.toLowerCase().includes(query))
    const target = match || preview || native || heading
    if (target) {
      consumedNavigation.current = request
      if (bodyEditor.current) revealTarget(bodyEditor.current, target)
      requestAnimationFrame(() => {
        if (target.isConnected && consumedNavigation.current === request) target.scrollIntoView({ block: navigation.block ? 'center' : 'start' })
      })
      if (navigation.block) target.querySelector<HTMLElement>('[data-component-properties]')?.focus({ preventScroll: true })
    }
  }, [navigation, source?.identity, source?.reset])
  useEffect(() => {
    const element = container.current
    if (!element || !source?.content) return
    let frame: number | undefined
    const measure = () => ({ top: element.scrollTop, width: element.clientWidth, height: element.clientHeight, extent: element.scrollHeight })
    type Viewport = ReturnType<typeof measure>
    const sameGeometry = (a: Viewport, b: Viewport) => a.width === b.width && a.height === b.height && a.extent === b.extent
    let baseline = measure(), reading: { generation: string, viewport: Viewport, tableDelta: number } | undefined
    const cancel = () => { reading = undefined }
    cancelReading.current = cancel
    const read = () => {
      frame = undefined
      const gesture = reading
      cancel()
      if (!gesture || !element.clientHeight) return
      const viewport = measure(), state = workbench.getState()
      if (gesture.generation !== state.documentPositionToken || !sameGeometry(gesture.viewport, viewport) || gesture.viewport.top !== viewport.top) return
      // Keep native scrolling passive. A document scroll replaces the queued delta before this frame.
      if (gesture.tableDelta) {
        element.scrollBy({ top: gesture.tableDelta, behavior: 'instant' })
        // The next wheel event can arrive before this movement's scroll event.
        baseline = { ...viewport, top: element.scrollTop }
      }
      if (!state.authoring?.loading && !isAgentChanging(state)) {
        const field = workbench.editing.focusedField(), root = field?.editor.prosemirrorView.dom.getRootNode()
        if (field && root instanceof ShadowRoot && element.contains(root.host)) {
          try {
            const point = field.editor.prosemirrorView.coordsAtPos(field.editor.prosemirrorState.selection.head), bounds = element.getBoundingClientRect()
            if (![point.left, point.right, point.top, point.bottom].every(Number.isFinite)) return
            const step = state.authoring?.content?.steps[field.stepId]
            if (step && point.bottom >= bounds.top && point.top <= bounds.bottom && point.right >= bounds.left && point.left <= bounds.right) {
              workbench.observeDocumentStep(step.sectionId, field.stepId)
              return
            }
          } catch { return }
        }
      }
      const editor = bodyEditor.current
      if (editor?.prosemirrorView.isDestroyed) return
      if (editor?.isFocused() && !state.authoring?.loading && !isAgentChanging(state)) {
        const current = editingPosition.current, source = state.authoring
        if (!source || !current || current.editor !== editor || current.identity !== source.identity || current.reset !== source.reset) return
        try {
          const cursor = nativeEditingCursor(editor)
          if (!cursor || cursor.nativeBlockId !== current.nativeBlockId || cursor.position !== current.position) return
          const node = cursor.objectSelected ? editor.prosemirrorView.nodeDOM(cursor.position) : undefined
          const point = node instanceof Element ? node.getBoundingClientRect() : editor.prosemirrorView.coordsAtPos(cursor.position), bounds = element.getBoundingClientRect()
          if (![point.left, point.right, point.top, point.bottom].every(Number.isFinite)) return
          if (point.bottom >= bounds.top && point.top <= bounds.bottom && point.right >= bounds.left && point.left <= bounds.right) {
            workbench.observeDocumentSection(current.sectionId)
            return
          }
        } catch { return }
      }
      const headings = [...element.querySelectorAll<HTMLElement>('[data-document-section]')]
      const band = element.getBoundingClientRect().top + element.clientHeight * 0.05
      let current = headings[0]
      for (const heading of headings) if (heading.getBoundingClientRect().top <= band) current = heading
      if (element.scrollTop > 0 && element.scrollTop + element.clientHeight >= element.scrollHeight - 1) current = headings.at(-1)
      if (current?.dataset.documentSection) workbench.observeDocumentSection(current.dataset.documentSection)
    }
    const queue = (viewport: Viewport, tableDelta = 0) => {
      const generation = workbench.getState().documentPositionToken
      if (tableDelta && reading?.generation === generation) tableDelta += reading.tableDelta
      reading = { generation, viewport, tableDelta }
      if (frame === undefined) frame = requestAnimationFrame(read)
    }
    const scroll = (event: Event) => {
      const viewport = measure(), previous = baseline
      baseline = viewport
      if (workbench.editing.consumeReturnScroll(element)) { cancel(); return }
      // Native scroll chaining from an iframe has no parent wheel event.
      if (!event.isTrusted) return
      if (!sameGeometry(previous, viewport)) { cancel(); return }
      if (viewport.top === previous.top) return
      workbench.editing.interact()
      queue(viewport)
    }
    const interact = (event: Event) => {
      if (!event.isTrusted) return
      workbench.editing.interact()
      const previous = baseline
      baseline = measure()
      queue(baseline, previous.top === baseline.top ? tableWheelDelta(event) : 0)
    }
    const keys = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || !['PageDown', 'PageUp', 'Home', 'End'].includes(event.key)) return
      const target = event.target instanceof Element ? event.target : undefined
      if (target?.closest('input, textarea, select, [data-narration-editor]')) return
      if (['Home', 'End'].includes(event.key) && target instanceof HTMLElement && target.isContentEditable && !event.ctrlKey && !event.metaKey) return
      interact(event)
    }
    const pointer = () => { cancel(); workbench.editing.interact() }
    element.addEventListener('scroll', scroll, { passive: true })
    element.addEventListener('wheel', interact, { passive: true })
    element.addEventListener('touchmove', interact, { passive: true })
    element.addEventListener('pointerdown', pointer, true)
    element.addEventListener('focusin', cancel, true)
    element.addEventListener('keydown', keys)
    const resize = new ResizeObserver(() => { baseline = measure(); cancel() }); resize.observe(element)
    const sheet = element.querySelector('.pmw-source-document__sheet')
    if (sheet) resize.observe(sheet)
    return () => {
      if (cancelReading.current === cancel) cancelReading.current = undefined
      element.removeEventListener('scroll', scroll); element.removeEventListener('wheel', interact); element.removeEventListener('touchmove', interact)
      element.removeEventListener('pointerdown', pointer, true); element.removeEventListener('focusin', cancel, true); element.removeEventListener('keydown', keys)
      resize.disconnect(); if (frame !== undefined) cancelAnimationFrame(frame)
    }
  }, [workbench, navigation, source?.identity, source?.reset, Boolean(source?.content)])
  const error = !source?.content || !source.error ? undefined
    : source.error === 'document-version-changed' || source.error === 'document-identity-changed' ? messages.conflict
    : source.dirty || source.restored ? messages.saveFailure : messages.refreshFailed
  const unavailable = source?.error === 'workspace-file-irregular' ? messages.linkedDocument
    : source?.error === 'workspace-file-missing' ? messages.missingDocument
    : source?.error === 'document-invalid' && source.issues.length ? messages.invalidDocument : messages.unavailable
  return <section ref={container} className="pmw-source-document pm-ui-scroll" aria-label={t.documentEditor} aria-busy={source?.loading || undefined}>
    {figure && figure.identity === source?.identity && <FigureEditorDialog {...figure} readOnly={readOnly} onClose={() => setFigure(undefined)} />}
    {library && library.editor === bodyEditor.current && source?.identity && source.content && !readOnly &&
      <AssetLibrary key={source.identity} identity={source.identity} directory={source.directory} content={source.content} {...library} onClose={() => setLibrary(undefined)} />}
    {source && !isTouchDevice() && (source.loading || source.content) && <DocumentViewportInitialization key={source.directory} directory={source.directory} enabled={source.loading && !source.content} handoff={viewportInitialization} />}
    {Boolean(positionFailure || source?.restored || error) && <div className="pmw-source-document__notices">
      {positionFailure && <PmNotice tone="warn">{t.documentPositionRemoved}</PmNotice>}
      {source?.restored && !error && <PmNotice tone="accent" action={<><PmButton small onClick={() => void workbench.retryDocument()}>{t.retry}</PmButton><PmButton small onClick={() => void workbench.discardDocument()}>{t.narrationDiscard}</PmButton></>}>{messages.restored}</PmNotice>}
      {error && <PmNotice tone="danger" action={<><PmButton small onClick={() => void workbench.retryDocument()}>{t.retry}</PmButton>{source?.dirty && <PmButton small onClick={() => void workbench.discardDocument()}>{t.narrationDiscard}</PmButton>}</>}>{error}</PmNotice>}
    </div>}
    {/* Information without an action scrolls with the page rather than staying over the text. */}
    {source?.storageFailure && <div className="pmw-source-document__diagnostics"><PmNotice tone="warn">{t.narrationRecoveryUnavailable}</PmNotice></div>}
    {source?.issues.length ? <div className="pmw-source-document__diagnostics"><PmNotice tone="warn"><details><summary>{messages.diagnostics(source.issues.length)}</summary><ul>{source.issues.map((issue, index) => <li key={`${issue.path}:${index}`}><code>{issue.path}</code> {issue.message}</li>)}</ul></details></PmNotice></div> : null}
    {!source?.content || !source.identity ? source?.loading
      ? <div className="pmw-source-document__sheet pmw-source-document__sheet--loading"><PmSkeleton label={messages.loading} /></div>
      : <PmNotice tone="warn" action={<PmButton small onClick={() => void workbench.retryDocument()}>{t.retry}</PmButton>}>{unavailable}</PmNotice> : <div className="pmw-source-document__sheet">
      <DocumentEditor agentActivities={agentActivities} acknowledged={sourceAcknowledged()} getDocumentAcknowledged={sourceAcknowledged} onCommentDraftRestore={onCommentDraftRestore} onOpenComments={onOpenComments} commentDrafts={workbench.documentCommentDrafts(source.identity)} identity={source.identity} document={source.content} inherited={source.inherited} version={source.version} member={source.member} getDocument={() => workbench.getDocument(source.identity)}
        getDocumentVersion={() => { const current = workbench.getState().authoring; return current && current.identity === source.identity && current.reset === source.reset ? current.version : undefined }} reset={source.reset} locale={locale} readOnly={readOnly}
        uploadImage={(file, signal) => workbench.importDocumentImage(file, source.identity!, signal)}
        getPositionToken={() => workbench.getState().documentPositionToken}
        onSectionLink={sectionId => {
          const doc = workbench.getDocument(source.identity)
          if (!doc || !source.identity) return false
          if (doc.sections[sectionId]) {
            workbench.goToSection(sectionId)
            return true
          }
          for (const block of Object.values(doc.blocks)) {
            if (block.type !== 'component') continue
            const fallback = doc.definitions[block.definitionId]?.data?.fallback
            if (declaresAnchor(fallback, sectionId)) {
              workbench.revealDocumentComponent(block.id, source.identity, sectionId)
              return true
            }
          }
          return false
        }}
        onRelativeLink={href => void workbench.tree.openRelativeLink(source.directory, href)}
        resolveAssetURL={async location => {
          if (/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(location)) return location
          const asset = Object.values((workbench.getDocument(source.identity) ?? source.content)?.assets ?? {}).find(asset => asset.location === location)
          return asset ? workbench.client.documentAssetURL(source.directory, asset.id) : location
        }}
        nodeViews={nodeViews}
        commentsPortal={commentsPortal} onChange={document => workbench.recordDocument(document)} onReady={(editor, commands) => {
          bodyEditor.current = editor
          editingPosition.current = undefined
          workbench.editing.attachEditor(editor, commands, { identity: source.identity!, reset: source.reset })
          const current = workbench.getState().authoring
          if (editor && current?.directory === source.directory && current.identity === source.identity && current.reset === source.reset) viewportInitialization.current?.(source.directory)
        }}
        onEditingPosition={(position, editor) => {
          const state = workbench.getState(), current = state.authoring
          if (!current?.identity || current.loading || isAgentChanging(state) || editor !== bodyEditor.current || !editor.isFocused() || current.identity !== source.identity || current.reset !== source.reset) return
          cancelReading.current?.()
          editingPosition.current = { ...position, editor, identity: current.identity, reset: current.reset }
          workbench.observeDocumentSection(position.sectionId)
        }}
        onComposition={composing => workbench.documentComposition(composing, 'body', source.identity)} onError={() => workbench.documentError(new Error(messages.adapterError))} />
    </div>}
    {source?.content && after}
  </section>
}

function declaresAnchor(value: unknown, anchor: string): boolean {
  if (!value || typeof value !== 'object') return false
  const node = value as Record<string, unknown>
  return node.identifier === anchor || node.label === anchor || node.html_id === anchor
    || Array.isArray(node.children) && node.children.some(child => declaresAnchor(child, anchor))
}
