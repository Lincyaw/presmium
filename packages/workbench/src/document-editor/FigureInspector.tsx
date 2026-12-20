import type { CSSProperties, Ref } from 'react'
import { DOCUMENT_COLOR_NAMES, documentColorToken, FIGURE_BORDERS, FIGURE_FONT, FIGURE_MIN_SIZE, FIGURE_SHAPES, FIGURE_SIZE } from '@lincyaw/kernel'
import type { DocumentColorName, FigureEdge, FigureNode, FigureParameters } from '@lincyaw/kernel'
import { PmButton, PmField, PmIcon, PmInput, PmSelect, PmTextarea } from '../components.tsx'
import { bound, fitNode, withNode } from './figure-objects.ts'
import type { ChangeFigure, FigureSelection } from './figure-objects.ts'
import type { FigureMessages } from './figure-messages.ts'

function ColorField({ value, onChange, t }: { value: DocumentColorName, onChange(color: DocumentColorName): void, t: FigureMessages }) {
  return <PmField label={t.color} group>
    <div className="pmw-figure__colors">
      {DOCUMENT_COLOR_NAMES.map(name => <PmButton variant="ghost" key={name} small aria-label={t.colors[name]} title={t.colors[name]} aria-pressed={name === value} onClick={() => onChange(name)}>
        <span className="pm-ui-color-swatch pm-ui-color-swatch--pair" aria-hidden="true"
          style={{ '--pm-swatch': 'var(--pm-color-bg)', '--pm-swatch-background': documentColorToken(name, 'text') } as CSSProperties}>
          {name === value && <PmIcon name="check" />}
        </span>
      </PmButton>)}
    </div>
  </PmField>
}

function NumberField({ label, value, min, max, onChange }: { label: string, value: number, min: number, max: number, onChange(next: number): void }) {
  return <PmInput key={value} label={label} type="number" min={min} max={max} step="any" defaultValue={value}
    onKeyDown={event => { if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur() }}
    onBlur={event => {
      const field = event.currentTarget
      const next = Number.isFinite(field.valueAsNumber) ? bound(field.valueAsNumber, min, max) : value
      field.value = String(next)
      if (next !== value) onChange(next)
    }} />
}

export function FigureInspector({ figure, selection, edit, t, labelRef, previewText }: {
  figure: FigureParameters, selection: FigureSelection, edit: ChangeFigure, t: FigureMessages
  labelRef: Ref<HTMLTextAreaElement>, previewText(value?: string): void
}) {
  const { id, kind } = selection
  if (kind === 'edge') {
    const edge = figure.edges[id]
    if (!edge) return null
    const patch = (change: Partial<FigureEdge>) => edit(value => ({ ...value, edges: { ...value.edges, [id]: { ...value.edges[id]!, ...change } } }))
    return <>
      {(['from', 'to'] as const).map(key => <PmSelect key={key} label={t[key]} value={edge[key]} onChange={event => patch({ [key]: event.target.value })}>
        {Object.entries(figure.nodes).map(([name, node]) => <option key={name} value={name} disabled={name === edge[key === 'from' ? 'to' : 'from']}>{node.label || t.shapes[node.type]}</option>)}
      </PmSelect>)}
      <div className="pmw-figure__fields">
        <PmSelect label={t.line} value={edge.arrow === false ? 'plain' : 'arrow'} onChange={event => patch({ arrow: event.target.value === 'arrow' })}>
          <option value="arrow">{t.arrow}</option><option value="plain">{t.plain}</option>
        </PmSelect>
        <PmSelect label={t.stroke} value={edge.dashed ? 'dashed' : 'solid'} onChange={event => patch({ dashed: event.target.value === 'dashed' })}>
          <option value="solid">{t.borders.solid}</option><option value="dashed">{t.borders.dashed}</option>
        </PmSelect>
      </div>
      <ColorField t={t} value={edge.color ?? 'muted'} onChange={color => patch({ color })} />
    </>
  }
  const node = figure.nodes[id]
  if (!node) return null
  const patch = (change: Partial<FigureNode>) => edit(value => withNode(value, id, change))
  return <>
    <PmTextarea label={t.label} ref={labelRef} rows={2} value={node.label}
      onChange={event => previewText(event.target.value)}
      onKeyDown={event => {
        if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
          event.preventDefault()
          event.currentTarget.blur()
        }
      }}
      onBlur={event => { patch({ label: event.target.value }); previewText() }} />
    <div className="pmw-figure__fields">
      <NumberField label={t.font} value={node.fontSize ?? FIGURE_FONT.initial} min={FIGURE_FONT.min} max={FIGURE_FONT.max} onChange={fontSize => patch({ fontSize })} />
      <PmSelect label={t.border} disabled={node.type === 'text'} value={node.type === 'text' ? 'none' : node.border ?? 'solid'} onChange={event => patch({ border: event.target.value as FigureNode['border'] })}>
        {FIGURE_BORDERS.map(border => <option key={border} value={border}>{t.borders[border]}</option>)}
      </PmSelect>
    </div>
    <ColorField t={t} value={node.color ?? 'accent'} onChange={color => patch({ color })} />
    <PmSelect label={t.shape} value={node.type} onChange={event => patch({ type: event.target.value as FigureNode['type'] })}>
      {FIGURE_SHAPES.map(type => <option key={type} value={type}>{t.shapes[type]}</option>)}
    </PmSelect>
    <div className="pmw-figure__fields">
      {(['x', 'y', 'width', 'height'] as const).map(key => {
        const size = key === 'x' || key === 'width' ? FIGURE_SIZE.width : FIGURE_SIZE.height
        const inset = key === 'x' ? node.width / 2 : key === 'y' ? node.height / 2 : 0
        return <NumberField key={key} label={t[key]} value={node[key]} min={inset || FIGURE_MIN_SIZE} max={size - inset}
          onChange={number => edit(value => withNode(value, id, fitNode({ ...value.nodes[id]!, [key]: number })))} />
      })}
    </div>
  </>
}
