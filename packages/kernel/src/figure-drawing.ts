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
  switch (node.type) {
    case 'ellipse': return 1 / Math.hypot(x, y)
    case 'diamond': return 1 / (Math.abs(x) + Math.abs(y))
    case 'trapezoid': return 1 / Math.max(Math.abs(x), (6 * Math.abs(y) + x) / 5)
    default: return 1 / Math.max(Math.abs(x), Math.abs(y))
  }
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

function shapeObject(id: string, node: FigureNode) {
  const { type, label, width, height, x, y, border } = node
  const w = width / 2, hgt = height / 2
  const color = node.color ?? 'accent'
  const ink = documentColorToken(color, 'text')
  const paint = { fill: documentColorToken(color, 'background'), stroke: border === 'none' ? 'none' : ink,
    strokeWidth: 2.5, strokeDasharray: border === 'dashed' ? '9 6' : undefined, strokeLinejoin: 'round' as const }
  const shape = type === 'text' ? null
    : type === 'ellipse' ? svg('ellipse', { ...paint, rx: w, ry: hgt })
    : type === 'diamond' ? svg('path', { ...paint, d: `M0 ${-hgt}L${w} 0L0 ${hgt}L${-w} 0Z` })
    : type === 'trapezoid' ? svg('path', { ...paint, d: `M${-w} ${-hgt}L${w} ${-height / 3}V${height / 3}L${-w} ${hgt}Z` })
    : svg('rect', { ...paint, x: -w, y: -hgt, width, height, rx: Math.min(14, height / 5) })
  const lines = label.split('\n')
  const fit = type === 'diamond' ? .6 : type === 'ellipse' ? .8 : type === 'trapezoid' ? .85 : 1
  const size = Math.min(node.fontSize ?? FIGURE_FONT.initial, (height - 4) * fit / ((lines.length - 1) * 1.2 + 1))
  const space = (width - 8) * fit
  return svg('g', { 'data-object': id, transform: `translate(${x} ${y})` }, shape,
    ...lines.map((text, i) => {
      const units = Array.from(text).reduce((n, char) => n + (char.codePointAt(0)! > 255 ? 1 : .62), 0)
      return svg('text', { x: 0, y: size * (.34 + (i - (lines.length - 1) / 2) * 1.2), textAnchor: 'middle',
        fill: type === 'text' ? ink : 'var(--pm-color-ink)', fontSize: size, fontWeight: 600,
        textLength: units * size > space ? space : undefined, lengthAdjust: 'spacingAndGlyphs', xmlSpace: 'preserve' }, text)
    }))
}

export function figureDrawing({ nodes, edges, title, name }: FigureParameters): FigureElement {
  return svg('svg', { xmlns: 'http://www.w3.org/2000/svg', 'data-figure': name, width: '100%',
    viewBox: `0 0 ${FIGURE_SIZE.width} ${FIGURE_SIZE.height}`, role: 'img', 'aria-label': title, fontFamily: 'var(--pm-font-sans)' },
    ...Object.entries(edges).map(([id, edge]) => connector(id, edge, nodes)),
    ...Object.entries(nodes).map(([id, node]) => shapeObject(id, node)))
}
