import { gsapScene } from '@lincyaw/addon-motion/scene'
import { DIAMOND, diamond, factChip } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// The rest of the comparison table, row by row (boundary, initialization, transfer function), then the opening
// diamond answered with the same two conditions.
const C = [52, 94, 136], S = DIAMOND.slot, R = 122
const row = (cls: string, y: number, label: string, cells: string[], roles: string[] = ['', '', '']) => group(cls,
  text(3, y, label, 'df-muted', TYPE.body) + cells.map((s, i) => text(C[i]!, y, s, `df-mono ${roles[i]}`, TYPE.lead, 'middle')).join(''))
export default gsapScene(ctx => {
  frame(ctx.root,
    group('su-table',
      ['Reaching definitions', 'Live variables', 'Available expressions'].map((s, i) => text(C[i]!, 7, s, 'df-heavy', TYPE.body, 'middle')).join('') +
      `<path d="M2 11H158M2 41H158" fill="none" stroke="${ROLE.line}" stroke-width=".35"/>` +
      row('su-boundary', 22, 'Boundary', ['OUT[entry] = ∅', 'IN[exit] = ∅', 'OUT[entry] = ∅']) +
      row('su-init', 35, 'Initialization', ['OUT[B] = ∅', 'IN[B] = ∅', 'OUT[B] = U'], ['', '', 'df-warn df-heavy']) +
      group('su-transfer', text(3, 52, 'Transfer', 'df-muted', TYPE.body) + text(3, 57.5, 'function', 'df-muted', TYPE.body) +
        text(C[1]!, 54, 'OUT/IN = gen ∪ (IN/OUT − kill)', 'df-mono', TYPE.lead, 'middle') +
        text(C[0]!, 67, 'IN → OUT', 'df-mono df-accent', TYPE.body, 'middle') + text(C[1]!, 67, 'OUT → IN', 'df-mono df-accent', TYPE.body, 'middle') +
        text(C[2]!, 67, 'IN → OUT', 'df-mono df-accent', TYPE.body, 'middle'))) +
    group('su-reuse', diamond('su-d', { top: 't = e¹⁶ * x', left: ['x = …', 't = e¹⁶ * x'], join: 'c = t' }) +
      text(R, 12, '✓ All paths', 'df-ok', TYPE.body) + text(R + 4, 17.5, 'evaluate e¹⁶*x', '', TYPE.body) +
      text(R, 27, '✓ x not redefined', 'df-ok', TYPE.body) + text(R + 4, 32.5, 'after it', '', TYPE.body) +
      text(R, 47, 'forward · ∩', 'df-accent', TYPE.body) + text(R, 53, 'OUT[B] = U', 'df-mono df-warn', TYPE.body) +
      text(R, 68, 'Reuse t', 'df-ok df-heavy', TYPE.lead)) +
    factChip('su-left', S.low.x, S.low.y) + factChip('su-right', S.right.x, S.right.y) + factChip('su-meet', S.meet.x, S.meet.y))
  const { tl, q, T, hideAtStart, show, hide, move } = tools(ctx)
  hideAtStart('.su-init,.su-transfer,.su-reuse,.su-left,.su-right,.su-meet')
  for (const s of q('.su-left,.su-right')) s.setAttribute('data-behind', '')
  // initialization: may analyses start empty; available expressions starts at U.
  show('.su-init', 1, .1)
  // transfer: one equation, read in each analysis's direction.
  show('.su-transfer', 2, .1)
  // reuse: the opening program, its two incoming facts meeting before c = t.
  hide('.su-table', 3, 0); show('.su-reuse', 3, .1)
  show('.su-left', 3, .26); show('.su-right', 3, .3)
  move('.su-left', S.meet.x - S.low.x, S.meet.y - S.low.y, 3, .38)
  move('.su-right', S.meet.x - S.right.x, S.meet.y - S.right.y, 3, .5)
  tl.set(q('.su-meet'), { opacity: 1 }, T(3, .74)); tl.set(q('.su-left,.su-right'), { opacity: 0 }, T(3, .74))
  return tl
})
