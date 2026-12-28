import { useContext, useEffect, useReducer, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { designLength } from '@lincyaw/design'
import { FIGURE_RESEARCH, FIGURE_SHAPES, FIGURE_SYMBOLS, isRecord, randomUUID } from '@lincyaw/kernel'
import type { FigureNode, FigureParameters } from '@lincyaw/kernel'
import { useContainerLayout } from '../container-layout.ts'
import {
  PmBadge, PmButton, PmDialogActionsContext, PmEmpty, PmIconButton, PmMenu, PmModalLayer, PmNotice, PmPanelHeader, PmPopover,
  PmSkeleton, PmSplitGroup, PmSplitHandle, PmSplitPanel, PmToolbar, PmToolbarButton, PmTooltip,
} from '../components.tsx'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import { FigureSession } from './figure-session.ts'
import type { FigureTarget } from './figure-session.ts'
import { placeNode, shapeIcons, withNode, withoutSelection } from './figure-objects.ts'
import type { ChangeFigure, FigureSelection } from './figure-objects.ts'
import { FIGURE_MESSAGES } from './figure-messages.ts'
import { FigureCanvas } from './FigureCanvas.tsx'
import { FigureInspector } from './FigureInspector.tsx'
import { FigureNavigation } from './FigureNavigation.tsx'

const zoomLevels = [50, 75, 100, 125, 150, 200, 300]

// A saved figure can restrict its node types. Leave that contract and its custom fields intact.
function availableShapes(schema: unknown) {
  let field = schema
  for (const key of ['properties', 'nodes', 'additionalProperties', 'properties', 'type', 'enum']) {
    if (!isRecord(field)) return FIGURE_SHAPES
    field = field[key]
  }
  const allowed = field
  return Array.isArray(allowed) ? FIGURE_SHAPES.filter(type => allowed.includes(type)) : FIGURE_SHAPES
}

function firstNode(figure: FigureParameters): FigureSelection | undefined {
  const id = Object.keys(figure.nodes)[0]
  return id ? { kind: 'node', id } : undefined
}

export function FigureEditorDialog({ identity, blockId, stepId, readOnly, onClose }: FigureTarget & { readOnly: boolean, onClose(): void }) {
  const workbench = useWorkbench(), source = useWorkbenchState(state => state.authoring)
  const t = FIGURE_MESSAGES[useWorkbenchState(state => state.locale)]
  const [session, setSession] = useState<FigureSession>(), [unavailable, setUnavailable] = useState(false)
  const [selection, setSelection] = useState<FigureSelection>(), [text, setText] = useState<string>()
  const [connecting, setConnecting] = useState(false), [dragging, setDragging] = useState(false)
  const [zoom, setZoom] = useState(100)
  const [closing, setClosing] = useState(false)
  const editorRef = useRef<HTMLDivElement>(null)
  const selectedRef = useRef<HTMLDivElement>(null)
  const layout = useContainerLayout()
  const hostActions = useContext(PmDialogActionsContext)
  const [help, setHelp] = useState(false), [navigation, setNavigation] = useState(false)
  const labelRef = useRef<HTMLTextAreaElement>(null)
  const [, refresh] = useReducer(n => n + 1, 0)
  const [attempt, retry] = useReducer(n => n + 1, 0)

  useEffect(() => workbench.deferDocumentLists(identity), [workbench, identity])
  useEffect(() => {
    const controller = new AbortController()
    setUnavailable(false)
    void workbench.flushPendingEdits(controller.signal).then(() => {
      if (controller.signal.aborted) return
      const editor = new FigureSession(workbench, { identity, blockId, stepId }, refresh, controller.signal)
      setSession(editor)
      setSelection(firstNode(editor.current.figure))
    }).catch(() => { if (!controller.signal.aborted) setUnavailable(true) })
    return () => controller.abort()
  }, [identity, blockId, stepId, workbench, attempt])

  useEffect(() => {
    if (!session?.pending) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [session?.pending])

  const back = <PmIconButton icon="arrow-left" label={t.back} onClick={onClose} />
  if (!session) return <PmModalLayer open className="pmw-figure__panel" density="compact" label={t.edit} onClose={onClose}>
    <PmPanelHeader variant="workspace" title={t.edit} leading={back} actions={hostActions} />
    {unavailable ? <PmNotice tone="warn" action={<PmButton onClick={retry}>{t.retry}</PmButton>}>{t.unavailable}</PmNotice> : <PmSkeleton shape="preview" label={t.loading} />}
  </PmModalLayer>

  const { current, revision, status } = session
  const block = source?.content?.blocks[blockId]
  const definition = block?.type === 'component' ? source?.content?.definitions[block.definitionId] : undefined
  const shapes = availableShapes(definition?.parameterSchema)
  const research = FIGURE_RESEARCH.filter(type => shapes.includes(type))
  const symbols = FIGURE_SYMBOLS.filter(type => shapes.includes(type) && !research.some(item => item === type))
  const buttons = shapes.filter(type => !FIGURE_SYMBOLS.some(symbol => type === symbol))
  const stale = status === 'changed' || status !== 'saving' && (revision.version !== source?.version || revision.fingerprint !== source.fingerprint)
  const disabled = stale || readOnly || closing || status === 'failure'
  const edit: ChangeFigure = update => { if (!disabled) session.edit(update) }
  const node = selection?.kind === 'node' ? current.figure.nodes[selection.id] : undefined
  const selected = selection && (node || selection.kind === 'edge' && current.figure.edges[selection.id]) ? selection : undefined
  const figure = node && selected && text !== undefined ? withNode(current.figure, selected.id, { label: text }) : current.figure
  const select = (next?: FigureSelection) => {
    if (connecting && selected && node && next?.kind === 'node' && selected.id !== next.id) {
      const id = randomUUID(), to = next.id
      edit(value => ({ ...value, edges: { ...value.edges, [id]: { from: selected.id, to } } }))
      next = { kind: 'edge', id }
    }
    setConnecting(false)
    setSelection(next)
    setText(undefined)
  }
  const add = (type: FigureNode['type'], original?: FigureNode) => {
    const id = randomUUID()
    const upright = type === 'person' || type === 'seat'
    const item = original ?? { type, label: t.shapes[type], x: 480, y: 216, width: upright ? 110 : type === 'bar' ? 220 : 176, height: upright ? 120 : type === 'text' || type === 'bar' ? 56 : 96 }
    edit(value => withNodeAdded(value, id, placeNode(value.nodes, item, Boolean(original))))
    setConnecting(false)
    setSelection({ kind: 'node', id })
  }
  const remove = () => {
    if (!selected) return
    edit(value => withoutSelection(value, selected))
    select()
  }
  const history = (direction: 'undo' | 'redo') => {
    if (disabled || dragging) return
    session.history(direction)
    setText(undefined)
    setConnecting(false)
  }
  const key = (event: KeyboardEvent) => {
    if (event.defaultPrevented || disabled || dragging || event.nativeEvent.isComposing || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return
    const command = event.metaKey || event.ctrlKey
    if (command && event.key.toLowerCase() === 'z') history(event.shiftKey ? 'redo' : 'undo')
    else if (command && event.key.toLowerCase() === 'y') history('redo')
    else if (command && event.key.toLowerCase() === 'd' && node) add(node.type, node)
    else if (event.key === 'Delete' || event.key === 'Backspace') remove()
    else return
    event.preventDefault()
    event.stopPropagation()
  }
  const close = async () => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    if (session.pending) {
      if (disabled) return
      setClosing(true)
      await session.save()
      setClosing(false)
      if (session.pending) return
    }
    onClose()
  }
  const locked = disabled || dragging
  const busy = closing || dragging || disabled && session.pending
  const at = session.pictures.indexOf(current)
  const chooseStep = (index: number) => {
    const picture = session.pictures[index]
    if (locked || !picture) return
    session.select(picture)
    setNavigation(false)
    setConnecting(false)
    setText(undefined)
    if (!selected || !(selected.kind === 'node' ? picture.figure.nodes : picture.figure.edges)[selected.id]) setSelection(firstNode(picture.figure))
  }
  const navigator = <FigureNavigation session={session} figure={figure} t={t} selection={selected} connecting={connecting}
    locked={locked} popover={!layout.roomy} chooseStep={chooseStep} select={next => { select(next); setNavigation(false) }} />
  const scale = zoomLevels.indexOf(zoom)
  const tight = layout.narrow
  const stacked = tight && !layout.figureLandscape
  const stepCount = source?.content?.sections[session.sectionId]?.stepOrder.length ?? session.pictures.length
  const stepPosition = t.place(current.index + 1, stepCount)
  return <PmModalLayer open className="pmw-figure__panel" density="compact" label={t.edit} busy={busy}
    onOpenAutoFocus={event => { event.preventDefault(); editorRef.current?.focus({ preventScroll: true }) }}
    onClose={() => { if (connecting) setConnecting(false); else void close() }}>
    <div className="pmw-figure" ref={editorRef} tabIndex={-1} onKeyDown={key}>
      <PmPanelHeader variant="workspace" title={t.edit} meta={!tight && figure.title}
        leading={tight ? undefined : <PmIconButton icon="arrow-left" label={t.back} disabled={busy} onClick={() => void close()} />}
        actions={<>
          {hostActions}
          <span role="status">{!stale && (status === 'saving' || status === 'saved') &&
            <PmBadge tone={status === 'saved' ? 'ok' : 'accent'}>{t[status]}</PmBadge>}</span>
          <PmToolbar label={t.edit}>
            <PmToolbarButton asChild><PmIconButton icon="undo" label={t.undo} shortcut="Ctrl+Z" disabled={locked || !current.undo.length} onClick={() => history('undo')} /></PmToolbarButton>
            <PmToolbarButton asChild><PmIconButton icon="redo" label={t.redo} shortcut="Ctrl+Shift+Z" disabled={locked || !current.redo.length} onClick={() => history('redo')} /></PmToolbarButton>
          </PmToolbar>
          {!tight && <PmPopover label={t.helpTitle} open={help} onOpenChange={setHelp} trigger={<PmIconButton icon="help" label={t.helpTitle} />}>
            <div className="pmw-figure__tips"><strong>{t.helpTitle}</strong><span>{t.help}</span><span>{t.guide}</span><span>{t.linkHelp}</span></div>
          </PmPopover>}
          {tight && <PmButton variant="primary" loading={closing} disabled={busy} onClick={() => void close()}>{t.done}</PmButton>}
        </>} />
      {(stale || status === 'failure' || readOnly) && <PmNotice tone="warn" action={<>
        {status === 'failure' && !stale && !readOnly && <PmButton small onClick={() => void session.save()}>{t.retry}</PmButton>}
        {session.pending && status !== 'saving' && <PmButton small onClick={onClose}>{t.discard}</PmButton>}
      </>}>{stale ? t.changed : status === 'failure' ? t.failure : t.unavailable}</PmNotice>}
      <div ref={layout.ref} className="pmw-figure__workspace" data-narrow={tight || undefined} data-stacked={stacked || undefined}>
        {layout.measured && <PmSplitGroup orientation={stacked ? 'vertical' : 'horizontal'} className="pmw-figure__panes">
          {layout.roomy && <PmSplitPanel id="figure-library" defaultSize={designLength('--pm-navigation-width')} minSize={designLength('--pm-menu-min-width')} maxSize="28%">
            {navigator}
          </PmSplitPanel>}
          {layout.roomy && <PmSplitHandle label={t.resizeNavigation} />}
          <PmSplitPanel id="figure-visual" minSize={stacked ? '35%' : tight ? '50%' : designLength('--pm-canvas-min-width') - designLength('--pm-split-handle-size')} defaultSize={stacked ? '46%' : undefined}>
            <div className="pmw-figure__tool-row">
              <PmToolbar label={t.tools} className="pmw-figure__tools">
                {!layout.roomy && <PmPopover label={t.navigation} placement="below-start" open={navigation} onOpenChange={setNavigation}
                  trigger={<PmToolbarButton asChild><PmIconButton icon="steps" label={t.navigation} aria-pressed={navigation} /></PmToolbarButton>}>
                  <div className="pmw-figure__picker">{navigator}</div>
                </PmPopover>}
                {layout.roomy && <><PmToolbarButton asChild><PmIconButton icon="select" label={t.select} aria-pressed={!connecting} disabled={locked} onClick={() => setConnecting(false)} /></PmToolbarButton>
                  <span className="pm-ui-toolbar__separator" aria-hidden="true" /></>}
                {buttons.map(type => <PmToolbarButton asChild key={type}>
                  <PmIconButton icon={shapeIcons[type]} label={t.insert[type]} disabled={locked} onClick={() => add(type)} />
                </PmToolbarButton>)}
                {([{ label: t.symbols, icon: 'shapes', items: symbols }, { label: t.research, icon: 'tasks', items: research }] as const).map(group => group.items.length > 0 &&
                  <PmMenu key={group.icon} label={group.label} icon={group.icon} toolbarItem
                    items={group.items.map(id => ({ id, label: t.insert[id], icon: shapeIcons[id], disabled: locked }))}
                    onSelect={id => add(id as FigureNode['type'])} />)}
                {layout.roomy && <span className="pm-ui-toolbar__separator" aria-hidden="true" />}
                <PmToolbarButton asChild><PmIconButton icon="connector" aria-pressed={connecting} label={connecting ? t.cancel : t.connect}
                  hint={connecting ? t.target : t.linkHelp} disabled={locked || !node || Object.keys(figure.nodes).length < 2} onClick={() => setConnecting(!connecting)} /></PmToolbarButton>
              </PmToolbar>
              {!tight && <span className="pmw-figure__truncate pmw-figure__hint">{t.scope}</span>}
            </div>
            {connecting && <PmNotice tone="accent">{t.target}</PmNotice>}
            <FigureCanvas zoom={zoom} figure={figure} selection={selected} selectedRef={selectedRef} t={t} edit={edit} select={select} onDrag={setDragging} connecting={connecting}
              disabled={disabled} rename={() => { labelRef.current?.focus(); labelRef.current?.select() }} />
            <div className="pmw-figure__bar">
              <PmToolbar label={t.steps}>
                <PmToolbarButton asChild><PmIconButton icon="chevron-left" label={t.previous} disabled={locked || at === 0} onClick={() => chooseStep(at - 1)} /></PmToolbarButton>
                <span className="pmw-figure__place" title={stepPosition}>{tight ? `${current.index + 1} / ${stepCount}` : stepPosition}</span>
                <PmToolbarButton asChild><PmIconButton icon="chevron-right" label={t.next} disabled={locked || at + 1 === session.pictures.length} onClick={() => chooseStep(at + 1)} /></PmToolbarButton>
              </PmToolbar>
              <span className="pmw-figure__truncate pmw-figure__hint" title={current.title}>{current.title}</span>
              <PmToolbar label={t.zoom}>
                <PmToolbarButton asChild><PmIconButton icon="minus" label={t.zoomOut} disabled={dragging || scale === 0} onClick={() => setZoom(zoomLevels[scale - 1]!)} /></PmToolbarButton>
                {tight ? <PmTooltip label={t.fit}><PmToolbarButton asChild><PmButton variant="text" aria-label={t.fit}
                  disabled={dragging} onClick={() => setZoom(100)}>{zoom}%</PmButton></PmToolbarButton></PmTooltip>
                  : <output className="pm-ui-timeline__scale">{zoom}%</output>}
                <PmToolbarButton asChild><PmIconButton icon="plus" label={t.zoomIn} disabled={dragging || scale + 1 === zoomLevels.length} onClick={() => setZoom(zoomLevels[scale + 1]!)} /></PmToolbarButton>
                {!tight && <PmToolbarButton asChild><PmIconButton icon="fit" label={t.fit} disabled={dragging} onClick={() => setZoom(100)} /></PmToolbarButton>}
              </PmToolbar>
            </div>
          </PmSplitPanel>
          <PmSplitHandle label={t.resizeProperties} />
          <PmSplitPanel id="figure-properties" minSize={stacked ? '22%' : designLength('--pm-aside-width')}
            defaultSize={stacked ? '54%' : layout.roomy ? '24%' : designLength('--pm-aside-width')} maxSize={stacked ? '65%' : tight ? '50%' : '43%'}>
            <PmPanelHeader title={t.properties} meta={node ? t.shapes[node.type] : selected && t.line}
              actions={<PmToolbar label={t.object}>
                <PmToolbarButton asChild><PmIconButton icon="copy" label={t.copy} shortcut="Ctrl+D" disabled={locked || !node} onClick={() => node && add(node.type, node)} /></PmToolbarButton>
                <PmToolbarButton asChild><PmIconButton icon="trash" label={t.remove} shortcut="Delete" disabled={locked || !selected} onClick={remove} /></PmToolbarButton>
              </PmToolbar>} />
            <div className="pmw-figure__sidebar">
              <fieldset className="pmw-figure__inspector" disabled={locked} aria-label={t.object} onKeyDown={event => {
                if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
                if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
                  event.preventDefault()
                  selectedRef.current?.focus({ preventScroll: true })
                }
              }}>
                {selected ? <FigureInspector shapes={shapes} key={current.id + ':' + selected.kind + ':' + selected.id} figure={figure} selection={selected} edit={edit} t={t} labelRef={labelRef} previewText={setText} />
                  : <PmEmpty icon="select" title={t.choose}>{t.selectHelp}</PmEmpty>}
              </fieldset>
            </div>
          </PmSplitPanel>
        </PmSplitGroup>}
      </div>
    </div>
  </PmModalLayer>
}

function withNodeAdded(figure: FigureParameters, id: string, node: FigureNode) {
  return { ...figure, nodes: { ...figure.nodes, [id]: node } }
}
