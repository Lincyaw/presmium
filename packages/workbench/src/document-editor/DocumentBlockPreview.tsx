import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { BlockPreviewCommand, ComponentPreview } from '@lincyaw/kernel'
import { isFigureDefinition, readDocumentFigure, resolveBlockStep, resolveBlockSteps, stepVisuals, toBlockPreviewPlaybackCancelled, toBlockPreviewPlaybackRequest, toBlockPreviewPosition } from '@lincyaw/kernel'
import { FigureSvg } from '@lincyaw/viewer/figure'
import { PmButton, PmIconButton, PmIcon, PmSkeleton } from '../components.tsx'
import { FIGURE_MESSAGES } from './figure-messages.ts'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import { prepareDocumentPreview } from '../document-preview.ts'
import { DOCUMENT_EDITOR_MESSAGES } from './messages.ts'
import { BLOCK_PREVIEW_MESSAGES } from './block-preview-messages.ts'
import { documentBlockSection, DocumentStepNarration } from './DocumentStepNarration.tsx'
import { DocumentBlockPlayback } from './block-playback.ts'
import { ComponentPropertiesDialog } from './ComponentPropertiesDialog.tsx'
import { PlaceCommentButton } from './PlaceComment.tsx'
import { COMPONENT_PROPERTY_MESSAGES } from '../component-property-messages.ts'

