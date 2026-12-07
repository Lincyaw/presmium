import { COL, cell, charX, piece, rowY, solveLine, val } from './sheet.ts'

// Shared by heap-input and heap-cycle: the data-structure program and the heap drawn in the concrete column.
// Lines: 0 foo, 1 test_me, 2 if (x > 0), 3 if (p != NULL), 4 if (foo(x) == p->data), 5 if (p->next == p), 6 ERROR, 7 return 0, 8 }.
export const CODE = ['int foo(int v){return 2*v+1;}', 'int test_me(int x, cell *p) {', '  if (x > 0)', '    if (p != NULL)', '      if (foo(x) == p->data)', '        if (p->next == p)', '          ERROR;', '  return 0;', '}']
export const CELL = { x: COL[0].x + 9, y: rowY(2) - 4.6 }
const IN_BOX = 134
/** The heap in the concrete column. */
export const heap = (data: string, next: string) => cell(CELL.x, CELL.y, data, next)
/** A solution in Solve-box line `i`: `x = …,` then the cell; both can fly to the concrete column. */
export const solution = (i: number, x: string, data: string, next: string) => {
  const s = solveLine(i)
  return {
    x: piece(s.x, s.y, `x = ${x},`, 'sh-concrete'),
    cell: `<g data-behind="">${cell(IN_BOX, s.y - 4.6, data, next, 'p')}</g>`,
    flyX: { dx: COL[0].x + 2 - s.x, dy: rowY(0) - s.y },
    flyCell: { dx: CELL.x - IN_BOX, dy: CELL.y - (s.y - 4.6) },
  }
}
export const SYMBOLIC = {
  sx: val(1, 0, 'x = x₀', 'sh-symbolic'), sp: val(1, 1, 'p = p₀', 'sh-symbolic'),
  sd: val(1, 2, 'p->data = v₀', 'sh-symbolic'), sn: val(1, 3, 'p->next = n₀', 'sh-symbolic'),
}
export { charX }
