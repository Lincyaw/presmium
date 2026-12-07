import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, pathArrow, ROLE, text, tools, TYPE } from './kit.ts'
import { GEO, lattice, mark, pos, trace } from './lattice.ts'

// Page `prediction`: g(S) = S ∪ {c} on P({a,b,c}). From ∅: ∅, {c}, {c} (least fixed point). From {a,b,c}: itself (greatest).
const C = pos(3), T = pos(7)
const loop = (x: number, y: number, cls: string, role: string) => pathArrow(`M${x} ${y - 2}C${x + 7} ${y - 6} ${x + 7} ${y + 6} ${x + .4} ${y + 2.1}`, x + 2, y + 3, x + .3, y + 2.1, cls, role, .6)

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 71, 70) +
    text(7, 12, 'g(S) = S ∪ {c}', 'df5-heavy', TYPE.lead) +
    group('pd-q', text(7, 22, 'start at ∅:  fixed point = ?', '', TYPE.body)) +
    group('pd-1', text(7, 33, 'g(∅) = {c}', 'df5-accent df5-heavy', TYPE.lead)) +
    group('pd-2', text(7, 42.5, 'g({c}) = {c}', 'df5-ok df5-heavy', TYPE.lead) + text(7, 49.5, 'least fixed point: {c}', 'df5-ok', TYPE.body)) +
    group('pd-3', text(7, 60, 'g({a,b,c}) = {a,b,c}', 'df5-compare df5-heavy', TYPE.lead) + text(7, 67, 'greatest fixed point: {a,b,c}', 'df5-compare', TYPE.body)) +
    lattice('pd', { under: mark(0, 'pd-m0', ROLE.accent) + mark(3, 'pd-m3', ROLE.accent) + mark(3, 'pd-m3ok', ROLE.ok) + mark(7, 'pd-m7', ROLE.compare) }) +
    trace(0, 3, 'pd-t', ROLE.accent) +
    loop(C.x + GEO.w / 2, C.y, 'pd-loop-c', ROLE.ok) + loop(T.x + GEO.w / 2, T.y, 'pd-loop-t', ROLE.compare),
  )
  const { tl, hideAtStart, show, draw } = tools(ctx)
  hideAtStart('.pd-1,.pd-2,.pd-3,.pd-m3,.pd-m3ok,.pd-m7')
  // question: start at ∅
  show('.pd-q', 0, .1)
  // first: one application moves ∅ to {c}
  draw('.pd-t', 1, .1); show('.pd-m3', 1, .4); show('.pd-1', 1, .55)
  // stable: g keeps {c}
  draw('.pd-loop-c', 2, .1); show('.pd-m3ok', 2, .35); show('.pd-2', 2, .55)
  // top: start at {a,b,c}; g keeps it
  show('.pd-m7', 3, .05); draw('.pd-loop-t', 3, .25); show('.pd-3', 3, .55)
  return tl
})
