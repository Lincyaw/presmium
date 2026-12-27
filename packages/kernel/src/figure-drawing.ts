import { documentColorToken } from './document-colors.ts'
import { FIGURE_FONT, FIGURE_SIZE } from './document-figure.ts'
import type { FigureEdge, FigureNode, FigureParameters } from './document-figure.ts'

/** The same closed set of SVG elements can be mounted by React or written into a standalone notebook. */
export type FigureElement = {
  type: 'element'
  tagName: 'svg' | 'g' | 'line' | 'path' | 'ellipse' | 'rect' | 'text'
  properties: Record<string, string | number | undefined>
  children: (FigureElement | { type: 'text', value: string })[]
}

function svg(tagName: FigureElement['tagName'], properties: FigureElement['properties'], ...items: (FigureElement | string | null | false)[]): FigureElement {
  const children: FigureElement['children'] = []
  for (const item of items) {
    if (typeof item === 'string') children.push({ type: 'text', value: item })
    else if (item) children.push(item)
  }
  return { type: 'element', tagName, properties, children }
}

/** Distance along the ray to the shape, not the corner of its selection box. */
function boundary(node: FigureNode, dx: number, dy: number) {
  const x = 2 * dx / node.width, y = 2 * dy / node.height
  return shapes[node.type].boundary(x, y)
}

/** Shared by the viewer, Studio and Studio's edge hit targets. Overlapping objects have no visible connector. */
export function figureLine(from: FigureNode, to: FigureNode) {
  const dx = to.x - from.x, dy = to.y - from.y, length = Math.hypot(dx, dy)
  if (!length) return
  const ux = dx / length, uy = dy / length
  const start = boundary(from, ux, uy) + 5, end = boundary(to, -ux, -uy) + 5
  if (length <= start + end) return
  return { x1: from.x + ux * start, y1: from.y + uy * start, x2: to.x - ux * end, y2: to.y - uy * end, ux, uy, length: length - start - end }
}

function connector(id: string, edge: FigureEdge, nodes: FigureParameters['nodes']) {
  const line = figureLine(nodes[edge.from]!, nodes[edge.to]!)
  if (!line) return null
  const { x1, y1, x2, y2, ux, uy, length } = line
  const color = documentColorToken(edge.color ?? 'muted', 'text')
  const cap = edge.arrow === false ? 0 : Math.min(15, length / 2)
  const x = x2 - ux * cap, y = y2 - uy * cap
  return svg('g', { 'data-edge': id },
    svg('line', { x1, y1, x2: x, y2: y, stroke: color, strokeWidth: 3, strokeLinecap: 'round', strokeDasharray: edge.dashed ? '9 8' : undefined }),
    cap > 0 && svg('path', { fill: color, d: `M${x2} ${y2}L${x - uy * cap / 2} ${y + ux * cap / 2}L${x + uy * cap / 2} ${y - ux * cap / 2}Z` }))
}

/**
 * Every channel shares the same progress. An exact exchange takes opposite arcs;
 * connectors are computed from these moving nodes, never tweened independently.
 */
export function figureFrame(from: FigureParameters, to: FigureParameters, progress: number): FigureParameters {
  if (progress <= 0) return from
  if (progress >= 1 || from === to) return to
  const t = (1 - Math.cos(Math.PI * progress)) / 2
  const mix = (a: number, b: number) => a + (b - a) * t
  const center = (node: FigureNode) => `${node.x},${node.y}`
  const departures = new Map(Object.entries(from.nodes).map(([id, node]) => [center(node), id]))
  const nodes = Object.fromEntries(Object.entries(to.nodes).map(([id, end]) => {
    const start = from.nodes[id]
    if (!start || !Object.hasOwn(from.nodes, id)) return [id, end]
    const width = mix(start.width, end.width), height = mix(start.height, end.height)
    let x = mix(start.x, end.x), y = mix(start.y, end.y)
    const other = departures.get(center(end)), partner = other && other !== id && to.nodes[other]
    if (partner && partner.x === start.x && partner.y === start.y) {
      const arc = 4 * t * (1 - t)
      if (Math.abs(end.x - start.x) >= Math.abs(end.y - start.y)) {
        const offset = Math.sign(start.x - end.x) * arc * (height + partner.height) * .36
        y = Math.max(height / 2, Math.min(FIGURE_SIZE.height - height / 2, y + offset))
      } else {
        const offset = Math.sign(end.y - start.y) * arc * (width + partner.width) * .36
        x = Math.max(width / 2, Math.min(FIGURE_SIZE.width - width / 2, x + offset))
      }
    }
    return [id, { ...(progress < .5 ? start : end), x, y, width, height, fontSize: mix(start.fontSize ?? FIGURE_FONT.initial, end.fontSize ?? FIGURE_FONT.initial) }]
  }))
  return { ...to, nodes }
}

