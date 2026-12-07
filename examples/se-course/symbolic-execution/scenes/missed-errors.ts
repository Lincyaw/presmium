import { TYPE } from './kit.ts'
import { COL, piece, rowY, sheetScene, solveFrame, solveLine, solveText, tag, val } from './sheet.ts'

// Concretizing both inputs turns a satisfiable ERROR query into an UNSAT one: an error can be missed.
// Lines: 0-2 foo, 3 test_me, 4 if (x != y), 5 if (foo(x) == foo(y)), 6 ERROR, 7 }.
const CODE = ['int foo(int v) {', '  return secure_hash(v);', '}', 'void test_me(int x, int y) {', '  if (x != y)', '    if (foo(x) == foo(y))', '      ERROR;', '}']
const s0 = solveLine(0), s1 = solveLine(1)
const C = TYPE.body * .6
const valueAt = (row: number, n: number) => ({ x: COL[0].x + 2 + n * C, y: rowY(row) })
const to = (from: { x: number, y: number }, x: number, y: number) => ({ dx: x - from.x, dy: y - from.y })
const items = {
  cx: val(0, 0, 'x = 22', 'sh-concrete'), cy: val(0, 1, 'y = 7', 'sh-concrete'),
  sx: val(1, 0, 'x = x₀', 'sh-symbolic'), sy: val(1, 1, 'y = y₀', 'sh-symbolic'),
  pc0: val(2, 0, 'x₀ != y₀', 'sh-symbolic'),
  pc1: val(2, 1, 'secure_hash(x₀)', 'sh-symbolic', TYPE.small), pc2: val(2, 2, '!=', 'sh-symbolic'), pc3: val(2, 3, 'secure_hash(y₀)', 'sh-symbolic', TYPE.small),
  frame: solveFrame(2), frameNo: solveFrame(2, 'danger'), label: solveText(0, 'Solve', ''),
  q0: solveText(0, '', 'x₀ != y₀ and', 'sh-symbolic'), q1: solveText(1, '', 'secure_hash(x₀) == secure_hash(y₀)', 'sh-symbolic'),
  q0c: solveText(0, '', '22 != 7 and', 'sh-concrete'), q1c: solveText(1, '', '438…861 == 601…129', 'sh-concrete'),
  y7: piece(valueAt(1, 4).x, valueAt(1, 4).y, '7', 'sh-concrete'), x22: piece(valueAt(0, 4).x, valueAt(0, 4).y, '22', 'sh-concrete'),
  unsat: `<g><text x="153" y="${s1.y}" class="sh-bold sh-danger" font-size="${TYPE.small}" text-anchor="end">UNSAT</text></g>`,
  missed: tag('False negative', 63, 8, 52),
}
const run = { cx: 0, cy: 0, sx: 0, sy: 0, pc0: 0, pc1: 0, pc2: 0, pc3: 0 }
export default sheetScene({
  name: 'missed-errors', code: CODE, lh: 6.4, items,
  states: [
    { show: { cx: .12, cy: .12, sx: .12, sy: .12, pc0: .4 }, walk: [3, 4], walkAt: .1 },
    { show: { cx: 0, cy: 0, sx: 0, sy: 0, pc0: 0, pc1: .3, pc2: .3, pc3: .3 }, walk: [5], walkAt: .1 },
    { show: { ...run, frame: .1, label: .1, q0: .1, q1: .3 }, walk: [5] },
    {
      show: { ...run, frame: 0, label: 0, q0c: .62, q1c: .62 }, walk: [5], leave: { q0: .58, q1: .58 },
      fly: [{ id: 'y7', at: .06, ...to(valueAt(1, 4), s1.x + 31 * C, s1.y) }, { id: 'x22', at: .34, ...to(valueAt(0, 4), s0.x, s0.y) }],
    },
    { show: { ...run, frameNo: .1, label: 0, q0c: 0, q1c: 0, unsat: .3, missed: .6 }, walk: [5], leave: { frame: .1 } },
  ],
})
