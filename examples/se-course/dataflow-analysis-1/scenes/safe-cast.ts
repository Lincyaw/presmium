import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const LABEL = { hierarchy:'B and C extend A', b1:'B b = new B();', b2:'a.fld = b;', c1:'C c = new C();', c2:'a.fld = c;', field:'a.fld', cast:'B b′ = (B) a.fld;', safe:'Safe cast', missed:'misses C', notSafe:'Not safe', retained:'keeps B, C' }

export default gsapScene(ctx => {
  frame(ctx.root,
    group('sc-hierarchy', text(80, 7, LABEL.hierarchy, 'df-muted', TYPE.small, 'middle')) +
    group('sc-assign-b', rect(5, 12, 64, 17) + text(9, 18.6, LABEL.b1, 'df-mono', TYPE.small) + text(9, 25, LABEL.b2, 'df-mono', TYPE.small)) +
    group('sc-assign-c', rect(91, 12, 64, 17) + text(95, 18.6, LABEL.c1, 'df-mono', TYPE.small) + text(95, 25, LABEL.c2, 'df-mono', TYPE.small)) +
    group('sc-field', rect(58, 36, 44, 14) + text(80, 33.8, LABEL.field, 'df-mono', TYPE.small, 'middle')) +
    arrow('M37 29L57 41', 57, 41, 'sc-route-b', ROLE.abstract) +
    arrow('M123 29L103 41', 103, 41, 'sc-route-c', ROLE.negative) +
    chip(30, 30, 'B', 'sc-token-b', ROLE.abstract) + chip(118, 30, 'C', 'sc-token-c', ROLE.negative) +
    arrow('M80 51V57', 80, 57, 'sc-to-cast', ROLE.line) +
    group('sc-cast', rect(49, 58, 62, 12) + text(80, 65.8, LABEL.cast, 'df-mono', TYPE.small, 'middle')) +
    group('sc-unsound', text(119, 60, LABEL.safe, 'df-danger', TYPE.body) + text(119, 67, LABEL.missed, 'df-danger', TYPE.small)) +
    group('sc-sound', text(119, 60, LABEL.notSafe, 'df-warn', TYPE.body) + text(119, 67, LABEL.retained, '', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show, hide, draw, move } = tools(ctx)
  hideAtStart('.sc-hierarchy,.sc-assign-b,.sc-assign-c,.sc-field,.sc-token-b,.sc-token-c,.sc-cast,.sc-unsound,.sc-sound')
  draw('.sc-route-b', 0, .2); draw('.sc-route-c', 1, .2); draw('.sc-to-cast', 2, .31)
  show('.sc-hierarchy,.sc-assign-b,.sc-field', 0, .02)
  show('.sc-token-b', 0, .12); move('.sc-token-b', 34, 8, 0, .3)
  show('.sc-assign-c', 1, .02); show('.sc-token-c', 1, .12); move('.sc-token-c', -34, 8, 1, .3)
  tl.to(q('.sc-token-c,.sc-route-c'), {opacity:.14,duration:D(2,.13)},T(2,.04))
  show('.sc-cast', 2, .08); show('.sc-unsound', 2, .55)
  hide('.sc-unsound', 3, 0)
  tl.to(q('.sc-token-c,.sc-route-c'), {opacity:1,duration:D(3,.16)},T(3,.12))
  tl.to(q('.sc-field > rect'), {stroke:ctx.color('warn'),strokeWidth:.8,duration:D(3,.16),autoRound:false},T(3,.31))
  show('.sc-sound', 3, .55)
  return tl
})
