import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, mark, pos, trace } from './lattice.ts'

// Page `bounds`: S = {{a},{b},{a,b}} inside P = P({a,b,c}); its upper bounds and its lower bound.
// Colours: S = category-1, upper bound = accent, lower bound = category-3.
const A = pos(1), B = pos(2), AB = pos(4)
// The region S around {a}, {b} and {a,b}.
const REGION = `M${AB.x - 14} ${AB.y - 6.5}H${AB.x + 14}V${A.y - 7}H${B.x + 14}V${B.y + 6.5}H${A.x - 14}Z`

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 71, 70) +
    group('bd-s', text(7, 12, 'S = {{a}, {b}, {a,b}}', 'df5-first df5-heavy', TYPE.body) + text(7, 19, 'S ⊆ P = P({a,b,c})', 'df5-muted', TYPE.body)) +
    group('bd-upper', text(7, 30, 'upper bound  u ∈ P', 'df5-accent df5-heavy', TYPE.body) + text(7, 37, '∀x ∈ S:  x ⊑ u', '', TYPE.body)) +
    group('bd-lower', text(7, 47, 'lower bound  l ∈ P', 'df5-compare df5-heavy', TYPE.body) + text(7, 54, '∀x ∈ S:  l ⊑ x', '', TYPE.body)) +
    group('bd-ambient', text(7, 63.5, 'in P, not necessarily in S', 'df5-heavy', TYPE.body) + text(7, 70, '{a,b} ∈ S;  {a,b,c}, ∅ ∉ S', 'df5-muted', TYPE.body)) +
    group('bd-region', `<path d="${REGION}" fill="${ROLE.firstSoft}" stroke="${ROLE.first}" stroke-width=".5" stroke-linejoin="round" stroke-dasharray="1.2 .8"/>`) +
    lattice('bd', { under: mark(4, 'bd-u bd-u-ab', ROLE.accent) + mark(7, 'bd-u bd-u-abc', ROLE.accent) + mark(0, 'bd-l', ROLE.compare) }) +
    trace(1, 4, 'bd-tu-1', ROLE.accent) + trace(2, 4, 'bd-tu-2', ROLE.accent) + trace(4, 7, 'bd-tu-3', ROLE.accent) +
    trace(0, 1, 'bd-tl-1', ROLE.compare) + trace(0, 2, 'bd-tl-2', ROLE.compare),
  )
  const { tl, hideAtStart, show, draw } = tools(ctx)
  hideAtStart('.bd-s,.bd-upper,.bd-lower,.bd-ambient,.bd-region,.bd-u,.bd-l')
  // select: the region S in P
  show('.bd-region', 0, .15); show('.bd-s', 0, .45)
  // upper: above every member of S
  show('.bd-upper', 1, .02)
  draw('.bd-tu-1', 1, .18); draw('.bd-tu-2', 1, .3); show('.bd-u-ab', 1, .48); draw('.bd-tu-3', 1, .62); show('.bd-u-abc', 1, .8)
  // lower: below every member of S
  show('.bd-lower', 2, .02)
  draw('.bd-tl-1', 2, .2); draw('.bd-tl-2', 2, .32); show('.bd-l', 2, .55)
  // ambient: the bounds come from P; one of them is in S, two are not
  show('.bd-ambient', 3, .15)
  return tl
})
