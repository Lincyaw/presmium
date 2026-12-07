import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, mark, pos, trace } from './lattice.ts'

// Page `join-meet`: of the bounds of S = {{a},{b},{a,b}}, the least upper bound and the greatest lower bound.
const A = pos(1), B = pos(2), AB = pos(4)
const REGION = `M${AB.x - 14} ${AB.y - 6.5}H${AB.x + 14}V${A.y - 7}H${B.x + 14}V${B.y + 6.5}H${A.x - 14}Z`

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 71, 70) +
    text(7, 12, 'S = {{a}, {b}, {a,b}}', 'df5-first df5-heavy', TYPE.body) +
    group('jm-cands', text(7, 19.5, 'upper bounds: {a,b}, {a,b,c}', 'df5-accent', TYPE.body) + text(7, 26.5, 'lower bounds: ∅', 'df5-compare', TYPE.body)) +
    group('jm-join', text(7, 38, '⊔S = {a,b}', 'df5-accent df5-heavy', TYPE.lead) + text(7, 44.5, 'least upper bound (lub, join)', 'df5-muted', TYPE.body)) +
    group('jm-meet', text(7, 54, '⊓S = ∅', 'df5-compare df5-heavy', TYPE.lead) + text(7, 60.5, 'greatest lower bound (glb, meet)', 'df5-muted', TYPE.body)) +
    group('jm-ops', text(7, 69.5, '{a} ⊔ {b} = {a,b},  {a} ⊓ {b} = ∅', 'df5-heavy', TYPE.body)) +
    group('jm-region', `<path d="${REGION}" fill="${ROLE.firstSoft}" stroke="${ROLE.first}" stroke-width=".5" stroke-linejoin="round" stroke-dasharray="1.2 .8"/>`) +
    lattice('jm', { under: mark(4, 'jm-u-ab', ROLE.accent) + mark(7, 'jm-u-abc', ROLE.accent) + mark(0, 'jm-l', ROLE.compare) + mark(1, 'jm-pa', ROLE.first) + mark(2, 'jm-pb', ROLE.first) }) +
    trace(4, 7, 'jm-t', ROLE.accent) +
    group('jm-greatest', text(pos(0).x + 13, pos(0).y + 1.2, 'greatest', 'df5-compare df5-heavy', TYPE.body)),
  )
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.jm-join,.jm-meet,.jm-ops,.jm-pa,.jm-pb,.jm-greatest')
  // candidates: the bounds found on the previous page
  show('.jm-u-ab', 0, .1); show('.jm-u-abc', 0, .25); show('.jm-l', 0, .4)
  // join: {a,b} ⊑ {a,b,c}, so {a,b} is the least of the upper bounds
  draw('.jm-t', 1, .08)
  tl.to(q('.jm-u-abc'), { opacity: .25, duration: D(1, .15) }, T(1, .36))
  show('.jm-join', 1, .6)
  // meet: ∅ is the only lower bound, so it is the greatest one
  show('.jm-greatest', 2, .2); show('.jm-meet', 2, .5)
  // operators: for two elements, a ⊔ b and a ⊓ b
  hide('.jm-region', 3, 0); show('.jm-pa,.jm-pb', 3, .18); show('.jm-ops', 3, .5)
  return tl
})
