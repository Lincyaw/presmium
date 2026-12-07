import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cfg, CFG, NODE, SIGNS } from './data.ts'
import { card, frame, group, ROLE, sign, text, tools, TYPE } from './kit.ts'

// Each part of a dataflow analysis is named in a card on the left and shown acting on the same CFG on the right.
const W = 15, H = 7.5
const fact = (x: number, y: number, label: string, cls: string, role: string) => sign(x - W / 2, y - H / 2, label, cls, role, W, H, TYPE.body)
const AT = { x: { x: 91.5, y: 9 }, xFlow: { x: 83.5, y: 20.5 }, plus: { x: 81.5, y: 44 }, minus: { x: 150.5, y: 44 }, mid: { x: 116, y: 45.5 } }
const part = (cls: string, y: number, title: string, body: string, h = 20) => group(cls,
  card(4, y, 60, h, `${cls}-box`) + text(8, y + 6.6, title, 'df-heavy', TYPE.body) + body)

export default gsapScene(ctx => {
  frame(ctx.root, cfg('an') +
    `<rect class="an-ring" x="${CFG.start.x - NODE.w / 2 - 1.2}" y="${CFG.start.y - NODE.h / 2 - 1.2}" width="${NODE.w + 2.4}" height="${NODE.h + 2.4}" rx="2.4" fill="none" stroke="${ROLE.accent}" stroke-width=".7"/>` +
    part('an-data', 3, '1  Abstraction', SIGNS.map((s, i) => sign(8 + i * 11, 12, s, '', i === 4 ? ROLE.danger : ROLE.abstract, 9, 7.5, TYPE.body)).join('')) +
    part('an-transfer', 27, '2  Transfer function', text(8, 41.5, 'x = 1   ⇒   x = +', 'df-mono', TYPE.lead)) +
    part('an-flow', 51, '3  Control-flow handling', text(8, 63.6, 'carry along edges', 'df-muted', TYPE.small) + group('an-merge-rule', text(8, 70.6, 'merge(+, −) = ⊤', 'df-mono', TYPE.body)), 22.5) +
    fact(AT.x.x, AT.x.y, 'x = +', 'an-x', ROLE.abstract) +
    fact(AT.plus.x, AT.plus.y, 'y = +', 'an-plus', ROLE.abstract) + fact(AT.minus.x, AT.minus.y, 'y = −', 'an-minus', ROLE.negative) +
    fact(AT.mid.x, AT.mid.y, 'y = ⊤', 'an-top', ROLE.abstract))
  const { tl, q, T, D, hideAtStart, show } = tools(ctx)
  hideAtStart('.an-data, .an-transfer, .an-flow, .an-merge-rule, .an-ring, .an-x, .an-plus, .an-minus, .an-top')
  const active = (cls: string, k: number) => tl.to(q(`.${cls}-box`), { stroke: ctx.color('accent'), duration: D(k, .1) }, T(k, .02))
  const done = (cls: string, k: number) => tl.to(q(`.${cls}-box`), { stroke: ctx.color('line-strong'), duration: D(k, .1) }, T(k, .02))
  // data: the signs are what travels through the graph
  show('.an-data', 0, .06); active('an-data', 0)
  // transfer: the statement x = 1 turns into the sign of x
  done('an-data', 1); show('.an-transfer', 1, .04); active('an-transfer', 1)
  show('.an-ring', 1, .22)
  show('.an-x', 1, .42, { x: 4 })
  // flow: the same token travels along the edge out of the statement
  tl.to(q('.an-ring'), { opacity: 0, duration: D(2, .08) }, T(2, .02))
  done('an-transfer', 2); show('.an-flow', 2, .04); active('an-flow', 2)
  tl.to(q('.an-x'), { x: AT.xFlow.x - AT.x.x, y: AT.xFlow.y - AT.x.y, duration: D(2, .2), ease: 'power2.inOut' }, T(2, .2))
  // merge: two branch values meet and become one
  show('.an-plus', 3, .04, { y: -3 }); show('.an-minus', 3, .14, { y: -3 })
  tl.to(q('.an-plus'), { x: AT.mid.x - AT.plus.x, y: AT.mid.y - AT.plus.y, opacity: 0, duration: D(3, .17), ease: 'power2.in' }, T(3, .3))
  tl.to(q('.an-minus'), { x: AT.mid.x - AT.minus.x, y: AT.mid.y - AT.minus.y, opacity: 0, duration: D(3, .17), ease: 'power2.in' }, T(3, .38))
  show('.an-top', 3, .55)
  show('.an-merge-rule', 3, .7, { x: -2 })
  return tl
})
