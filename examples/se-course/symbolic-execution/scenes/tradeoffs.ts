import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, frame, text } from './kit.ts'

// The three methods side by side: how each searches the execution tree, which tools implement it, and what limits
// it. One row per step; the limit column comes last, for all rows at once.
const COLS = [{ x: 3, w: 34, head: 'method' }, { x: 39, w: 40, head: 'search' }, { x: 81, w: 36, head: 'tools' }, { x: 119, w: 38, head: 'limit' }]
const ROWS: [string, string][][] = [
  [['Symbolic', 'execution'], ['whole tree', 'symbolic inputs'], ['KLEE, Cloud9', 'JPF, Pex'], ['path explosion', 'solver limits']],
  [['Concolic', 'testing'], ['broad, shallow', 'concrete + symbolic'], ['SAGE (Microsoft)', 'CREST'], ['false negatives', 'from concretization']],
  [['Hybrid', 'concolic testing'], ['deep + broad', 'random + concolic'], ['—', ''], ['—', '']],
]
const rowY = (i: number) => 12 + i * 19
export default gsapScene(({ root, gsap, at, durations }) => {
  const cell = (r: number, c: number) => {
    const { x, w } = COLS[c]!, y = rowY(r), [a, b] = ROWS[r]![c]!
    const cls = c === 0 ? 'se-bold' : c === 3 ? 'se-danger' : c === 1 ? 'se-accent' : ''
    return `<g class="tr-cell tr-c-${r}-${c} tr-col-${c}"><rect class="tr-bg" x="${x}" y="${y}" width="${w}" height="16" rx="1.2"/>${text(x + 2.5, y + 7, a, cls, TYPE.body)}${b ? text(x + 2.5, y + 12.4, b, c === 0 ? 'se-bold' : 'se-muted', c === 0 ? TYPE.body : TYPE.small) : ''}</g>`
  }
  root.innerHTML = frame(`<style>.se-tradeoffs .tr-bg{fill:${ROLE.sunk}}</style>
    ${COLS.map((c, i) => `<g class="tr-head tr-head-${i}">${text(c.x + 2.5, 8.5, c.head, 'se-muted', TYPE.small)}</g>`).join('')}
    ${ROWS.map((_, r) => COLS.map((__, c) => cell(r, c)).join('')).join('')}`, 'tradeoffs')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.tr-cell,.tr-head-3'), { opacity: 0 })
  // se, concolic, hybrid: one row each, read from left to right.
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) tl.fromTo(q(`.tr-c-${r}-${c}`), { opacity: 0, x: -2 }, { opacity: 1, x: 0, duration: .4, immediateRender: false }, T(r, .06 + c * .16))
  // limits: what each method pays.
  tl.to(q('.tr-head-3'), { opacity: 1, duration: .3 }, T(3, .06))
  for (let r = 0; r < 3; r++) tl.fromTo(q(`.tr-c-${r}-3`), { opacity: 0, x: -2 }, { opacity: 1, x: 0, duration: .4, immediateRender: false }, T(3, .14 + r * .16))
  return tl
})
