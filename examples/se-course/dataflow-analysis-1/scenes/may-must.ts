import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, chip, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// Two paths with their facts stay in place; copies of the facts go into the two answers. A labelled set picture.
const FACT = { A: ROLE.abstract, B: ROLE.concrete, C: ROLE.negative }
const P1 = { A: 16, B: 33 }, P2 = { A: 116, C: 133 }, PY = 12
const RY = 48, MAY = { A: 18, B: 34, C: 50 }, MUST = { A: 114 }
const result = (cls: string, x: number, head: string, foot: string) => group(cls,
  card(x, 36, 72, 30) + text(x + 36, 43, head, 'df-heavy', TYPE.body, 'middle') + group(`${cls}-q`, text(x + 36, 57, '?', 'df-muted', TYPE.big, 'middle')) +
  group(`${cls}-foot`, text(x + 36, 63.5, foot, 'df-accent', TYPE.small, 'middle')))

export default gsapScene(ctx => {
  frame(ctx.root,
    card(4, 4, 52, 20) + text(8, 9.8, 'Path 1', 'df-muted', TYPE.small) +
    card(104, 4, 52, 20) + text(108, 9.8, 'Path 2', 'df-muted', TYPE.small) +
    chip(P1.A, PY, 'A', '', FACT.A) + chip(P1.B, PY, 'B', '', FACT.B) + chip(P2.A, PY, 'A', '', FACT.A) + chip(P2.C, PY, 'C', '', FACT.C) +
    result('mm-may', 4, 'May: on some path', 'safe = over-approximation') +
    result('mm-must', 84, 'Must: on every path', 'safe = under-approximation') +
    chip(P1.A, PY, 'A', 'mm-copy mm-may-a', FACT.A) + chip(P2.A, PY, 'A', 'mm-copy mm-may-a2', FACT.A) + chip(P1.B, PY, 'B', 'mm-copy mm-may-b', FACT.B) + chip(P2.C, PY, 'C', 'mm-copy mm-may-c', FACT.C) +
    chip(P1.A, PY, 'A', 'mm-copy mm-must-a', FACT.A) + chip(P2.A, PY, 'A', 'mm-copy mm-must-a2', FACT.A) +
    group('mm-both', text(80, 73, 'both are safe', 'df-ok df-heavy', TYPE.body, 'middle')))
  ctx.root.querySelectorAll('.mm-copy').forEach(el => el.setAttribute('data-behind', ''))
  const { tl, q, T, D, hideAtStart, hide, show, move } = tools(ctx)
  hideAtStart('.mm-copy, .mm-may-foot, .mm-must-foot, .mm-both')
  const carry = (cls: string, x0: number, x: number, k: number, f: number) => { tl.set(q(cls), { opacity: 1 }, T(k, f)); move(cls, x - x0, RY - PY, k, f) }
  // may: everything that holds on either path; the second A folds into the first
  hide('.mm-may-q', 1, 0)
  carry('.mm-may-a', P1.A, MAY.A, 1, .04)
  tl.set(q('.mm-may-a2'), { opacity: 1 }, T(1, .2))
  tl.to(q('.mm-may-a2'), { x: MAY.A - P2.A, y: RY - PY, opacity: 0, duration: D(1, .2), ease: 'power2.in' }, T(1, .2))
  carry('.mm-may-b', P1.B, MAY.B, 1, .38); carry('.mm-may-c', P2.C, MAY.C, 1, .52)
  show('.mm-may-foot', 1, .74)
  // must: only what holds on both paths
  hide('.mm-must-q', 2, 0)
  carry('.mm-must-a', P1.A, MUST.A, 2, .06)
  tl.set(q('.mm-must-a2'), { opacity: 1 }, T(2, .22))
  tl.to(q('.mm-must-a2'), { x: MUST.A - P2.A, y: RY - PY, opacity: 0, duration: D(2, .2), ease: 'power2.in' }, T(2, .22))
  show('.mm-must-foot', 2, .5)
  show('.mm-both', 2, .74)
  return tl
})
