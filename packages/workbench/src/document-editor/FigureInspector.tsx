import type { CSSProperties, ReactNode, Ref } from 'react'
import type { IconName } from '@lincyaw/design'
import { DOCUMENT_COLOR_NAMES, documentColorToken, FIGURE_BORDERS, FIGURE_FIELDS, FIGURE_RESULTS, FIGURE_FONT, FIGURE_MIN_SIZE, FIGURE_SIZE } from '@lincyaw/kernel'
import type { DocumentColorName, FigureEdge, FigureNode, FigureParameters } from '@lincyaw/kernel'
import { PmButton, PmChoiceSelect, PmField, PmIcon, PmInput, PmSegmented, PmTextarea, PmTooltip } from '../components.tsx'
import { bound, fitNode, shapeIcons, withNode } from './figure-objects.ts'
import type { ChangeFigure, FigureSelection } from './figure-objects.ts'
import type { FigureMessages } from './figure-messages.ts'

function Group({ title, icon, children }: { title: string, icon: IconName, children: ReactNode }) {
  return <section className="pmw-figure__section" aria-label={title}>
    <h3 className="pmw-figure__heading"><PmIcon name={icon} />{title}</h3>
    {children}
  </section>
}

export function ColorField({ value, onChange, t }: { value: DocumentColorName, onChange(color: DocumentColorName): void, t: FigureMessages }) {
  return <PmField label={t.color} group density="compact">
    <div className="pmw-figure__colors">
      {DOCUMENT_COLOR_NAMES.map(name => <PmTooltip key={name} label={t.colors[name]}>
        <PmButton variant="ghost" aria-label={t.colors[name]} aria-pressed={name === value} onClick={() => onChange(name)}>
          <span className="pm-ui-color-swatch pm-ui-color-swatch--pair" aria-hidden="true"
            style={{ '--pm-swatch': 'var(--pm-color-bg)', '--pm-swatch-background': documentColorToken(name, 'text') } as CSSProperties}>
            {name === value && <PmIcon name="check" />}
          </span>
        </PmButton>
      </PmTooltip>)}
    </div>
  </PmField>
}

export function NumberField({ label, value, min, max, onChange }: { label: string, value: number, min: number, max: number, onChange(next: number): void }) {
  return <PmInput key={value} label={label} type="number" min={min} max={max} step="any" defaultValue={value}
    onBlur={event => {
      const field = event.currentTarget
      const next = Number.isFinite(field.valueAsNumber) ? bound(field.valueAsNumber, min, max) : value
      field.value = String(next)
      if (next !== value) onChange(next)
    }} />
}

export function FigureInspector({ shapes, figure, selection, edit, t, labelRef, previewText }: {
  shapes: readonly FigureNode['type'][], figure: FigureParameters, selection: FigureSelection, edit: ChangeFigure, t: FigureMessages
  labelRef: Ref<HTMLTextAreaElement>, previewText(value?: string): void
}) {
  const { id, kind } = selection
  if (kind === 'edge') {
    const edge = figure.edges[id]
    if (!edge) return null
    const patch = (change: Partial<FigureEdge>) => edit(value => ({ ...value, edges: { ...value.edges, [id]: { ...value.edges[id]!, ...change } } }))
    return <>
      <Group title={t.endpoints} icon="connector">
        {(['from', 'to'] as const).map(key => <PmChoiceSelect key={key} density="compact" label={t[key]} value={edge[key]}
          choices={Object.entries(figure.nodes).map(([name, node]) => ({
            value: name, label: node.label || t.shapes[node.type], icon: shapeIcons[node.type], disabled: name === edge[key === 'from' ? 'to' : 'from'],
          }))} onValueChange={next => patch({ [key]: next })} />)}
      </Group>
      <Group title={t.style} icon="palette">
        <PmField label={t.line} group density="compact">
          <PmSegmented label={t.line} equal value={edge.arrow === false ? 'plain' : 'arrow'} onChange={next => patch({ arrow: next === 'arrow' })}
            options={[{ value: 'arrow', icon: 'connector', label: t.arrow }, { value: 'plain', icon: 'minus', label: t.plain }]} />
        </PmField>
        <PmField label={t.stroke} group density="compact">
          <PmSegmented label={t.stroke} equal value={edge.dashed ? 'dashed' : 'solid'} onChange={next => patch({ dashed: next === 'dashed' })}
            options={[{ value: 'solid', label: t.borders.solid }, { value: 'dashed', label: t.borders.dashed }]} />
        </PmField>
        <ColorField t={t} value={edge.color ?? 'muted'} onChange={color => patch({ color })} />
      </Group>
    </>
  }
  const node = figure.nodes[id]
  if (!node) return null
  const patch = (change: Partial<FigureNode>) => edit(value => withNode(value, id, change))
  return <>
    <section className="pmw-figure__section">
      <PmTextarea label={t.label} ref={labelRef} rows={2} value={node.label}
        onChange={event => previewText(event.target.value)}
        onBlur={event => { patch({ label: event.target.value }); previewText() }} />
      {FIGURE_FIELDS.status.includes(node.type) && <PmChoiceSelect density="compact" label={t.status} value={node.status ?? 'pending'}
        onValueChange={status => patch({ status: status as FigureNode['status'] })}
        choices={FIGURE_RESULTS.map(value => ({ value, label: t.statuses[value] }))} />}
      {node.type === 'bar' && <NumberField label={t.fraction} value={Number(((node.fraction ?? 0) * 100).toFixed(8))}
        min={0} max={100} onChange={value => patch({ fraction: value / 100 })} />}
      {FIGURE_FIELDS.masked.includes(node.type) && <PmField label={t.masked} group density="compact">
        <PmSegmented label={t.masked} equal value={node.masked ? 'hidden' : 'shown'} onChange={value => patch({ masked: value === 'hidden' })}
          options={[{ value: 'shown', label: t.shown }, { value: 'hidden', label: t.hidden }]} />
      </PmField>}
      <div className="pmw-figure__fields" data-shape-fields="">
        <PmChoiceSelect density="compact" label={t.shape} value={node.type} onValueChange={next => patch({ type: next as FigureNode['type'] })}
          choices={shapes.map(type => ({ value: type, label: t.shapes[type], icon: shapeIcons[type] }))} />
        <NumberField label={t.font} value={node.fontSize ?? FIGURE_FONT.initial} min={FIGURE_FONT.min} max={FIGURE_FONT.max} onChange={fontSize => patch({ fontSize })} />
      </div>
    </section>
    <Group title={t.style} icon="palette">
      <ColorField t={t} value={node.color ?? 'accent'} onChange={color => patch({ color })} />
      {node.type !== 'text' && <PmField label={t.border} group density="compact">
        <PmSegmented label={t.border} equal value={node.border ?? 'solid'} onChange={next => patch({ border: next as FigureNode['border'] })}
          options={FIGURE_BORDERS.map(border => ({ value: border, label: t.borders[border] }))} />
      </PmField>}
    </Group>
    <Group title={t.position} icon="position">
      <div className="pmw-figure__fields">
        {(['x', 'y', 'width', 'height'] as const).map(key => {
          const size = key === 'x' || key === 'width' ? FIGURE_SIZE.width : FIGURE_SIZE.height
          const inset = key === 'x' ? node.width / 2 : key === 'y' ? node.height / 2 : 0
          return <NumberField key={key} label={t[key]} value={node[key]} min={inset || FIGURE_MIN_SIZE} max={size - inset}
            onChange={number => edit(value => withNode(value, id, fitNode({ ...value.nodes[id]!, [key]: number })))} />
        })}
      </div>
    </Group>
  </>
}
