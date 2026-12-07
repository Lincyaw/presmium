import { TYPE } from './kit.ts'
import { COL, charX, piece, rowY, sheetScene, solveFrame, solveLine, solveText, tag, val } from './sheet.ts'

// foo becomes secure_hash: the solver cannot invert it, so the observed value replaces the symbolic call.
// Lines: 0-2 foo, 3 test_me, 4 z = foo(y), 5 if (z == x), 6 if (x > y + 10), 7 ERROR, 8 }.
const CODE = ['int foo(int v) {', '  return secure_hash(v);', '}', 'void test_me(int x, int y) {', '  int z = foo(y);', '  if (z == x)', '    if (x > y + 10)', '      ERROR;', '}']
const H = '601…129'
const zAt = { x: COL[0].x + 2 + 4 * TYPE.body * .6, y: rowY(2) }
const s0 = solveLine(0), s1 = solveLine(1)
const to = (from: { x: number, y: number }, x: number, y: number) => ({ dx: x - from.x, dy: y - from.y })
const items = {
  c1x: val(0, 0, 'x = 22', 'sh-concrete'), c1y: val(0, 1, 'y = 7', 'sh-concrete'), c1z: val(0, 2, `z = ${H}`, 'sh-concrete'),
  c2x: val(0, 0, `x = ${H}`, 'sh-concrete'), c2y: val(0, 1, 'y = 7', 'sh-concrete'), c2z: val(0, 2, `z = ${H}`, 'sh-concrete'),
  sx: val(1, 0, 'x = x₀', 'sh-symbolic'), sy: val(1, 1, 'y = y₀', 'sh-symbolic'), sz: val(1, 2, 'z =', 'sh-symbolic'), szh: val(1, 3, 'secure_hash(y₀)', 'sh-symbolic', TYPE.small),
  pc1: val(2, 0, 'secure_hash(y₀)', 'sh-symbolic', TYPE.small), pcNe: val(2, 1, '!= x₀', 'sh-symbolic'), pcEq: val(2, 1, '== x₀', 'sh-symbolic'), pcGt: val(2, 2, 'x₀ > y₀+10', 'sh-symbolic'),
  frame: solveFrame(2), label: solveText(0, 'Solve', '') + solveText(1, 'Solution', ''),
  q1: solveText(0, '', 'secure_hash(y₀) == x₀', 'sh-symbolic'), stuck: solveText(1, '', 'stuck?', 'sh-danger sh-bold'),
  carrier: piece(zAt.x, zAt.y, H, 'sh-concrete'),
  q2: solveText(0, '', `${H} == x₀`, 'sh-accent'),
  solx: piece(s1.x, s1.y, `x = ${H}`, 'sh-concrete'), soly: piece(charX(14), s1.y, 'y = 7', 'sh-concrete'),
  error: tag('ERROR', 65, 16, 36),
}
const solve = { frame: 0, label: 0 }
export default sheetScene({
  name: 'concretization', code: CODE, lh: 6, items,
  states: [
    { show: { c1x: .12, c1y: .12, sx: .12, sy: .12, c1z: .32, sz: .32, szh: .32, pc1: .5, pcNe: .5 }, walk: [3, 4, 5], walkAt: .1 },
    { show: { c1x: 0, c1y: 0, sx: 0, sy: 0, c1z: 0, sz: 0, szh: 0, pc1: 0, pcNe: 0, frame: .1, label: .1, q1: .1, stuck: .5 }, walk: [5] },
    {
      show: { c1x: 0, c1y: 0, sx: 0, sy: 0, c1z: 0, sz: 0, szh: 0, pc1: 0, pcNe: 0, ...solve, q2: .38, solx: .62, soly: .62 }, walk: [5],
      leave: { q1: .3 }, fly: [{ id: 'carrier', at: .08, ...to(zAt, s0.x, s0.y) }],
    },
    {
      show: { c2x: .34, c2y: .34, sx: 0, sy: 0, c2z: .5, sz: 0, szh: 0, pc1: 0, pcEq: .62, pcGt: .76, error: .86 }, walk: [3, 4, 5, 6, 7], walkAt: .36, tone: 'danger',
      leave: { pcNe: .3 },
      fly: [{ id: 'solx', at: .06, ...to(s1, COL[0].x + 2, rowY(0)) }, { id: 'soly', at: .06, ...to({ x: charX(14), y: s1.y }, COL[0].x + 2, rowY(1)) }],
    },
  ],
})
