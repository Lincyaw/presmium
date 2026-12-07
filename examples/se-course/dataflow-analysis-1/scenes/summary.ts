import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cfg } from './data.ts'
import { arrow, card, chip, frame, group, ROLE, sign, text, tools, TYPE } from './kit.ts'

// The two values of the branch become signs, the signs travel through the CFG to the merge, and the two words
// that sum up the lecture stay.
const W = 15, H = 7.5
const fact = (x: number, y: number, label: string, cls: string, role: string) => sign(x - W / 2, y - H / 2, label, cls, role, W, H, TYPE.body)
const ROW = [17, 31], START = 6, SIGN_AT = 38
const AT = [{ x: 76.5, y: 40.5 }, { x: 141.5, y: 40.5 }], MID = { x: 116, y: 45.5 }

export default gsapScene(ctx => {
  frame(ctx.root, cfg('su') +
    group('su-abstraction', text(4, 9, '1  Abstraction', 'df-heavy', TYPE.body) +
      arrow(`M22 ${ROW[0]! + 4.5}H35`, 35, ROW[0]! + 4.5, 'su-map-0', ROLE.line, 'right') + arrow(`M22 ${ROW[1]! + 4.5}H35`, 35, ROW[1]! + 4.5, 'su-map-1', ROLE.line, 'right')) +
    group('su-guide', chip(START, ROW[0]!, '10', '', ROLE.concrete, 14) + chip(START, ROW[1]!, '−1', '', ROLE.concrete, 14)) +
    chip(SIGN_AT, ROW[0]!, '+', 'su-left su-left-0', ROLE.abstract, 14) + chip(SIGN_AT, ROW[1]!, '−', 'su-left su-left-1', ROLE.negative, 14) +
    chip(START, ROW[0]!, '10', 'su-token su-token-0', ROLE.concrete, 14) + chip(START, ROW[1]!, '−1', 'su-token su-token-1', ROLE.concrete, 14) +
    group('su-propagation', text(4, 48, '2  Safe propagation', 'df-heavy', TYPE.body) + text(4, 54, 'transfer · flow · merge', 'df-muted', TYPE.small)) +
    fact(MID.x, MID.y, 'y = ⊤', 'su-top', ROLE.abstract) +
    group('su-conclusion', card(4, 58, 64, 16, '', 'var(--pm-color-accent-soft)', ROLE.accent, .5) +
      text(36, 65, 'Abstraction + Over-approximation', 'df-accent df-heavy', TYPE.body, 'middle') + text(36, 71.4, 'errors found before execution', '', TYPE.small, 'middle')))
  ctx.root.querySelectorAll('.su-token').forEach(el => el.setAttribute('data-behind', ''))
  const { tl, q, T, D, hideAtStart, show, move, draw } = tools(ctx)
  hideAtStart('.su-abstraction, .su-guide, .su-left, .su-propagation, .su-top, .su-conclusion')
  // recall: each concrete value is carried to the right and becomes its sign; a copy of the value stays behind
  show('.su-abstraction', 0, .02)
  tl.set(q('.su-guide'), { opacity: 1 }, T(0, .06))
  ;[0, 1].forEach(i => {
    draw(`.su-map-${i}`, 0, .08 + i * .3)
    move(`.su-token-${i}`, SIGN_AT - START, 0, 0, .14 + i * .3)
    tl.set(q(`.su-token-${i} text`), { textContent: i === 0 ? '+' : '−' }, T(0, .3 + i * .3))
    tl.to(q(`.su-token-${i} rect`), { stroke: ctx.color(i === 0 ? 'category-2' : 'category-3'), duration: D(0, .06) }, T(0, .3 + i * .3))
  })
  // propagate: each sign goes to its branch, then both meet at the merge
  show('.su-propagation', 1, .02)
  ;[0, 1].forEach(i => { tl.set(q(`.su-left-${i}`), { opacity: 1 }, T(1, .08 + i * .2)); move(`.su-token-${i}`, AT[i]!.x - START, AT[i]!.y - ROW[i]!, 1, .08 + i * .2) })
  ;[0, 1].forEach(i => tl.to(q(`.su-token-${i}`), { x: MID.x - 7 - START, y: MID.y - 4.5 - ROW[i]!, opacity: 0, duration: D(1, .15), ease: 'power2.in' }, T(1, .5 + i * .08)))
  show('.su-top', 1, .72)
  // conclude
  show('.su-conclusion', 2, .1, { y: 2 })
  return tl
})
