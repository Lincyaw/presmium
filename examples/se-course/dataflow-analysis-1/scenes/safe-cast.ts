import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, card, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const LABEL = { b1:'B b = new B();', b2:'a.fld = b;', c1:'C c = new C();', c2:'a.fld = c;', field:'a.fld', cast:'B b′ = (B) a.fld;' }
// B and C extend A: a small class tree between the two assignments.
const tree = () => group('sc-hierarchy',
  `<path d="M80 9.5L74 15.5M80 9.5L86 15.5" fill="none" stroke="${ROLE.line}" stroke-width=".4"/>` +
  card(76, 3, 8, 6.5) + text(80, 7.6, 'A', 'df-heavy', TYPE.small, 'middle') +
  card(70, 15.5, 8, 6.5, '', ROLE.surface, ROLE.abstract, .5) + text(74, 20.1, 'B', '', TYPE.small, 'middle') +
  card(82, 15.5, 8, 6.5, '', ROLE.surface, ROLE.negative, .5) + text(86, 20.1, 'C', '', TYPE.small, 'middle'))
const verdict = (cls: string, x: number, head: string, tone: string, claim: string, judged: string) => group(cls,
  text(x, 62, head, `${tone} df-heavy`, TYPE.body, 'middle') + text(x, 68.5, claim, '', TYPE.small, 'middle') + text(x, 74, judged, tone, TYPE.small, 'middle'))

export default gsapScene(ctx => {
  frame(ctx.root,
    tree() +
    group('sc-assign-b', rect(4, 9, 58, 18) + text(9, 16.5, LABEL.b1, 'df-mono', TYPE.body) + text(9, 23.5, LABEL.b2, 'df-mono', TYPE.body)) +
    group('sc-assign-c', rect(98, 9, 58, 18) + text(103, 16.5, LABEL.c1, 'df-mono', TYPE.body) + text(103, 23.5, LABEL.c2, 'df-mono', TYPE.body)) +
    group('sc-field', `<rect class="sc-field-box" x="58" y="38" width="44" height="14" rx="2" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width=".35"/>` + text(80, 35.6, LABEL.field, 'df-mono', TYPE.body, 'middle')) +
    arrow('M36 28L57 43', 57, 43, 'sc-route-b', ROLE.abstract) +
    arrow('M124 28L103 43', 103, 43, 'sc-route-c', ROLE.negative) +
    chip(30, 32.5, 'B', 'sc-token-b', ROLE.abstract) + chip(118, 32.5, 'C', 'sc-token-c', ROLE.negative) +
    arrow('M80 53V58', 80, 58, 'sc-to-cast', ROLE.line) +
    group('sc-cast', `<rect class="sc-cast-box" x="50" y="59" width="60" height="12" rx="2" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width=".35"/>` + text(80, 66.4, LABEL.cast, 'df-mono', TYPE.body, 'middle')) +
    verdict('sc-unsound', 27, 'Unsound', 'df-danger', '“Safe cast”', 'wrong conclusion') +
    verdict('sc-sound', 133, 'Sound', 'df-ok', '“Not safe”', 'correct conclusion'))
  const { tl, q, T, D, hideAtStart, show, draw, move } = tools(ctx)
  hideAtStart('.sc-hierarchy,.sc-assign-b,.sc-assign-c,.sc-field,.sc-token-b,.sc-token-c,.sc-cast,.sc-unsound,.sc-sound')
  draw('.sc-route-b', 0, .2); draw('.sc-route-c', 1, .2); draw('.sc-to-cast', 2, .31)
  show('.sc-hierarchy,.sc-assign-b,.sc-field', 0, .02)
  show('.sc-token-b', 0, .12); move('.sc-token-b', 31, 8, 0, .3)
  show('.sc-assign-c', 1, .02); show('.sc-token-c', 1, .12); move('.sc-token-c', -37, 8, 1, .3)
  // unsound: the C possibility is dropped before the cast is judged
  tl.to(q('.sc-token-c,.sc-route-c'), {opacity:.14,duration:D(2,.13)},T(2,.04))
  show('.sc-cast', 2, .08); show('.sc-unsound', 2, .55, { x: 2 })
  // sound: C comes back, the field holds both, and the same cast is judged again
  tl.to(q('.sc-token-c,.sc-route-c'), {opacity:1,duration:D(3,.16)},T(3,.08))
  tl.to(q('.sc-field-box'), {stroke:ctx.color('warn'),duration:D(3,.14)},T(3,.3))
  tl.to(q('.sc-cast-box'), {stroke:ctx.color('warn'),duration:D(3,.14)},T(3,.42))
  show('.sc-sound', 3, .55, { x: -2 })
  return tl
})