interface Snapshot { address: string, revision: string, definitionId?: string }
// `preparing`: the server is still building what the preview needs; it is asked again until ready.
interface PreviewState { snapshot?: Snapshot, status: 'idle' | 'loading' | 'preparing' | 'ready' | 'failed', failure?: 'build' | 'display' }
/** A read-only runtime is a custom native block, independent from the document's editable JSON and selection. */
export function DocumentBlockPreview({ blockId, fallback, synced = false, deferRefresh, onEditFigure }: {
  blockId: string, fallback?: ReactNode, synced?: boolean, deferRefresh?: boolean, onEditFigure?(target: { identity: string, blockId: string, stepId: string }): void
}) {
  const workbench = useWorkbench()
  const source = useWorkbenchState(state => state.authoring)
  const directory = useWorkbenchState(state => state.document)
  const documentView = useWorkbenchState(state => state.webView === 'document')
  const dark = useWorkbenchState(state => state.isDark)
  const locale = useWorkbenchState(state => state.locale), t = DOCUMENT_EDITOR_MESSAGES[locale], p = BLOCK_PREVIEW_MESSAGES[locale]
  const navigation = useWorkbenchState(state => state.documentPositionToken)
  const navigationIntent = useWorkbenchState(state => state.documentPositionIntent)
  const block = source?.content?.blocks[blockId]
  const definition = block?.type === 'component' ? source?.content?.definitions[block.definitionId] : undefined
  const sectionId = source?.content && documentBlockSection(source.content, blockId)
  const section = sectionId ? source?.content?.sections[sectionId] : undefined
  const stepIndex = useWorkbenchState(() => sectionId ? workbench.documentStepIndex(sectionId) : 0)
  const stepId = section?.stepOrder[stepIndex]
  const [narrationOpen, setNarrationOpen] = useState(() => Boolean(workbench.editing.pendingField(blockId, source?.identity)
    || source?.identity && stepId && (workbench.production.timingDraft(stepId, 'minimumHoldMs', source.identity, source.reset) || workbench.production.timingDraft(stepId, 'trailingPauseMs', source.identity, source.reset)))), narrationPanel = useId()
  const root = useRef<HTMLElement>(null), viewport = useRef<HTMLDivElement>(null), frame = useRef<HTMLIFrameElement | null>(null)
  const mountFrame = useCallback((element: HTMLIFrameElement | null) => {
    frame.current = element
    element?.toggleAttribute('inert', true)
  }, [])
  const [visible, setVisible] = useState(false), [attempt, setAttempt] = useState(0), [height, setHeight] = useState<number>()
  const [exposed, setExposed] = useState(false)
  const [pageVisible, setPageVisible] = useState(() => document.visibilityState !== 'hidden')
  const [state, setState] = useState<PreviewState>({ status: 'idle' })
  const [properties, setProperties] = useState<{ identity: string, stepId?: string }>()
  const currentState = useRef(state)
  currentState.current = state
  const runtimeGeneration = useRef(0), pauseRuntime = useRef<() => void>(() => {})
  const mismatches = useRef(0)
  const frameReady = useRef(false), [readiness, setReadiness] = useState(0)
  const reportedStep = useRef<string>()
  const reportedNavigation = useRef<string>()
  const editingStep = useRef<string>()
  const playback = useRef<DocumentBlockPlayback>()
  const fail = useCallback((failure: 'build' | 'display' = 'display') => {
    // Retire this child before React removes it. A queued ready/position message
    // cannot restore a failed runtime or adopt its position in the document.
    pauseRuntime.current()
    runtimeGeneration.current++
    frameReady.current = false
    playback.current?.dispose()
    playback.current = undefined
    setState({ status: 'failed', failure })
  }, [])
  useEffect(() => {
    const changed = () => setPageVisible(document.visibilityState !== 'hidden')
    document.addEventListener('visibilitychange', changed)
    changed()
    return () => document.removeEventListener('visibilitychange', changed)
  }, [])
  useEffect(() => {
    const element = viewport.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') { setExposed(true); return }
    // Offscreen frames can fetch ahead, but browsers suspend their animation
    // frames. Their paint/clock handshake must not time out before they are seen.
    const observer = new IntersectionObserver(entries => setExposed(entries.some(entry => entry.isIntersecting)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const [loadedVersion, setLoadedVersion] = useState<string>()
  const [loadedProject, setLoadedProject] = useState(0), [loadedAttempt, setLoadedAttempt] = useState(0)
  // During a turn, the compiled snapshot lacks both new blocks and changes to existing instances.
  const streaming = useWorkbenchState(state => {
    const stream = source?.identity && state.pageStreams?.get(source.identity)
    return Boolean(sectionId && stream && !stream.done && (stream.sectionIds.includes(sectionId) || stream.edited.has(sectionId)))
  })
  // Single-frame diagrams do not need a build. Once saved, animated figures use normal document playback.
  const direct = isFigureDefinition(definition) && (streaming || section?.stepOrder.length === 1)
  const figure = useMemo(() => {
    if (!direct || !source?.content || block?.type !== 'component') return
    const visual = stepVisuals(source.content.steps)(stepId).get(blockId)
    const state = resolveBlockStep(block, definition, visual, stepIndex)
    return state.visible ? readDocumentFigure(state.parameters) : undefined
  }, [direct, source?.content, block, definition, stepId, stepIndex, blockId])
  const template = streaming && block?.type === 'component' ? block.definitionId : undefined
  const enabled = visible && documentView && !direct && (!streaming || !!template)
  useEffect(() => {
    const element = root.current
    if (!element) return
    if (typeof IntersectionObserver === 'undefined') { setVisible(true); return }
    const observer = new IntersectionObserver(entries => setVisible(entries.some(entry => entry.isIntersecting)), { rootMargin: '200px' })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    if (deferRefresh || !enabled || directory === undefined || !source?.version) return
    if (!source.fingerprint) { fail('build'); return }
    let current = true
    const version = source.version
    setState(before => ({ ...before, status: 'loading', failure: undefined }))
    const preparing = () => { if (current) setState(before => (before.status === 'loading' ? { ...before, status: 'preparing' } : before)) }
    void prepareDocumentPreview(workbench.client, { directory, version, fingerprint: source.fingerprint, project: source.projectRevision ?? 0 }, attempt !== loadedAttempt, preparing).then(snapshot => {
      if (!current) return
      setState({ snapshot: { ...snapshot, definitionId: template }, status: 'loading' }); setLoadedVersion(version); setLoadedProject(source.projectRevision ?? 0); setLoadedAttempt(attempt)
    }, () => { if (current) fail('build') })
    return () => { current = false }
  }, [enabled, template, deferRefresh, directory, source?.version, source?.fingerprint, source?.projectRevision, attempt, workbench, fail])
  const address = state.snapshot ? new URL(state.snapshot.address) : undefined
  address?.searchParams.set('presmium-block', blockId)
  if (state.snapshot?.definitionId) address?.searchParams.set('presmium-definition', state.snapshot.definitionId)
  address?.searchParams.set('presmium-appearance', dark ? 'dark' : 'light')
  // A saved version changes only the runtime frame; it never resets the native editor.
  address?.searchParams.set('presmium-block-version', loadedVersion ?? '')
  address?.searchParams.set('presmium-block-refresh', `${loadedProject}:${loadedAttempt}`)
  // Pin the first cursor to this frame's lifetime; playback and step selection keep the same URL.
  const initialStep = useMemo(() => stepId, [address?.href, enabled])
  if (initialStep) address?.searchParams.set('presmium-block-step', initialStep)
  const src = address?.href, origin = address?.origin
  const instance = useMemo<ComponentPreview | undefined>(() => {
    if (!state.snapshot?.definitionId || directory === undefined || !source?.content || !section || block?.type !== 'component') return
    const visuals = stepVisuals(source.content.steps)
    const states = resolveBlockSteps(block, definition, section.stepOrder.map(id => visuals(id).get(blockId)))
    return { type: 'presmium:component-preview', document: directory, blockId, revision: state.snapshot.revision,
      definitionId: block.definitionId, sectionId: section.id, title: section.title, stepIds: section.stepOrder, states, parameters: block.parameters }
  }, [state.snapshot, directory, source?.content, section, block, definition, blockId])
  const command = useCallback((action: 'seek' | 'pause' | 'anchor', at?: 'start' | 'end', token = navigation, anchor?: string) => {
    if (!origin || !state.snapshot || !sectionId || !stepId) return
    const value: BlockPreviewCommand = { type: 'presmium:block-preview-command', action, anchor, document: directory ?? '', blockId, revision: state.snapshot.revision, sectionId, stepId, navigation: token, ...at ? { at } : {} }
    frame.current?.contentWindow?.postMessage(value, origin)
  }, [origin, state.snapshot, directory, blockId, sectionId, stepId, navigation])
  pauseRuntime.current = () => command('pause')
  const pause = useCallback(() => {
    if (sectionId && stepId) {
      editingStep.current = JSON.stringify([sectionId, stepId])
      workbench.pauseDocumentStep(sectionId, stepId)
      reportedStep.current = editingStep.current
      reportedNavigation.current = workbench.getState().documentPositionToken
    }
    command('pause', undefined, reportedNavigation.current); workbench.stopAuditions()
  }, [command, workbench, sectionId, stepId])
  useEffect(() => {
    if (!src || !origin || !enabled || !state.snapshot) return
    const group = new DocumentBlockPlayback({
      activate: stop => workbench.startDocumentPlayback(stop), failure: t.previewFailure,
      current: request => {
        const current = workbench.getState(), document = current.authoring?.content
        return Boolean(current.document === directory && current.authoring?.version === loadedVersion && (current.authoring?.projectRevision ?? 0) === loadedProject && document
          && request.navigation === current.documentPositionToken
          && documentBlockSection(document, blockId) === request.sectionId && document.sections[request.sectionId]?.stepOrder.includes(request.stepId))
      },
      adopt: request => {
        editingStep.current = undefined
        reportedStep.current = JSON.stringify([request.sectionId, request.stepId])
        workbench.observeDocumentStep(request.sectionId, request.stepId)
        return reportedNavigation.current = workbench.getState().documentPositionToken
      },
      post: value => frame.current?.contentWindow?.postMessage(value, origin),
    })
    playback.current = group
    return () => { group.dispose(); if (playback.current === group) playback.current = undefined }
  }, [src, origin, enabled, loadedVersion, loadedProject, state.snapshot?.revision, directory, blockId, workbench, t.previewFailure])
  useEffect(() => {
    if (editingStep.current && sectionId && stepId) editingStep.current = JSON.stringify([sectionId, stepId])
  }, [sectionId, stepId])
  useEffect(() => { reportedStep.current = undefined; reportedNavigation.current = undefined; frameReady.current = false }, [src, enabled])
  useEffect(() => {
    if (!enabled || !frameReady.current || state.status !== 'ready' || !sectionId || !stepId || reportedStep.current === JSON.stringify([sectionId, stepId]) && reportedNavigation.current === navigation) return
    const initial = reportedNavigation.current === undefined
    reportedStep.current = JSON.stringify([sectionId, stepId])
    reportedNavigation.current = navigation
    command(!initial && navigationIntent === 'pause' ? 'pause' : 'seek', 'end')
  }, [state.status, sectionId, stepId, navigation, navigationIntent, command, enabled, src, readiness])
  const target = useWorkbenchState(state => state.documentNavigation)
  const delivered = useRef<string>()
  useEffect(() => {
    if (!enabled || !frameReady.current || state.status !== 'ready' || !sectionId || !stepId) return
    if (target?.block !== blockId || !target.anchor || delivered.current === target.request) return
    delivered.current = target.request
    command('anchor', undefined, navigation, target.anchor)
  }, [enabled, state.status, readiness, sectionId, stepId, target, blockId, command, navigation])
  useEffect(() => { frame.current?.toggleAttribute('inert', !frameReady.current || state.status !== 'ready') }, [readiness, state.status, enabled, src])
  useEffect(() => {
    if (!src || !origin || !enabled || !state.snapshot) return
    const expected = state.snapshot.revision
    const generation = runtimeGeneration.current
    const listener = (event: MessageEvent) => {
      if (generation !== runtimeGeneration.current || event.source !== frame.current?.contentWindow || event.origin !== origin) return
      const value = event.data
      if (!value || !['presmium:block-preview', 'presmium:block-preview-position', 'presmium:block-preview-playback-request', 'presmium:block-preview-playback-cancelled'].includes(value.type) || value.blockId !== blockId || value.document !== directory) return
      if (value.revision !== expected) {
        if (mismatches.current++ < 3) setAttempt(value => value + 1)
        else fail('display')
        return
      }
      const cancelled = toBlockPreviewPlaybackCancelled(value)
      if (cancelled) {
        playback.current?.cancelled(cancelled.request)
        return
      }
      const request = toBlockPreviewPlaybackRequest(value)
      if (request) {
        playback.current?.request(request)
        return
      }
      if (value.type !== 'presmium:block-preview' && value.type !== 'presmium:block-preview-position') return
      if (value.type === 'presmium:block-preview-position') {
        const current = workbench.getState()
        if (current.document !== directory || current.authoring?.version !== loadedVersion || (current.authoring?.projectRevision ?? 0) !== loadedProject) return
        const position = toBlockPreviewPosition(value), document = current.authoring?.content
        if (position && position.navigation === current.documentPositionToken && document
          && documentBlockSection(document, blockId) === position.sectionId && document.sections[position.sectionId]?.stepOrder.includes(position.stepId)) {
          // A position posted just before pause must not replace an active field's target.
          if (frame.current && frame.current.ownerDocument.activeElement === frame.current) editingStep.current = undefined
          if (editingStep.current && editingStep.current !== JSON.stringify([position.sectionId, position.stepId])) return
          reportedStep.current = JSON.stringify([position.sectionId, position.stepId])
          workbench.observeDocumentStep(position.sectionId, position.stepId)
          reportedNavigation.current = workbench.getState().documentPositionToken
          const accepted: BlockPreviewCommand = { type: 'presmium:block-preview-command', action: 'sync', document: directory ?? '', blockId, revision: expected, sectionId: position.sectionId, stepId: position.stepId, navigation: reportedNavigation.current }
          frame.current?.contentWindow?.postMessage(accepted, origin)
        }
        return
      }
      if (instance && value.status === 'ready' && !value.rendered) {
        frame.current?.contentWindow?.postMessage(instance, origin)
        return
      }
      if (typeof value.height === 'number' && Number.isFinite(value.height)) setHeight(Math.max(1, Math.min(value.height, 4096)))
      if (value.status === 'failed') fail('display')
      else if (value.status === 'ready') {
        if (!frameReady.current) { frameReady.current = true; setReadiness(value => value + 1) }
        mismatches.current = 0; setState(before => ({ ...before, status: 'ready' }))
      }
    }
    window.addEventListener('message', listener)
    return () => { window.removeEventListener('message', listener) }
  }, [src, origin, enabled, instance, state.snapshot?.revision, blockId, directory, loadedVersion, loadedProject, workbench, fail])
  useEffect(() => {
    if (!src || !enabled || !exposed || !pageVisible || state.status !== 'loading') return
    const generation = runtimeGeneration.current
    const timeout = setTimeout(() => { if (generation === runtimeGeneration.current && currentState.current.status === 'loading') fail('display') }, 30_000)
    return () => clearTimeout(timeout)
  }, [src, enabled, exposed, pageVisible, state.status, fail])
  const old = !direct && !instance && (source?.dirty || source?.saving || source?.error || source?.restored || loadedVersion !== source?.version || loadedProject !== (source?.projectRevision ?? 0))
  const editableFigure = !synced && source?.identity && stepId && isFigureDefinition(definition) && onEditFigure
  const showHeader = !synced || state.status === 'failed' || old && state.snapshot
  return <section ref={root} className="pm-ui-block-preview" data-block-preview={blockId} data-status={figure ? 'ready' : state.status} data-synced={synced || undefined} contentEditable={false}>
    {showHeader && <header className="pm-ui-block-preview__header">
      {editableFigure && <PmButton small icon="edit" data-edit-figure={blockId}
        onClick={() => { pause(); onEditFigure({ identity: source.identity!, blockId, stepId }) }}>{FIGURE_MESSAGES[locale].edit}</PmButton>}
      {(!editableFigure || state.status === 'failed' || old && state.snapshot) && <span className="pm-ui-block-preview__label" role={state.status === 'failed' ? 'status' : undefined}><PmIcon name="slides" />{state.status === 'failed' ? t.previewFailure : old && state.snapshot ? t.previewPrevious : state.status === 'preparing' ? p.preparing : state.status === 'loading' ? t.previewLoading : t.previewSnapshot}</span>}
      <span className="pm-ui-block-preview__actions">
        {!synced && sectionId && stepId && <PlaceCommentButton blockId={blockId} sectionId={sectionId} stepId={stepId} stepIndex={section ? section.stepOrder.indexOf(stepId) + 1 : 1} onPause={pause} />}
        {!synced && source && block?.type === 'component' && definition && <PmIconButton small icon="sliders" label={COMPONENT_PROPERTY_MESSAGES[locale].properties}
          data-component-properties={blockId} disabled={!source.identity || workbench.client.capabilities?.readOnly} onClick={() => { if (source.identity && !workbench.client.capabilities?.readOnly) { pause(); setProperties({ identity: source.identity, stepId }) } }} />}
        {!synced && workbench.client.capabilities?.narration !== false && <PmIconButton small icon="captions" label={t.stepCaptions} aria-expanded={narrationOpen} aria-controls={narrationOpen ? narrationPanel : undefined} aria-pressed={narrationOpen} disabled={!stepId} onClick={() => {
          pause()
          if (sectionId && stepId) workbench.observeDocumentStep(sectionId, stepId)
          setNarrationOpen(value => !value)
        }} />}
        {!direct && <PmIconButton small icon="refresh" label={state.status === 'failed' ? t.previewRetry : t.previewRefresh} hint={state.status === 'loading' ? t.previewLoading : state.status === 'preparing' ? p.preparing : state.status === 'failed' ? t.previewRetry : t.previewRefresh}
          loading={state.status === 'loading' || state.status === 'preparing'} onClick={() => { pause(); if (!source?.fingerprint) void workbench.retryDocument(); setAttempt(value => value + 1) }} disabled={!enabled && state.status !== 'failed'} />}
      </span></header>}
    <div ref={viewport} className="pm-ui-block-preview__viewport" role="region" aria-label={t.previewTitle} tabIndex={enabled && src ? -1 : 0}
      style={figure ? { height: 'auto' } : height === undefined ? undefined : { '--pm-block-content-height': `${height}px` } as CSSProperties}
      onKeyDownCapture={event => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) event.stopPropagation() }}>
      {figure ? <FigureSvg figure={figure} />
        : enabled && src ? <iframe key={src} ref={mountFrame} className="pm-ui-block-preview__frame" src={src} title={t.previewTitle} sandbox="allow-scripts allow-same-origin" onFocus={() => { editingStep.current = undefined }} /> : fallback}
      {enabled && !src && (state.status === 'loading' || state.status === 'preparing') && <div className="pm-ui-block-preview__pending"><PmSkeleton shape="preview" label={state.status === 'preparing' ? p.preparingDetail : t.previewLoading} /></div>}
      {state.status === 'failed' && <p className="pm-ui-block-preview__pending">{state.failure === 'build' ? p.buildFailure : p.displayFailure}</p>}
    </div>
    {!synced && sectionId && stepId && <DocumentStepNarration blockId={blockId} sectionId={sectionId} stepId={stepId} expanded={narrationOpen} panelId={narrationPanel} onPause={pause} />}
    {properties && <ComponentPropertiesDialog identity={properties.identity} blockId={blockId} stepId={properties.stepId} onClose={() => setProperties(undefined)} />}
  </section>
}
