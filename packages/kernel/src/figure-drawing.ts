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

type FramePart<T> = T & { opacity?: number }

function connector(id: string, edge: FramePart<FigureEdge>, nodes: FigureParameters['nodes']) {
  const line = figureLine(nodes[edge.from]!, nodes[edge.to]!)
  if (!line) return null
  const { x1, y1, x2, y2, ux, uy, length } = line
  const color = documentColorToken(edge.color ?? 'muted', 'text')
  const cap = edge.arrow === false ? 0 : Math.min(15, length / 2)
  const x = x2 - ux * cap, y = y2 - uy * cap
  return svg('g', { 'data-edge': id, opacity: edge.opacity },
    svg('line', { x1, y1, x2: x, y2: y, stroke: color, strokeWidth: 3, strokeLinecap: 'round', strokeDasharray: edge.dashed ? '9 8' : undefined }),
    cap > 0 && svg('path', { fill: color, d: `M${x2} ${y2}L${x - uy * cap / 2} ${y + ux * cap / 2}L${x + uy * cap / 2} ${y - ux * cap / 2}Z` }))
}

/** Opacity belongs only to the transition. Retain departing nodes until their edges fade out. */
function fade<T extends object>(from: Record<string, T>, to: Record<string, T>, t: number) {
  const parts: Record<string, FramePart<T>> = { ...to }
  for (const [id, part] of Object.entries(from)) if (!Object.hasOwn(to, id)) parts[id] = { ...part, opacity: 1 - t }
  for (const [id, part] of Object.entries(to)) if (!Object.hasOwn(from, id)) parts[id] = { ...part, opacity: t }
  return parts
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
  return { ...to, nodes: fade(from.nodes, nodes, t), edges: fade(from.edges, to.edges, t) }
}

