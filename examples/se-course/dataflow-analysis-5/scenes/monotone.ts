import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, text, tick, tools, TYPE } from './kit.ts'
import { lattice, mark, trace } from './lattice.ts'

// Page `monotone`: x = {a} ⊑ y = {a,b}; g(S) = S ∪ {c} maps them to {a,c} ⊑ {a,b,c}: the order is kept.
// x and g(x): category-1; y and g(y): category-2; an order relation: accent.

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 71, 70) +
    group('mo-in', text(7, 12, 'x = {a}', 'df5-first df5-heavy', TYPE.lead) + text(40, 12, 'y = {a,b}', 'df5-second df5-heavy', TYPE.lead) +
      text(7, 20, 'x ⊑ y', 'df5-accent df5-heavy', TYPE.body)) +
    group('mo-g', text(7, 31, 'g(S) = S ∪ {c}', 'df5-heavy', TYPE.lead)) +
    group('mo-out', text(7, 41, 'g(x) = {a,c}', 'df5-first', TYPE.body) + text(40, 41, 'g(y) = {a,b,c}', 'df5-second', TYPE.body) +
      tick(8.5, 47.3) + text(13, 48.5, 'g(x) ⊑ g(y)', 'df5-accent df5-heavy', TYPE.body)) +
    group('mo-def', `<path d="M7 54H70" stroke="${ROLE.faint}" stroke-width=".3"/>` + text(7, 61, 'monotone f : L → L', 'df5-heavy', TYPE.body) +
      text(7, 68.5, '∀x, y ∈ L:  x ⊑ y ⟹ f(x) ⊑ f(y)', 'df5-ok df5-heavy', TYPE.body)) +
    lattice('mo', { under: mark(1, 'mo-x', ROLE.first) + mark(4, 'mo-y', ROLE.second) + mark(5, 'mo-gx', ROLE.first) + mark(7, 'mo-gy', ROLE.second) }) +
    trace(1, 4, 'mo-r-in', ROLE.accent) + trace(1, 5, 'mo-a-x', ROLE.first) + trace(4, 7, 'mo-a-y', ROLE.second) + trace(5, 7, 'mo-r-out', ROLE.accent),
  )
  const { tl, hideAtStart, show, draw } = tools(ctx)
  hideAtStart('.mo-g,.mo-out,.mo-def,.mo-x,.mo-y,.mo-gx,.mo-gy')
  // inputs: an ordered pair
  show('.mo-x', 0, .1); show('.mo-y', 0, .3); draw('.mo-r-in', 0, .5)
  // apply: the same g moves each input up by adding c
  show('.mo-g', 1, .05); draw('.mo-a-x', 1, .25); draw('.mo-a-y', 1, .5)
  // outputs: the images, still ordered
  show('.mo-gx', 2, .05); show('.mo-gy', 2, .2); draw('.mo-r-out', 2, .4); show('.mo-out', 2, .62)
  // definition
  show('.mo-def', 3, .2)
  return tl
})
