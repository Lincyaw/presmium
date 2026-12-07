import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, card, group, chip, arrow, edge, tools } from './kit.ts'

// One definition, one target point, two routes. D1 and D5 are the two x
// assignments of the running example; the lower route passes D5 and loses D1.
// Route geometry: upper leaves at y 35, lower at y 41; both enter q from the left.
const UP = { y: 12, x0: 54, x1: 116, inY: 31 }
const LO = { y: 64, x0: 54, x1: 116, inY: 45 }
const Q = { x: 124, y: 22, w: 32, h: 30 }
// A chip is 13 x 8; these return its top-left corner for a centre point.
const at = (cx: number, cy: number) => [cx - 6.5, cy - 4] as const
export default gsapScene(ctx => {
  const { root, color } = ctx
  const [ux, uy] = at(UP.x0, 35), [lx, ly] = at(LO.x0, 41), [dx, dy] = at(109, LO.y)
  frame(root, `
    ${card(4, 31, 42, 14, '', ROLE.fact)}${text(25, 40, 'D1: x = p + 1', 'rd-mono', TYPE.lead, 'middle')}
    ${text(25, 27, 'definition of x', 'rd-muted', TYPE.small, 'middle')}
    ${rect(Q.x, Q.y, Q.w, Q.h, 'q-box')}${text(Q.x + Q.w / 2, Q.y - 3, 'point q', 'rd-heavy', TYPE.lead, 'middle')}
    ${group('q-ask', text(Q.x + Q.w / 2, Q.y + 20, '?', 'rd-accent rd-heavy', TYPE.big * 1.4, 'middle'))}
    ${arrow(`M46 35H${UP.x0}V${UP.y}H${UP.x1}V${UP.inY}H${Q.x}`, Q.x, UP.inY, 'q-upper', 'right')}
    ${group('q-reaches', text(85, 8.5, 'D1 reaches q', 'rd-ok', TYPE.small, 'middle'))}
    ${arrow(`M46 41H${LO.x0}V${LO.y}H${LO.x1}V${LO.inY}H${Q.x}`, Q.x, LO.inY, 'q-lower', 'right')}
    ${group('q-d5', `${card(70, 57, 32, 14, '', ROLE.danger)}${text(86, 66, 'D5: x = 4', 'rd-mono', TYPE.lead, 'middle')}`)}
    ${chip(ux, uy, 'D1', 'q-token')}
    ${chip(lx, ly, 'D1', 'q-blocked')}
    ${group('q-cross', edge(`M${62.5 - 7.5} 64H${62.5 + 7.5}`, '', ROLE.danger))}
    ${group('q-killed', text(62, 75, 'D1 killed', 'rd-danger', TYPE.small, 'middle'))}
    ${chip(dx, dy, 'D5', 'q-new', ROLE.ok)}`)
  const { tl, q, T, D, hideAtStart, show, hide, move, draw } = tools(ctx)
  hideAtStart('.q-lower,.q-d5,.q-token,.q-blocked,.q-cross,.q-killed,.q-new,.q-reaches')
  draw('.q-upper', 0, .10)
  // survive: the question mark leaves, then one D1 follows the upper route into q.
  hide('.q-ask', 1, 0)
  show('.q-token', 1, .04)
  move('.q-token', 0, UP.y - 35, 1, .08, .5)
  move('.q-token', UP.x1 - UP.x0, UP.y - 35, 1, .21, .5)
  move('.q-token', UP.x1 - UP.x0, UP.inY - 35, 1, .36, .5)
  move('.q-token', 140 - UP.x0, UP.inY - 35, 1, .47, .5)
  show('.q-reaches', 1, .62)
  tl.to(q('.q-box'), { stroke: color('ok'), duration: D(1, .08) }, T(1, .62))
  // overwrite: the second route and its x assignment appear, then D1 walks into it.
  show('.q-lower', 2, .02)
  draw('.q-lower', 2, .02)
  show('.q-d5', 2, .08)
  show('.q-blocked', 2, .16)
  move('.q-blocked', 0, LO.y - 41, 2, .20, .5)
  move('.q-blocked', 62.5 - LO.x0, LO.y - 41, 2, .32, .5)
  tl.to(q('.q-blocked rect'), { stroke: color('danger'), duration: D(2, .06) }, T(2, .44))
  show('.q-cross', 2, .46)
  show('.q-killed', 2, .48)
  tl.to(q('.q-blocked'), { opacity: .55, duration: D(2, .06) }, T(2, .52))
  // Only after D1 stops does D5 leave its statement for q.
  show('.q-new', 2, .56)
  move('.q-new', LO.x1 - 109, 0, 2, .58, .5)
  move('.q-new', LO.x1 - 109, LO.inY - LO.y, 2, .69, .5)
  move('.q-new', 140 - 109, LO.inY - LO.y, 2, .80, .5)
  return tl
})