function client({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, bar = height * .23, r = Math.min(bar / 7, width / 36)
  return svg('g', {},
    svg('rect', { ...paint, x: -x, y: -y, width, height, rx: Math.min(7, bar / 2) }),
    svg('path', { d: `M${-x} ${bar - y}h${width}`, stroke: paint.stroke, strokeWidth: 2 }),
    ...[3, 6, 9].map(i => svg('ellipse', { cx: -x + r * i, cy: bar / 2 - y, rx: r, ry: r, fill: paint.stroke })))
}

function gateway({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, notch = width * .14
  return svg('path', { ...paint, d: `M${-x} 0L${notch - x} ${-y}H${x - notch}L${x} 0L${x - notch} ${y}H${notch - x}Z` })
}

// UML component notation leaves two ports on the left and keeps the name clear of them.
function service({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, tab = width * .14
  return svg('g', {},
    svg('rect', { ...paint, x: tab / 2 - x, y: -y, width: width - tab / 2, height, rx: 3 }),
    ...[-.3, .12].map(offset => svg('rect', { ...paint, x: -x, y: height * offset, width: tab, height: height * .18, rx: 1 })))
}

function queue({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height * .32
  return svg('g', {},
    svg('rect', { ...paint, x: -x, y: -y, width, height: y * 2, rx: 4 }),
    ...[-.4, -.3, .3, .4].map(part => svg('path', { d: `M${width * part} ${-y}v${y * 2}`, stroke: paint.stroke, strokeWidth: 2 })))
}

function cache({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, h = height * .76
  return svg('g', {},
    ...[2, 1, 0].map(i => svg('rect', { ...paint, x: -x + i * width * .045, y: -y + i * height * .12, width: width * (1 - i * .09), height: h, rx: 5 })))
}

function repository({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, top = -height * .32
  return svg('g', {},
    svg('path', { ...paint, d: `M${-x} ${y}V${-y}H${-x * .35}L${-x * .12} ${top}H${x}V${y}Z` }),
    svg('path', { stroke: paint.stroke, strokeWidth: 2, d: `M${-x} ${top}H${-x * .12}` }))
}

function artifact({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, fold = Math.min(width * .21, height * .28)
  return svg('g', {},
    svg('path', { ...paint, d: `M${-x} ${-y}H${x - fold}L${x} ${fold - y}V${y}H${-x}Z` }),
    svg('path', { ...paint, d: `M${x - fold} ${-y}v${fold}h${fold}Z` }))
}

function person({ width, height, color = 'accent' }: FigureNode, paint: FigureElement['properties']) {
  const unit = Math.min(width, height * .76)
  const ink = documentColorToken(color, 'text')
  return svg('g', { transform: `translate(0 ${-height * .15}) scale(${unit / 100})` },
    svg('ellipse', { ...paint, fill: ink, cy: -22, rx: 19, ry: 20 }),
    svg('path', { ...paint, fill: ink, d: 'M-43 39 Q-42 7 -13 5 L0 20 L13 5 Q42 7 43 39 Q43 43 39 43 H-39 Q-43 43 -43 39Z' }))
}

function seat({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, arm = x * .77, top = y * .08, cushion = y * .46
  const radius = Math.min(x, y) * .26
  return svg('g', {},
    svg('rect', { ...paint, x: -arm, y: -y, width: arm * 2, height: y + cushion, rx: radius }),
    svg('rect', { ...paint, x: -x, y: cushion, width, height: y - cushion, rx: radius / 2 }),
    ...[-1, 1].map(side => svg('rect', { ...paint, x: side < 0 ? -x : arm, y: top, width: x - arm, height: y - top, rx: radius / 2 })))
}

function ticket({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, stub = x * .6, r = Math.min(width * .06, height * .12)
  return svg('g', {},
    svg('path', { ...paint, d: `M${-x} ${-y}H${stub - r}a${r} ${r} 0 0 0 ${2 * r} 0H${x}V${y}H${stub + r}a${r} ${r} 0 0 0 ${-2 * r} 0H${-x}Z` }),
    svg('line', { x1: stub, x2: stub, y1: -y + r, y2: y - r, stroke: paint.stroke, strokeWidth: 2, strokeDasharray: '5 4' }))
}

function database({ width, height }: FigureNode, paint: FigureElement['properties']) {
  const x = width / 2, y = height / 2, rim = height * .12, top = rim - y
  return svg('g', {},
    svg('path', { ...paint, d: `M${-x} ${top}V${-top}a${x} ${rim} 0 0 0 ${width} 0V${top}Z` }),
    svg('ellipse', { ...paint, cy: top, rx: x, ry: rim }))
}

interface Shape {
  boundary(x: number, y: number): number
  draw(node: FigureNode, paint: FigureElement['properties']): FigureElement | null
  label: { width: number, height: number, dx?: number, dy?: number, fill?: (ink: string) => string }
}
const box = (x: number, y: number) => 1 / Math.max(Math.abs(x), Math.abs(y))
const oval = (x: number, y: number) => 1 / Math.hypot(x, y)

/** A shape owns its silhouette, connector boundary and usable label area in all renderers. */
const shapes: Record<FigureNode['type'], Shape> = {
  person: { boundary: oval, draw: person, label: { width: 1, height: .28, dy: .34 } },
  seat: { boundary: box, draw: seat, label: { width: .73, height: .62, dy: -.135 } },
  ticket: { boundary: box, draw: ticket, label: { width: .76, height: .86, dx: -.1 } },
  database: { boundary: box, draw: database, label: { width: .94, height: .61, dy: .06 } },
  client: { boundary: box, draw: client, label: { width: .92, height: .69, dy: .115 } },
  gateway: { boundary: (x, y) => 1 / Math.max(Math.abs(y), Math.abs(x) + .28 * Math.abs(y)), draw: gateway, label: { width: .73, height: .76 } },
  service: { boundary: box, draw: service, label: { width: .8, height: .9, dx: .06 } },
  queue: { boundary: (x, y) => box(x, y / .64), draw: queue, label: { width: .58, height: .57 } },
  cache: { boundary: box, draw: cache, label: { width: .9, height: .69, dy: -.12 } },
  repository: { boundary: box, draw: repository, label: { width: .92, height: .74, dy: .09 } },
  artifact: { boundary: box, draw: artifact, label: { width: .9, height: .64, dy: .1 } },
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

function shapeObject(id: string, node: FramePart<FigureNode>) {
  const { type, label, width, height, x, y, border, color = 'accent' } = node
  const { draw, label: fit } = shapes[type]
  const ink = documentColorToken(color, 'text')
  const shape = draw(node, { fill: documentColorToken(color, 'background'), stroke: border === 'none' ? 'none' : ink,
    strokeWidth: 2.5, strokeDasharray: border === 'dashed' ? '9 6' : undefined, strokeLinejoin: 'round' })
  const lines = label.split('\n')
  const size = Math.min(node.fontSize ?? FIGURE_FONT.initial, (height - 4) * fit.height / ((lines.length - 1) * 1.2 + 1))
  const space = (width - 8) * fit.width
  return svg('g', { 'data-object': id, opacity: node.opacity, transform: `translate(${x} ${y})` }, shape,
    ...lines.map((text, i) => {
      const units = Array.from(text).reduce((n, char) => n + (char.codePointAt(0)! > 255 ? 1 : .62), 0)
      return svg('text', { x: width * (fit.dx ?? 0), y: height * (fit.dy ?? 0) + size * (.34 + (i - (lines.length - 1) / 2) * 1.2), textAnchor: 'middle',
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
