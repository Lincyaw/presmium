import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { FIGURE_SHAPES, randomUUID } from '@lincyaw/kernel'
import type { FigureNode, FigureParameters } from '@lincyaw/kernel'
import { FigureSvg } from '@lincyaw/viewer/figure'
import { PmBadge, PmButton, PmCard, PmDialog, PmIcon, PmIconButton, PmNotice, PmSelect, PmSkeleton } from '../components.tsx'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import { FigureSession } from './figure-session.ts'
import type { FigureTarget } from './figure-session.ts'
import { placeNode, withNode, withoutSelection } from './figure-objects.ts'
import type { ChangeFigure, FigureSelection } from './figure-objects.ts'
import { FIGURE_MESSAGES } from './figure-messages.ts'
import { FigureCanvas } from './FigureCanvas.tsx'
import { FigureInspector } from './FigureInspector.tsx'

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
  const stepsRef = useRef<HTMLDivElement>(null)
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

  useLayoutEffect(() => {
    const strip = stepsRef.current, current = strip?.querySelector('[aria-current="step"]')
    if (!strip || !current) return
    const view = strip.getBoundingClientRect(), item = current.getBoundingClientRect()
    if (item.left < view.left || item.right > view.right) strip.scrollLeft += (item.left + item.right - view.left - view.right) / 2
  }, [session?.current.id])

  if (!session) return <PmDialog open label={t.edit} closeLabel={t.close} onClose={onClose}>
    {unavailable ? <PmNotice tone="warn" action={<PmButton onClick={retry}>{t.retry}</PmButton>}>{t.unavailable}</PmNotice> : <PmSkeleton label={t.loading} />}
  </PmDialog>

  const { current, revision, status } = session
  const stale = status === 'changed' || status !== 'saving' && (revision.version !== source?.version || revision.fingerprint !== source.fingerprint)
  const disabled = stale || readOnly || closing || status === 'failure'
  const edit: ChangeFigure = update => { if (!disabled) session.edit(update) }
  const node = selection?.kind === 'node' ? current.figure.nodes[selection.id] : undefined
  const selected = selection && (node || selection.kind === 'edge' && current.figure.edges[selection.id]) ? selection : undefined
  const figure = node && selected && text !== undefined ? withNode(current.figure, selected.id, { label: text }) : current.figure
  const objectName = (id: string) => figure.nodes[id]!.label || t.shapes[figure.nodes[id]!.type]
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
    const item = original ?? { type, label: t.shapes[type], x: 480, y: 216, width: 176, height: type === 'text' ? 56 : 96 }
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
    // A header button can become disabled after this change. Keep subsequent shortcuts inside the editor.
    if (!editorRef.current?.contains(document.activeElement)) editorRef.current?.focus({ preventScroll: true })
    setText(undefined)
    setConnecting(false)
  }
  const key = (event: KeyboardEvent) => {
    if (disabled || dragging || event.nativeEvent.isComposing || event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return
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
  return <PmDialog open name="pmw-figure" label={t.edit} closeLabel={t.close} onClose={() => void close()} busy={closing || dragging || disabled && session.pending}
    actions={<>
      <PmIconButton small icon="undo" label={t.undo} disabled={locked || !current.undo.length} onClick={() => history('undo')} />
      <PmIconButton small icon="redo" label={t.redo} disabled={locked || !current.redo.length} onClick={() => history('redo')} />
    </>}>
    <div className="pmw-figure" ref={editorRef} tabIndex={-1} onKeyDown={key}>
      {(stale || status === 'failure' || readOnly) && <PmNotice tone="warn" action={<>
        {status === 'failure' && !stale && !readOnly && <PmButton small onClick={() => void session.save()}>{t.retry}</PmButton>}
        {session.pending && status !== 'saving' && <PmButton small onClick={onClose}>{t.discard}</PmButton>}
      </>}>{stale ? t.changed : status === 'failure' ? t.failure : t.unavailable}</PmNotice>}
      <div className="pmw-figure__bar">
        <PmBadge tone="accent">{t.scope}</PmBadge>
        <span className="pmw-figure__step-label">{t.step(current.index + 1, current.title)}</span>
        <span className="pmw-muted" role="status">{!stale && (status === 'saving' || status === 'saved') && t[status]}</span>
      </div>
      <div className="pmw-figure__workspace">
        <div className="pmw-figure__main">
          <div className="pmw-figure__tools">
            <PmSelect label={t.add} labelHidden value="" onChange={event => add(event.target.value as FigureNode['type'])} disabled={locked}>
              <option value="" disabled>＋ {t.add}</option>
              {FIGURE_SHAPES.map(type => <option key={type} value={type}>{t.shapes[type]}</option>)}
            </PmSelect>
            <PmButton small icon="link" aria-pressed={connecting} disabled={locked || !node || Object.keys(figure.nodes).length < 2} onClick={() => setConnecting(!connecting)}>{connecting ? t.cancel : t.connect}</PmButton>
            <PmIconButton small icon="copy" label={t.copy} disabled={locked || !node} onClick={() => node && add(node.type, node)} />
            <PmIconButton small icon="trash" label={t.remove} disabled={locked || !selected} onClick={remove} />
          </div>
          <FigureCanvas zoom={zoom} figure={figure} selection={selected} t={t} edit={edit} select={select} onDrag={setDragging} connecting={connecting}
            disabled={disabled} rename={() => { labelRef.current?.focus(); labelRef.current?.select() }} />
          <div className="pmw-figure__guide">
            <span className="pmw-muted" aria-live="polite">{connecting ? t.target : t.help}</span>
            <PmSelect label={t.zoom} labelHidden value={zoom} disabled={dragging} onChange={event => setZoom(Number(event.target.value))}>
              <option value={100}>{t.fit}</option>
              {[150, 200, 300].map(value => <option key={value} value={value}>{value}%</option>)}
            </PmSelect>
          </div>
          {session.pictures.length > 1 && <div className="pmw-figure__strip" ref={stepsRef} role="group" aria-label={t.steps}>
            {session.pictures.map(picture => <div key={picture.id} className="pmw-figure__step" data-current={current === picture || undefined}>
              <PmCard variant="interactive">
                <div aria-hidden="true"><FigureSvg figure={picture === current ? figure : picture.figure} /></div>
                <button type="button" className="pm-ui-card__cover" aria-current={current === picture ? 'step' : undefined}
                  data-figure-step={picture.id} disabled={locked} title={t.step(picture.index + 1, picture.title)} aria-label={t.step(picture.index + 1, picture.title)} onClick={() => {
                    session.select(picture)
                    setConnecting(false)
                    setText(undefined)
                    if (!selected || !(selected.kind === 'node' ? picture.figure.nodes : picture.figure.edges)[selected.id]) setSelection(firstNode(picture.figure))
                  }}>
                  <span className="pmw-figure__step-label">{current === picture && <PmIcon name="check" />}{t.step(picture.index + 1, '')}{picture.title && <span className="pmw-figure__step-title"> · {picture.title}</span>}</span>
                </button>
              </PmCard>
            </div>)}
          </div>}
        </div>
        <fieldset className="pmw-figure__inspector" disabled={locked} aria-label={t.object}>
          <PmSelect label={t.object} labelHidden value={selected ? selected.kind + ':' + selected.id : ''} onChange={event => {
            const [kind, id] = event.target.value.split(':')
            select(id ? { kind: kind === 'node' ? 'node' : 'edge', id } : undefined)
          }}>
            <option value="">{t.choose}</option>
            {Object.keys(figure.nodes).map(id => <option key={id} value={'node:' + id}>{objectName(id)}</option>)}
            {!connecting && Object.entries(figure.edges).map(([id, edge]) => <option key={'edge:' + id} value={'edge:' + id}>{objectName(edge.from)} → {objectName(edge.to)}</option>)}
          </PmSelect>
          {selected && <FigureInspector key={current.id + ':' + selected.kind + ':' + selected.id} figure={figure} selection={selected} edit={edit} t={t} labelRef={labelRef} previewText={setText} />}
        </fieldset>
      </div>
    </div>
  </PmDialog>
}

function withNodeAdded(figure: FigureParameters, id: string, node: FigureNode) {
  return { ...figure, nodes: { ...figure.nodes, [id]: node } }
}
