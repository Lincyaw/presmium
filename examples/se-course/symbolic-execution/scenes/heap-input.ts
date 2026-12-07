import { TYPE } from './kit.ts'
import { sheetScene, solveBox, val } from './sheet.ts'
import { CODE, SYMBOLIC, heap, solution } from './heap.ts'

// A pointer input: the solver turns p == NULL into a cell, then fixes the cell's data.
const a = solution(1, '236', '634', 'NULL'), b = solution(2, '1', '3', 'NULL')
const items = {
  c1x: val(0, 0, 'x = 236', 'sh-concrete'), c1p: val(0, 1, 'p = NULL', 'sh-concrete'),
  c2x: val(0, 0, 'x = 236', 'sh-concrete'), c2p: heap('634', 'NULL'),
  ...SYMBOLIC,
  pc0: val(2, 0, 'x₀ > 0', 'sh-symbolic'), pcNull: val(2, 1, 'p₀ == NULL', 'sh-symbolic'), pcSome: val(2, 1, 'p₀ != NULL', 'sh-symbolic'),
  pcData: val(2, 2, '2*x₀+1 != v₀', 'sh-symbolic'),
  foo: `<text x="6" y="71" class="sh-code sh-concrete" font-size="${TYPE.body}">foo(236) = 473 != 634</text>`,
  solve1: solveBox([['Solve', 'x₀ > 0 and p₀ != NULL', 'sh-accent'], ['Solution', '']]), sol1x: a.x, sol1c: a.cell,
  solve2: solveBox([['Solve', 'x₀ > 0 and p₀ != NULL and', 'sh-symbolic'], ['', '2*x₀+1 == v₀', 'sh-accent'], ['Solution', '']]), sol2x: b.x, sol2c: b.cell,
}
const run1 = { c1x: .12, c1p: .12, sx: .12, sp: .12, pc0: .3, pcNull: .42 }
const run2 = { c2x: 0, c2p: 0, sx: 0, sp: 0, sd: 0, sn: 0, pc0: 0, pcSome: 0, pcData: 0, foo: 0 }
export default sheetScene({
  name: 'heap-input', code: CODE, lh: 6, items,
  states: [
    { show: run1, walk: [1, 2, 3, 7], walkAt: .1 },
    { show: { ...run1, solve1: .12, sol1x: .4, sol1c: .4 }, walk: [7] },
    {
      show: { c2x: .34, c2p: .34, sx: 0, sp: 0, sd: .34, sn: .34, pc0: 0, pcSome: .6, pcData: .72, foo: .78 }, walk: [1, 2, 3, 4, 7], walkAt: .36,
      fly: [{ id: 'sol1x', at: .06, ...a.flyX }, { id: 'sol1c', at: .06, ...a.flyCell }],
    },
    { show: { ...run2, solve2: .12, sol2x: .4, sol2c: .4 }, walk: [7] },
  ],
})
