import { halo, rect, ROLE, text, TYPE } from './kit.ts'

// The powerset of {a,b,c} under ⊆, drawn the same way on every page: ∅ at the bottom, {a,b,c} at the top.
// Coordinates express order only, never a numerical distance.
export const SETS = ['∅', '{a}', '{b}', '{c}', '{a,b}', '{a,c}', '{b,c}', '{a,b,c}']
export const MASKS = [0, 1, 2, 4, 3, 5, 6, 7]
export const EDGES = MASKS.flatMap((a, i) => MASKS.flatMap((b, j) => a !== b && (a & b) === a && ((a ^ b) & ((a ^ b) - 1)) === 0 ? [[i, j] as [number, number]] : []))
export interface Geo { cx: number, y: [number, number, number, number], dx: number, w: number, h: number, size: number }
export const GEO: Geo = { cx: 116, y: [69, 48.5, 28, 7.5], dx: 26, w: 22, h: 8.5, size: TYPE.body }
const ROW = [0, 1, 1, 1, 2, 2, 2, 3], COL = [0, -1, 0, 1, -1, 0, 1, 0]
export const pos = (i: number, g: Geo = GEO) => ({ x: g.cx + COL[i]! * g.dx, y: g.y[ROW[i]!]! })
/** Path along a cover edge from element i up to element j (bottom edge of j to top edge of i). */
export const edge = (i: number, j: number, g: Geo = GEO) => { const a = pos(i, g), b = pos(j, g); return `M${a.x} ${a.y - g.h / 2}L${b.x} ${b.y + g.h / 2}` }
export const mark = (i: number, cls: string, role = ROLE.accent, g: Geo = GEO) => { const p = pos(i, g); return halo(p.x, p.y, cls, role, g.w, g.h) }
/** A highlighted edge drawn over the diagram (for tracing an order path). */
export const trace = (i: number, j: number, cls: string, role = ROLE.accent, g: Geo = GEO) => `<g class="${cls}"><path class="df5-shaft" d="${edge(i, j, g)}" fill="none" stroke="${role}" stroke-width=".9" stroke-linecap="round"/></g>`
/**
 * The diagram: edges, boxes, then `under` (marks that sit beneath the labels), then labels.
 * Each element i is `<prefix>-n-i`, its box `<prefix>-box-i`, its label `<prefix>-t-i`.
 */
export const lattice = (prefix = 'ps', o: { g?: Geo, omit?: number[], under?: string, labels?: string[] } = {}) => {
  const g = o.g ?? GEO, omit = o.omit ?? [], has = (i: number) => !omit.includes(i), labels = o.labels ?? SETS
  const edges = EDGES.filter(([i, j]) => has(i) && has(j)).map(([i, j]) => `<path class="${prefix}-e ${prefix}-e-${i}-${j}" d="${edge(i, j, g)}" stroke="${ROLE.line}" stroke-width=".4" fill="none"/>`).join('')
  const boxes = SETS.map((_, i) => { if (!has(i)) return ''; const p = pos(i, g); return rect(p.x - g.w / 2, p.y - g.h / 2, g.w, g.h, `${prefix}-n-${i} ${prefix}-box-${i}`) }).join('')
  const words = SETS.map((_, i) => { if (!has(i)) return ''; const p = pos(i, g); return text(p.x, p.y + g.size * .36, labels[i]!, `${prefix}-n-${i} ${prefix}-t-${i}`, g.size, 'middle') }).join('')
  return `<g class="${prefix}"><g class="${prefix}-edges">${edges}</g>${boxes}${o.under ?? ''}${words}</g>`
}
/** Old name kept: a ring around element i. */
export const ring = (i: number, cls: string, role = ROLE.accent, g: Geo = GEO) => mark(i, cls, role, g)
export const POS = SETS.map((_, i) => pos(i))
