// The shared picture of the input-selection pages: the input space of "Finding representative inputs".
// Data extracted from the original slides: 18 rows x 11 columns, 22 failing inputs, 7 equivalence classes.
// Owned by the coordinator. Pages import it; they do not edit it.

export const ROWS = 18
export const COLS = 11
export const TOTAL = ROWS * COLS

const key = (r: number, c: number) => `${r},${c}`
const list: [number, number][] = [
  [0, 4], [1, 8], [2, 8], [3, 5], [4, 7], [5, 5], [6, 0], [6, 1], [6, 6], [7, 0], [7, 1], [7, 7],
  [8, 0], [8, 1], [8, 7], [9, 0], [9, 1], [9, 10], [10, 0], [10, 1], [10, 8], [14, 9],
]
export const FAILURES = new Set(list.map(([r, c]) => key(r, c)))
export const isFailure = (r: number, c: number) => FAILURES.has(key(r, c))

export interface InputClass { id: string, label: string, rows: [number, number], cols: [number, number], fails: number, size: number }
const make = (id: string, label: string, rows: [number, number], cols: [number, number]): InputClass => {
  let fails = 0
  for (let r = rows[0]; r <= rows[1]; r++) for (let c = cols[0]; c <= cols[1]; c++) if (isFailure(r, c)) fails++
  return { id, label, rows, cols, fails, size: (rows[1] - rows[0] + 1) * (cols[1] - cols[0] + 1) }
}
/** The seven classes of the original figure, in reading order. They cover every input exactly once. */
export const CLASSES: InputClass[] = [
  make('a', 'A', [0, 5], [0, 4]),
  make('b', 'B', [0, 2], [5, 10]),
  make('c', 'C', [6, 10], [0, 1]),
  make('d', 'D', [6, 10], [2, 4]),
  make('e', 'E', [3, 10], [5, 8]),
  make('f', 'F', [3, 17], [9, 10]),
  make('g', 'G', [11, 17], [0, 8]),
]
/** The three classes the original slide annotates. */
export const CLASS_NOTE: Record<string, string> = {
  c: 'Requirement not implemented',
  e: 'Requirement implemented incorrectly',
  g: 'Requirement implemented correctly',
}
/** One representative per class: its middle input (rounded down). The rule is fixed in advance, so no pick is chosen for its result. */
export const REPRESENTATIVES: [number, number][] = CLASSES.map(k => [Math.floor((k.rows[0] + k.rows[1]) / 2), Math.floor((k.cols[0] + k.cols[1]) / 2)])

/** Seeded uniform sample without replacement (mulberry32), the same on every render. */
export function randomPicks(count: number, seed = 20260): [number, number][] {
  let a = seed >>> 0
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const chosen = new Set<number>()
  while (chosen.size < count) chosen.add(Math.floor(next() * TOTAL))
  return [...chosen].map(i => [Math.floor(i / COLS), i % COLS])
}

/** Drawing units: viewBox "0 0 160 76", the slide's body under its title (868 x 412 px, so 1 unit = 5.4 px).
 *  The grid keeps the same size and place on every page that shows it; the panel to its right is x 60..158. */
export const LAYER = { w: 160, h: 76 }
export const PANEL = { x: 60, w: 98 }
export const GRID = { x: 7, y: 4, dx: 4.0, dy: 4.0, r: 1.35 }
export const cx = (c: number) => GRID.x + c * GRID.dx
export const cy = (r: number) => GRID.y + r * GRID.dy
export const gridBox = { x: GRID.x - 2.2, y: GRID.y - 2.2, w: (COLS - 1) * GRID.dx + 4.4, h: (ROWS - 1) * GRID.dy + 4.4 }
/** The outline of a class, padded to sit between neighbouring dots. */
export const classBox = (k: InputClass) => ({
  x: cx(k.cols[0]) - 1.9, y: cy(k.rows[0]) - 1.9,
  w: (k.cols[1] - k.cols[0]) * GRID.dx + 3.8, h: (k.rows[1] - k.rows[0]) * GRID.dy + 3.8,
})
