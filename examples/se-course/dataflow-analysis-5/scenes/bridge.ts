import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, node, ROLE, text, tools, TYPE } from './kit.ts'

// Page `bridge`: relate the iterative algorithm to the fixed-point theorem, row by row; then the answer.
const LX = 40, RX = 120, W = 72
const row = (cls: string, y: number, left: string, right: string, q = false) => group(cls,
  node(LX, y, left, '', { w: W, h: 9 }) + text(80, y + 1.6, '↔', q ? 'df5-warn df5-heavy' : 'df5-accent df5-heavy', TYPE.lead, 'middle') +
  node(RX, y, q ? right + ' ?' : right, '', { w: W, h: 9, role: q ? ROLE.warn : ROLE.accent, fill: q ? ROLE.warnSoft : ROLE.accentSoft, sw: .5 }))

export default gsapScene(ctx => {
  frame(ctx.root,
    text(LX, 7, 'iterative algorithm', 'df5-heavy', TYPE.body, 'middle') + text(RX, 7, 'fixed-point theorem', 'df5-heavy df5-accent', TYPE.body, 'middle') +
    row('br-1', 15, 'X = (OUT[n₁], …, OUT[nₖ])', 'element of a lattice Lᵏ') +
    row('br-2', 27, 'F: one iteration (⊔ + transfer)', 'f : L → L') +
    row('br-3', 41, 'OUT never shrinks', '(1) f monotone', true) +
    row('br-4', 53, 'values V finite, k nodes', '(2) L finite', true) +
    group('br-5', card(3, 61, 154, 13) + text(42, 69.5, '⊥ start → least fixed point', 'df5-ok df5-heavy', TYPE.lead, 'middle') +
      text(118, 69.5, '⊤ start → greatest fixed point', 'df5-ok df5-heavy', TYPE.lead, 'middle')),
  )
  const { tl, hideAtStart, show } = tools(ctx)
  hideAtStart('.br-2,.br-3,.br-4,.br-5')
  // state: the OUT tuple is an element of a product lattice
  // map: one iteration is the function
  show('.br-2', 1, .15, { y: 2 })
  // conditions: what must be shown about the algorithm
  show('.br-3', 2, .1, { y: 2 }); show('.br-4', 2, .45, { y: 2 })
  // answer: under those conditions
  show('.br-5', 3, .2)
  return tl
})
