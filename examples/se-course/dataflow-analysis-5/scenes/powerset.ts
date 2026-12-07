import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, text, tick, tools, TYPE } from './kit.ts'
import { lattice, mark, SETS, trace } from './lattice.ts'

// Page `powerset`: the eight subsets of {a,b,c}, ordered by ⊆ (a poset), a chain and an incomparable pair.
const RANK = [0, 1, 1, 1, 2, 2, 2, 3]

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 71, 70) +
    group('pw-intro', text(7, 12, 'S = {a, b, c}', 'df5-heavy', TYPE.lead) + text(7, 20, 'P(S): all 2³ = 8 subsets', '', TYPE.body)) +
    group('pw-poset', text(7, 31, '⊑ = ⊆ (subset)', 'df5-heavy df5-accent', TYPE.body) +
      ['(1) Reflexivity', '(2) Antisymmetry', '(3) Transitivity'].map((s, i) => tick(8.5, 37.3 + i * 6.3) + text(13, 38.5 + i * 6.3, s, '', TYPE.body)).join('')) +
    group('pw-chain', text(7, 61, '{a} ⊆ {a,b} ⊆ {a,b,c}', 'df5-first df5-heavy', TYPE.body)) +
    group('pw-incomparable', text(7, 68.5, '{a}, {b}: incomparable', 'df5-warn df5-heavy', TYPE.body)) +
    lattice('pw', { under: mark(1, 'pw-m-a', ROLE.first) + mark(4, 'pw-m-ab', ROLE.first) + mark(7, 'pw-m-abc', ROLE.first) + mark(2, 'pw-m-b', ROLE.warn) + mark(1, 'pw-m-a2', ROLE.warn) }) +
    trace(1, 4, 'pw-t-1', ROLE.first) + trace(4, 7, 'pw-t-2', ROLE.first),
  )
  const { tl, q, T, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.pw-poset,.pw-chain,.pw-incomparable,.pw-m-a,.pw-m-ab,.pw-m-abc,.pw-m-b,.pw-m-a2')
  // sets: the subsets appear rank by rank, ∅ first
  SETS.forEach((_, i) => { hideAtStart(`.pw-n-${i}`); show(`.pw-n-${i}`, 0, .12 + RANK[i]! * .2) })
  // order: the cover edges draw from the bottom up; ⊆ is a partial order
  ctx.gsap.set(q('.pw-e'), { drawSVG: '0%' })
  tl.to(q('.pw-e'), { drawSVG: '100%', duration: .6, stagger: .05, ease: 'power2.inOut' }, T(1, .04))
  show('.pw-poset', 1, .55)
  // compare: a chain upward from {a}
  show('.pw-m-a', 2, .05); draw('.pw-t-1', 2, .18); show('.pw-m-ab', 2, .36); draw('.pw-t-2', 2, .48); show('.pw-m-abc', 2, .66); show('.pw-chain', 2, .8)
  // incomparable: {a} and {b} on different branches
  hide('.pw-m-a,.pw-m-ab,.pw-m-abc,.pw-t-1,.pw-t-2', 3, 0)
  show('.pw-m-a2', 3, .14); show('.pw-m-b', 3, .3); show('.pw-incomparable', 3, .55)
  return tl
})
