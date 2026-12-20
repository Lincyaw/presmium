import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Ref } from 'react'
import { useDrag } from '@use-gesture/react'
import { FIGURE_SIZE, figureLine } from '@lincyaw/kernel'
import type { FigureNode, FigureParameters } from '@lincyaw/kernel'
import { FigureSvg } from '@lincyaw/viewer/figure'
import { PmBadge, PmEmpty } from '../components.tsx'
import { corners, dragNode, withNode } from './figure-objects.ts'
import type { ChangeFigure, Corner, FigureSelection } from './figure-objects.ts'
import type { FigureMessages } from './figure-messages.ts'

type Props = {
  zoom: number, figure: FigureParameters, selection?: FigureSelection, selectedRef: Ref<HTMLDivElement>, connecting: boolean, disabled: boolean, t: FigureMessages
  select(value?: FigureSelection): void, edit: ChangeFigure, rename(): void, onDrag(active: boolean): void
}
type Drag = { id: string, node: FigureNode, scaleX: number, scaleY: number, corner?: Corner, cancel(): void }

export function FigureCanvas({ zoom, figure, selection, selectedRef, select, connecting, disabled, t, edit, rename, onDrag }: Props) {
  const stage = useRef<HTMLDivElement>(null), drag = useRef<Drag>()
  const [preview, setPreview] = useState<{ id: string, node: FigureNode }>()
  const current = preview ? withNode(figure, preview.id, preview.node) : figure
  // Zoom is a transient viewport choice. Keep the selected object in view on a narrow screen.
  useLayoutEffect(() => {
    const view = stage.current?.parentElement
    if (!view || !stage.current || drag.current) return
    const target = stage.current.querySelector<HTMLElement>('[aria-pressed="true"]')
    view.scrollLeft = (target ? stage.current.offsetLeft + target.offsetLeft + target.offsetWidth / 2 : view.scrollWidth / 2) - view.clientWidth / 2
    view.scrollTop = (target ? stage.current.offsetTop + target.offsetTop + target.offsetHeight / 2 : view.scrollHeight / 2) - view.clientHeight / 2
  }, [zoom, selection?.id, selection?.kind])
  const bind = useDrag(({ first, last, event, movement: [mx, my], cancel, canceled, args: [id] }) => {
    if (first) {
      const node = figure.nodes[id]
      if (!stage.current || !node || drag.current || disabled || connecting) return
      const box = stage.current.getBoundingClientRect()
      if (!box.width || !box.height) return
      const handle = event.target instanceof HTMLElement ? event.target.dataset.resize : undefined
      const corner = corners.find(key => key === handle)
      drag.current = { id, node, scaleX: FIGURE_SIZE.width / box.width, scaleY: FIGURE_SIZE.height / box.height, corner, cancel }
      select({ kind: 'node', id })
      onDrag(true)
    }
    const active = drag.current
    if (!active || active.id !== id) return
    const dx = Math.round(mx * active.scaleX), dy = Math.round(my * active.scaleY)
    const node = dragNode(active.node, dx, dy, active.corner)
    if (last || canceled || event.type === 'pointercancel' || disabled) {
      drag.current = undefined
      setPreview(undefined)
      onDrag(false)
      if (!disabled && !canceled && event.type === 'pointerup' && (dx || dy)) {
        const { x, y, width, height } = node
        edit(value => withNode(value, id, { x, y, width, height }))
      }
    } else if (dx || dy || preview) setPreview({ id, node })
  }, { pointer: { keys: false }, enabled: !disabled && !connecting })
  useEffect(() => {
    const stop = () => {
      if (!drag.current) return
      drag.current.cancel()
      drag.current = undefined
      setPreview(undefined)
      onDrag(false)
    }
    const key = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !drag.current) return
      event.preventDefault()
      event.stopPropagation()
      stop()
    }
    if (disabled) stop()
    window.addEventListener('keydown', key, true)
    window.addEventListener('blur', stop)
    return () => {
      window.removeEventListener('keydown', key, true)
      window.removeEventListener('blur', stop)
    }
  }, [disabled, onDrag])

  return <div className="pmw-figure__viewport" tabIndex={-1}
    onPointerDownCapture={event => {
      // Drag selection replaces the inspector before the browser's normal focus change.
      const field = event.currentTarget.ownerDocument.activeElement
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) field.blur()
    }}>
    <div className="pmw-figure__canvas" data-figure-canvas=""
      style={{ width: `calc(min(100cqw, 100cqh * ${FIGURE_SIZE.width} / ${FIGURE_SIZE.height}) * ${zoom / 100})` }}
      data-connecting={connecting || undefined} ref={stage}
      onClick={event => { if (event.target === stage.current) select() }}>
      <div className="pmw-figure__drawing"><FigureSvg figure={current} /></div>
      {!Object.keys(figure.nodes).length && <div className="pmw-figure__empty"><PmEmpty icon="shapes">{t.empty}</PmEmpty></div>}
      <svg className="pmw-figure__edges" aria-hidden="true" viewBox={`0 0 ${FIGURE_SIZE.width} ${FIGURE_SIZE.height}`}>
        {Object.entries(current.edges).map(([id, edge]) => {
          const line = figureLine(current.nodes[edge.from]!, current.nodes[edge.to]!)
          if (!line) return null
          const selected = selection?.kind === 'edge' && selection.id === id
          const { x1, x2, y1, y2 } = line
          return <g key={id} data-selected={selected || undefined}>
            <line data-figure-edge={id} x1={x1} x2={x2} y1={y1} y2={y2} vectorEffect="non-scaling-stroke"
              onClick={() => { if (!disabled && !connecting) select({ kind: 'edge', id }) }} />
            <line x1={x1} x2={x2} y1={y1} y2={y2} vectorEffect="non-scaling-stroke" />
            {selected && <><circle cx={x1} cy={y1} vectorEffect="non-scaling-stroke" /><circle cx={x2} cy={y2} vectorEffect="non-scaling-stroke" /></>}
          </g>
        })}
      </svg>
      {Object.entries(current.nodes).map(([id, node]) => {
        const selected = selection?.kind === 'node' && selection.id === id
        return <div key={id} ref={selected ? selectedRef : undefined} role="button" tabIndex={disabled ? -1 : 0} aria-pressed={selected} aria-disabled={disabled}
          aria-label={node.label || t.shapes[node.type]} className="pmw-figure__object" data-figure-node={id}
          style={{ left: (node.x - node.width / 2) / FIGURE_SIZE.width * 100 + '%', top: (node.y - node.height / 2) / FIGURE_SIZE.height * 100 + '%',
            width: node.width / FIGURE_SIZE.width * 100 + '%', height: node.height / FIGURE_SIZE.height * 100 + '%' }}
          {...bind(id)}
          onClick={() => { if (!disabled) select({ kind: 'node', id }) }}
          onDoubleClick={() => { if (!disabled && !connecting) rename() }}
          onKeyDown={event => {
            if (disabled) return
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              if (selected && !connecting && event.key === 'Enter') rename()
              else select({ kind: 'node', id })
              return
            }
            const distance = event.shiftKey ? 10 : 1
            const dx = event.key === 'ArrowRight' ? distance : event.key === 'ArrowLeft' ? -distance : 0
            const dy = event.key === 'ArrowDown' ? distance : event.key === 'ArrowUp' ? -distance : 0
            if (!connecting && (dx || dy)) {
              event.preventDefault()
              event.stopPropagation()
              select({ kind: 'node', id })
              edit(value => withNode(value, id, dragNode(value.nodes[id]!, dx, dy, event.altKey ? 'se' : undefined)))
            }
          }}>
          {selected && !connecting && !disabled && corners.map(corner =>
            <span key={corner} data-resize={corner} title={t.resize} className="pmw-figure__resize" />)}
          {preview?.id === id && <span className="pmw-figure__measure" aria-hidden="true" data-above={node.y > FIGURE_SIZE.height / 2 || undefined}>
            <PmBadge tone="accent">{drag.current?.corner ? `${node.width} × ${node.height}` : `X ${node.x}  Y ${node.y}`}</PmBadge>
          </span>}
        </div>
      })}
    </div>
  </div>
}
