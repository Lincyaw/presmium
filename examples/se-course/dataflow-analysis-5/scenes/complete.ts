import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, mark, pos } from './lattice.ts'

// Page `complete`: every subset has ⊔ and ⊓; top ⊤ = ⊔P, bottom ⊥ = ⊓P; every finite lattice is complete.
const TOP = pos(7), BOT = pos(0)

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 71, 70) +
    text(7, 11, 'complete lattice (P, ⊑):', 'df5-heavy', TYPE.body) + text(7, 18, '∀S ⊆ P:  ⊔S and ⊓S exist', '', TYPE.body) +
    group('cl-pair', text(7, 29, 'S = {{a}, {b}}', 'df5-first df5-heavy', TYPE.body) + text(7, 35.5, '⊔S = {a,b},  ⊓S = ∅', '', TYPE.body)) +
    group('cl-subset', text(7, 45.5, 'S = {{a}, {b}, {c}}', 'df5-first df5-heavy', TYPE.body) + text(7, 52, '⊔S = {a,b,c},  ⊓S = ∅', '', TYPE.body) +
      text(7, 58.5, 'bounds ∈ P, not necessarily ∈ S', 'df5-muted', TYPE.body)) +
    group('cl-finite', text(7, 68.5, 'finite lattice ⟹ complete', 'df5-ok df5-heavy', TYPE.lead)) +
    lattice('cl', { under: mark(1, 'cl-a', ROLE.first) + mark(2, 'cl-b', ROLE.first) + mark(3, 'cl-c', ROLE.first) +
      mark(4, 'cl-j2', ROLE.accent) + mark(7, 'cl-j3', ROLE.accent) + mark(0, 'cl-m', ROLE.compare) }) +
    group('cl-top', text(TOP.x + 13, TOP.y + 1.2, '⊤ = ⊔P  top', 'df5-accent df5-heavy', TYPE.body)) +
    group('cl-bot', text(BOT.x + 13, BOT.y + 1.2, '⊥ = ⊓P  bottom', 'df5-compare df5-heavy', TYPE.body)),
  )
  const { tl, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.cl-pair,.cl-subset,.cl-finite,.cl-a,.cl-b,.cl-c,.cl-j2,.cl-j3,.cl-m,.cl-top,.cl-bot')
  // pair: the familiar pair and its bounds
  show('.cl-a,.cl-b', 0, .1); show('.cl-j2,.cl-m', 0, .35); show('.cl-pair', 0, .55)
  // subset: a third element; the join moves up to {a,b,c}
  show('.cl-c', 1, .08); hide('.cl-j2', 1, .3); show('.cl-j3', 1, .45); show('.cl-subset', 1, .62)
  // extrema: top and bottom of the whole lattice
  hide('.cl-a,.cl-b,.cl-c', 2, 0); show('.cl-top', 2, .25); show('.cl-bot', 2, .45)
  // finite: every finite lattice is complete
  show('.cl-finite', 3, .2)
  return tl
})
