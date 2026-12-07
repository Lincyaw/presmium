import { sheetScene, solveBox, tag, val } from './sheet.ts'
import { CODE, SYMBOLIC, heap, solution } from './heap.ts'

// The last guard compares p->next with p: negating it asks for a cell that points to itself.
const s = solution(2, '1', '3', 'self')
const items = {
  c1x: val(0, 0, 'x = 1', 'sh-concrete'), c1p: heap('3', 'NULL'),
  c2x: val(0, 0, 'x = 1', 'sh-concrete'), c2p: heap('3', 'self'),
  ...SYMBOLIC,
  pc0: val(2, 0, 'x₀ > 0', 'sh-symbolic'), pc1: val(2, 1, 'p₀ != NULL', 'sh-symbolic'), pc2: val(2, 2, '2*x₀+1 == v₀', 'sh-symbolic'),
  pcNe: val(2, 3, 'n₀ != p₀', 'sh-symbolic'), pcEq: val(2, 3, 'n₀ == p₀', 'sh-symbolic'),
  solve: solveBox([['Solve', 'x₀ > 0 and p₀ != NULL and', 'sh-symbolic'], ['', '2*x₀+1 == v₀ and n₀ == p₀', 'sh-accent'], ['Solution', '']]), solx: s.x, solc: s.cell,
  error: tag('ERROR', 65, 16, 36),
}
const run1 = { c1x: .12, c1p: .12, sx: .12, sp: .12, sd: .12, sn: .12, pc0: .3, pc1: .42, pc2: .55 }
const kept = { sx: 0, sp: 0, sd: 0, sn: 0, pc0: 0, pc1: 0, pc2: 0 }
export default sheetScene({
  name: 'heap-cycle', code: CODE, lh: 6, items,
  states: [
    { show: run1, walk: [1, 2, 3, 4], walkAt: .1 },
    { show: { ...run1, pcNe: .4 }, walk: [5], walkAt: .12 },
    { show: { ...run1, pcNe: 0, solve: .12, solx: .4, solc: .4 }, walk: [5] },
    {
      show: { ...kept, c2x: .34, c2p: .34, pcEq: .76, error: .86 }, walk: [1, 2, 3, 4, 5, 6], walkAt: .36, tone: 'danger',
      leave: { pcNe: .3 }, fly: [{ id: 'solx', at: .06, ...s.flyX }, { id: 'solc', at: .06, ...s.flyCell }],
    },
  ],
})