/** A numbered character is a regular editable shape, including when exported as a still. */
function actor(node: FigureNode) {
  const { width, height, color = 'accent', border } = node
  const ink = 'var(--pm-color-film-ink)', light = 'var(--pm-color-film-paper)'
  const body = 'M2 78 Q3 6 49 3 Q94 0 98 78 Q99 99 74 99 H26 Q1 99 2 78Z'
  return svg('g', { transform: `translate(${-width / 2} ${-height / 2}) scale(${width / 100} ${height / 100})` },
    svg('path', { d: body, fill: `var(--pm-color-actor-${color})`, stroke: border === 'none' ? 'none' : documentColorToken(color, 'text'),
      strokeDasharray: border === 'dashed' ? '6 5' : undefined, strokeWidth: 1.5 }),
    svg('path', { d: 'M4 80 Q15 97 55 92 Q96 90 90 47 Q112 99 74 98 H26 Q4 98 4 80Z', fill: ink, opacity: .12 }),
    svg('path', { d: 'M9 56 Q21 -16 71 13 Q34 11 9 56Z', fill: light, opacity: .35 }),
    svg('ellipse', { cx: 32, cy: 18, rx: 9, ry: 3.8, fill: light, opacity: .86, transform: 'rotate(-34 32 18)' }),
    svg('ellipse', { cx: 22, cy: 28, rx: 2.4, ry: 2.3, fill: light, opacity: .62 }),
    ...[-1, 1].map(side => svg('g', { transform: `translate(${50 + 14 * side} 39)` },
      svg('ellipse', { rx: 4, ry: 6, fill: ink }),
      svg('ellipse', { cx: -1, cy: -2, rx: 1.4, ry: 1.4, fill: light }),
      svg('ellipse', { cx: side * 10, cy: 6, rx: 5, ry: 2.4, fill: 'var(--pm-color-danger)', opacity: .38 }))),
    svg('path', { d: 'M45 44 Q50 50 55 44', stroke: ink, strokeWidth: 2.4, strokeLinecap: 'round', fill: 'none' }))
}

interface Shape {
  boundary(x: number, y: number): number
  draw(node: FigureNode, paint: FigureElement['properties']): FigureElement | null
  label: { width: number, height: number, dy?: number, fill?: (ink: string) => string }
}
const box = (x: number, y: number) => 1 / Math.max(Math.abs(x), Math.abs(y))
const oval = (x: number, y: number) => 1 / Math.hypot(x, y)

/** A shape owns its silhouette, connector boundary and usable label area in all renderers. */
const shapes: Record<FigureNode['type'], Shape> = {
  actor: { boundary: oval, draw: actor, label: { width: .81, height: .39, dy: .205, fill: () => 'var(--pm-color-film-ink)' } },
  text: { boundary: box, draw: () => null, label: { width: 1, height: 1, fill: ink => ink } },
  ellipse: { boundary: oval, label: { width: .8, height: .8 },
    draw: ({ width, height }, paint) => svg('ellipse', { ...paint, rx: width / 2, ry: height / 2 }) },
  rect: { boundary: box, label: { width: 1, height: 1 },
    draw: ({ width, height }, paint) => svg('rect', { ...paint, x: -width / 2, y: -height / 2, width, height, rx: Math.min(14, height / 5) }) },
  diamond: { boundary: (x, y) => 1 / (Math.abs(x) + Math.abs(y)), label: { width: .6, height: .6 },
    draw: ({ width, height }, paint) => svg('path', { ...paint, d: `M0 ${-height / 2}L${width / 2} 0L0 ${height / 2}L${-width / 2} 0Z` }) },
  trapezoid: { boundary: (x, y) => 1 / Math.max(Math.abs(x), (6 * Math.abs(y) + x) / 5), label: { width: .85, height: .85 },
    draw: ({ width, height }, paint) => svg('path', { ...paint, d: `M${-width / 2} ${-height / 2}L${width / 2} ${-height / 3}V${height / 3}L${-width / 2} ${height / 2}Z` }) },
}

function shapeObject(id: string, node: FigureNode) {
  const { type, label, width, height, x, y, border, color = 'accent' } = node
  const { draw, label: fit } = shapes[type]
  const ink = documentColorToken(color, 'text')
  const shape = draw(node, { fill: documentColorToken(color, 'background'), stroke: border === 'none' ? 'none' : ink,
    strokeWidth: 2.5, strokeDasharray: border === 'dashed' ? '9 6' : undefined, strokeLinejoin: 'round' })
  const lines = label.split('\n')
  const size = Math.min(node.fontSize ?? FIGURE_FONT.initial, (height - 4) * fit.height / ((lines.length - 1) * 1.2 + 1))
  const space = (width - 8) * fit.width
  return svg('g', { 'data-object': id, transform: `translate(${x} ${y})` }, shape,
    ...lines.map((text, i) => {
      const units = Array.from(text).reduce((n, char) => n + (char.codePointAt(0)! > 255 ? 1 : .62), 0)
      return svg('text', { x: 0, y: height * (fit.dy ?? 0) + size * (.34 + (i - (lines.length - 1) / 2) * 1.2), textAnchor: 'middle',
        fill: fit.fill?.(ink) ?? 'var(--pm-color-ink)', fontSize: size, fontWeight: 600,
        textLength: units * size > space ? space : undefined, lengthAdjust: 'spacingAndGlyphs', xmlSpace: 'preserve' }, text)
    }))
}

export function figureDrawing({ nodes, edges, title, name }: FigureParameters): FigureElement {
  return svg('svg', { xmlns: 'http://www.w3.org/2000/svg', 'data-figure': name, width: '100%',
    viewBox: `0 0 ${FIGURE_SIZE.width} ${FIGURE_SIZE.height}`, role: 'img', 'aria-label': title, fontFamily: 'var(--pm-font-sans)' },
    ...Object.entries(edges).map(([id, edge]) => connector(id, edge, nodes)),
    ...Object.entries(nodes).map(([id, node]) => shapeObject(id, node)))
}
