import type { IconName } from '@lincyaw/design'
import { changeFigureNode, FIGURE_MIN_SIZE, FIGURE_SIZE } from '@lincyaw/kernel'
import type { FigureNode, FigureParameters } from '@lincyaw/kernel'

export type FigureSelection = { kind: 'node' | 'edge', id: string }
export type ChangeFigure = (update: (figure: FigureParameters) => FigureParameters) => void

export const shapeIcons = {
  rect: 'rectangle', ellipse: 'ellipse', diamond: 'diamond', trapezoid: 'polygon', text: 'text',
  person: 'account', client: 'client', gateway: 'gateway', service: 'service', queue: 'queue', cache: 'cache',
  agent: 'agent', specification: 'document', code: 'code', input: 'input', patch: 'diff', test: 'tasks', assertion: 'code', validator: 'validator', counterexample: 'branch', verdict: 'resolved',
  bar: 'bar', evidence: 'fit', claim: 'comment',
  database: 'database', repository: 'repository', artifact: 'artifact', seat: 'seat', ticket: 'ticket',
} as const satisfies Record<FigureNode['type'], IconName>

export function bound(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

export function fitNode(node: FigureNode): FigureNode {
  const width = bound(node.width, FIGURE_MIN_SIZE, FIGURE_SIZE.width)
  const height = bound(node.height, FIGURE_MIN_SIZE, FIGURE_SIZE.height)
  return { ...node, width, height, x: bound(node.x, width / 2, FIGURE_SIZE.width - width / 2), y: bound(node.y, height / 2, FIGURE_SIZE.height - height / 2) }
}

export const corners = ['nw', 'ne', 'sw', 'se'] as const
export type Corner = typeof corners[number]

/** Keep the opposite corner stationary, including at the page boundary and the minimum size. */
export function dragNode(node: FigureNode, dx: number, dy: number, corner?: Corner) {
  if (!corner) return fitNode({ ...node, x: node.x + dx, y: node.y + dy })
  const sx = corner.endsWith('e') ? 1 : -1, sy = corner.startsWith('s') ? 1 : -1
  const anchorX = node.x - sx * node.width / 2, anchorY = node.y - sy * node.height / 2
  const width = bound(node.width + sx * dx, FIGURE_MIN_SIZE, sx > 0 ? FIGURE_SIZE.width - anchorX : anchorX)
  const height = bound(node.height + sy * dy, FIGURE_MIN_SIZE, sy > 0 ? FIGURE_SIZE.height - anchorY : anchorY)
  return { ...node, x: anchorX + sx * width / 2, y: anchorY + sy * height / 2, width, height }
}

export function withNode(figure: FigureParameters, id: string, change: Partial<FigureNode>) {
  const node = figure.nodes[id]
  return node ? { ...figure, nodes: { ...figure.nodes, [id]: changeFigureNode(node, change) } } : figure
}

export function withoutSelection(figure: FigureParameters, selection: FigureSelection) {
  const nodes = { ...figure.nodes }, edges = { ...figure.edges }
  if (selection.kind === 'edge') delete edges[selection.id]
  else {
    delete nodes[selection.id]
    for (const [id, edge] of Object.entries(edges)) {
      if (edge.from === selection.id || edge.to === selection.id) delete edges[id]
    }
  }
  return { ...figure, nodes, edges }
}

/** Find an unoccupied place for a new object, preferring positions close to its original on duplication. */
export function placeNode(nodes: Record<string, FigureNode>, node: FigureNode, duplicate: boolean) {
  const objects = Object.values(nodes)
  if (duplicate) return fitNode({ ...node, x: node.x + (node.x + node.width / 2 + 28 <= FIGURE_SIZE.width ? 28 : -28), y: node.y + (node.y + node.height / 2 + 28 <= FIGURE_SIZE.height ? 28 : -28) })
  for (const y of [216, 80, 352]) for (const x of [480, 240, 720, 104, 856]) {
    if (objects.every(other => Math.abs(other.x - x) >= (other.width + node.width) / 2 + 12 || Math.abs(other.y - y) >= (other.height + node.height) / 2 + 12)) return { ...node, x, y }
  }
  return fitNode({ ...node, x: node.x + (objects.length % 6) * 28, y: node.y + (objects.length % 6) * 24 })
}
