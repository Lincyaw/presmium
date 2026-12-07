import { PROGRAM, TYPE } from './kit.ts'
import { COL, charX, piece, rowY, sheetScene, solveBox, solveLine, tag, val } from './sheet.ts'

// Three runs of the running example on the concolic sheet: run, negate and solve, run the solution, until ERROR.
// Lines: 0 foo, 1 test_me, 2 z = foo(y), 3 if (z == x), 4 if (x > y + 10), 5 ERROR, 6 }.
const s1 = solveLine(1), s2 = solveLine(2)
const fly = (line: { y: number }, n: number, row: number) => ({ dx: COL[0].x + 2 - charX(n), dy: rowY(row) - line.y })
const items = {
  c1x: val(0, 0, 'x = 22', 'sh-concrete'), c1y: val(0, 1, 'y = 7', 'sh-concrete'), c1z: val(0, 2, 'z = 14', 'sh-concrete'),
  c2x: val(0, 0, 'x = 2', 'sh-concrete'), c2y: val(0, 1, 'y = 1', 'sh-concrete'), c2z: val(0, 2, 'z = 2', 'sh-concrete'),
  c3x: val(0, 0, 'x = 30', 'sh-concrete'), c3y: val(0, 1, 'y = 15', 'sh-concrete'), c3z: val(0, 2, 'z = 30', 'sh-concrete'),
  sx: val(1, 0, 'x = x₀', 'sh-symbolic'), sy: val(1, 1, 'y = y₀', 'sh-symbolic'), sz: val(1, 2, 'z = 2*y₀', 'sh-symbolic'),
  pcNe: val(2, 0, '2*y₀ != x₀', 'sh-symbolic'), pcEq: val(2, 0, '2*y₀ == x₀', 'sh-symbolic'),
  pcLe: val(2, 1, 'x₀ <= y₀+10', 'sh-symbolic'), pcGt: val(2, 1, 'x₀ > y₀+10', 'sh-symbolic'),
  solve1: solveBox([['Solve', '2*y₀ == x₀', 'sh-accent'], ['Solution', '']]),
  sol1x: piece(s1.x, s1.y, 'x = 2', 'sh-concrete'), sol1y: piece(charX(8), s1.y, 'y = 1', 'sh-concrete'),
  solve2: solveBox([['Solve', '(2*y₀ == x₀) and', 'sh-symbolic'], ['', '(x₀ > y₀+10)', 'sh-accent'], ['Solution', '']]),
  sol2x: piece(s2.x, s2.y, 'x = 30', 'sh-concrete'), sol2y: piece(charX(9), s2.y, 'y = 15', 'sh-concrete'),
  error: tag('ERROR', 60, 16, 36),
}
const run1 = { c1x: .12, c1y: .12, sx: .12, sy: .12, c1z: .3, sz: .3, pcNe: .46 }
export default sheetScene({
  name: 'concolic-runs', code: PROGRAM, lh: 6.6, items,
  states: [
    { show: run1, walk: [1, 2, 3], walkAt: .1 },
    { show: { ...run1, solve1: .12, sol1x: .4, sol1y: .4 }, walk: [3] },
    {
      show: { c2x: .34, c2y: .34, sx: 0, sy: 0, c2z: .5, sz: 0, pcEq: .66, pcLe: .79 }, walk: [1, 2, 3, 4], walkAt: .36,
      fly: [{ id: 'sol1x', at: .06, ...fly(s1, 0, 0) }, { id: 'sol1y', at: .06, ...fly(s1, 8, 1) }],
    },
    { show: { c2x: 0, c2y: 0, sx: 0, sy: 0, c2z: 0, sz: 0, pcEq: 0, pcLe: 0, solve2: .12, sol2x: .4, sol2y: .4 }, walk: [4] },
    {
      show: { c3x: .34, c3y: .34, sx: 0, sy: 0, c3z: .5, sz: 0, pcEq: .62, pcGt: .76, error: .86 }, walk: [1, 2, 3, 4, 5], walkAt: .36, tone: 'danger',
      fly: [{ id: 'sol2x', at: .06, ...fly(s2, 0, 0) }, { id: 'sol2y', at: .06, ...fly(s2, 9, 1) }],
    },
  ],
})
