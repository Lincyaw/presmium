import { gsapScene } from '@lincyaw/addon-motion/scene'
import { branchCard, cfg } from './data.ts'
import { frame, group, ROLE, sign, text, tools, TYPE } from './kit.ts'

// Sign tokens sit under their branch nodes, travel along the incoming edges to the merge, and only after both arrive
// does the merged value replace them. Then x and the merged y enter z = x + y.
const W = 15, H = 7.5
const fact = (x: number, y: number, label: string, cls: string, role: string) => sign(x - W / 2, y - H / 2, label, cls, role, W, H, TYPE.body)
const AT = { plus: { x: 81.5, y: 44 }, minus: { x: 150.5, y: 44 }, left: { x: 103, y: 45.5 }, right: { x: 129, y: 45.5 }, mid: { x: 116, y: 45.5 }, z: { x: 116, y: 69.5 } }
const to = (from: { x: number, y: number }, at: { x: number, y: number }) => ({ x: at.x - from.x, y: at.y - from.y })

export default gsapScene(ctx => {
  frame(ctx.root, branchCard('mg-code') + cfg('mg') +
    fact(AT.plus.x, AT.plus.y, 'y = +', 'mg-plus', ROLE.abstract) + fact(AT.minus.x, AT.minus.y, 'y = −', 'mg-minus', ROLE.negative) +
    fact(AT.mid.x, AT.mid.y, 'y = ⊤', 'mg-top', ROLE.abstract) + fact(AT.left.x, AT.left.y, 'x = +', 'mg-x', ROLE.abstract) +
    fact(AT.z.x, AT.z.y, 'z = ⊤', 'mg-z', ROLE.accent) +
    group('mg-rule', text(4, 67, 'merge(+, −) = ⊤', 'df-mono df-heavy', TYPE.lead)) +
    group('mg-note', text(4, 74, 'merge instead of enumerating all paths', 'df-muted', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show, move } = tools(ctx)
  hideAtStart('.mg-plus, .mg-minus, .mg-top, .mg-x, .mg-z, .mg-rule, .mg-note')
  // branches: each branch gives y its sign
  show('.mg-plus', 0, .1, { y: -3 }); show('.mg-minus', 0, .3, { y: -3 })
  // travel: one token at a time along its edge, stopping short of the merge
  const l = to(AT.plus, AT.left), r = to(AT.minus, AT.right)
  move('.mg-plus', l.x, l.y, 1, .08); move('.mg-minus', r.x, r.y, 1, .4)
  // joined: both arrive at one place and are replaced by the merged value
  const lm = to(AT.plus, AT.mid), rm = to(AT.minus, AT.mid)
  tl.to(q('.mg-plus'), { ...lm, opacity: 0, duration: D(2, .16), ease: 'power2.in' }, T(2, .06))
  tl.to(q('.mg-minus'), { ...rm, opacity: 0, duration: D(2, .16), ease: 'power2.in' }, T(2, .14))
  show('.mg-top', 2, .3)
  show('.mg-rule', 2, .5, { x: -2 })
  // use: x's sign joins the merged y and the statement computes z
  move('.mg-top', AT.right.x - AT.mid.x, 0, 3, .06)
  show('.mg-x', 3, .3, { y: -3 })
  show('.mg-z', 3, .58, { y: -4 })
  show('.mg-note', 3, .74)
  return tl
})
