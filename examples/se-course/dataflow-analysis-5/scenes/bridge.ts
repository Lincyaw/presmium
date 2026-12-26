import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, node, ROLE, text, tools, TYPE } from './kit.ts'

// Page `bridge`: relate the iterative algorithm to the fixed-point theorem, row by row; then the answer.
const LX = 40, RX = 120, W = 72
const row = (cls: string, y: number, left: string, right: string, condition = false) => group(cls,
  node(LX, y, left, '', { w: W, h: 9 }) + text(80, y + 1.6, condition ? '⇒' : '↔', 'df5-accent df5-heavy', TYPE.lead, 'middle') +
  node(RX, y, right, '', { w: W, h: 9, role: condition ? ROLE.ok : ROLE.accent, fill: condition ? ROLE.okSoft : ROLE.accentSoft, sw: .5 }))

export default gsapScene(ctx => {
  frame(ctx.root,
    text(LX, 7, 'forward may analysis', 'df5-heavy', TYPE.body, 'middle') + text(RX, 7, 'fixed-point theorem', 'df5-heavy df5-accent', TYPE.body, 'middle') +
    row('br-1', 15, 'X = (OUT[n₁], …, OUT[nₖ])', 'X ∈ Lᵏ, ordered by ⊆ per block') +
    row('br-2', 26, 'One sweep: union, then gen/kill', 'F : Lᵏ → Lᵏ') +
    row('br-3', 37, 'Union and gen/kill preserve ⊆', 'Monotone: X ⊑ Y ⇒ F(X) ⊑ F(Y)', true) +
    row('br-4', 48, 'k blocks, n possible facts per block', 'Finite lattice: k × n bits', true) +
    group('br-5', card(3, 55, 154, 19) + text(42, 63, '⊥ start → least fixed point', 'df5-ok df5-heavy', TYPE.lead, 'middle') +
      text(118, 63, '⊤ start → greatest fixed point', 'df5-ok df5-heavy', TYPE.lead, 'middle') +
      text(80, 70.5, 'At most k × n sweeps with changes, then one unchanged sweep', '', TYPE.body, 'middle')),
  )
  const { tl, hideAtStart, show } = tools(ctx)
  hideAtStart('.br-2,.br-3,.br-4,.br-5')
  // state: the OUT tuple is an element of a product lattice
  // map: one iteration is the function
  show('.br-2', 1, .15, { y: 2 })
  // conditions: what must be shown about the algorithm
  show('.br-3,.br-4', 2, .1, { y: 2 })
  // answer: under those conditions
  show('.br-5', 3, .2)
  return tl
})
