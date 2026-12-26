import { gsapScene } from '@lincyaw/addon-motion/scene'
import { DIAMOND, diamond, factChip } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// The source diamond, one program point at a time: the fact after the top, after x = …, after the recomputation,
// on the right edge, then both meeting before c. A ledger on the right names each step's cause.
const S = DIAMOND.slot, R = 122
const code = (x: number, y: number, body: string, anchor = 'start') =>
  `<text class="df-mono" x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${TYPE.lead}px">${body}</text>`
const T_ = '<tspan class="df-accent df-heavy">t</tspan>'
const entry = (k: number, y: number, head: string, role: string, tail: string) =>
  group(`pa-log-${k}`, text(R, y, head, role, TYPE.body) + text(R + 4, y + 5.5, tail, '', TYPE.body))
export default gsapScene(ctx => {
  frame(ctx.root, diamond('pa') +
    factChip('pa-top', S.top.x, S.top.y) + factChip('pa-right', S.right.x, S.right.y) +
    factChip('pa-mid-old', S.top.x, S.top.y) + factChip('pa-mid', S.mid.x, S.mid.y, '{ }', ROLE.danger) +
    factChip('pa-low', S.low.x, S.low.y) + factChip('pa-meet', S.meet.x, S.meet.y) +
    group('pa-cap', text(S.meet.x + 11, S.meet.y - 2, '∩', 'df-accent df-heavy', TYPE.lead, 'middle')) +
    `<rect class="pa-ring" x="${DIAMOND.join.x - 1.2}" y="${DIAMOND.join.y - 1.2}" width="${DIAMOND.join.w + 2.4}" height="${DIAMOND.join.h + 2.4}" rx="2.6" fill="none" stroke="${ROLE.ok}" stroke-width=".7"/>` +
    entry(0, 8, 'gen', 'df-ok df-heavy', 'top evaluates') +
    entry(1, 22, 'kill', 'df-danger df-heavy', 'x = … on left') +
    entry(2, 36, 'gen', 'df-ok df-heavy', 'b = e¹⁶ * x') +
    entry(3, 50, '∩', 'df-accent df-heavy', 'in both: available') +
    entry(4, 64, 'reuse', 'df-accent df-heavy', 'c = t') +
    group('pa-t-top', code(68, 8.6, `a = ${T_} = e¹⁶ * x`, 'middle')) +
    group('pa-t-left', code(30, DIAMOND.line(1) + 1.4, `b = ${T_} = e¹⁶ * x`)) +
    group('pa-t-join', code(68, 69.6, `c = ${T_}`, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide, move } = tools(ctx)
  hideAtStart('.pa-top,.pa-right,.pa-mid-old,.pa-mid,.pa-low,.pa-meet,.pa-cap,.pa-ring,[class^="pa-log-"],.pa-t-top,.pa-t-left,.pa-t-join')
  for (const s of q('.pa-mid-old,.pa-low,.pa-right')) s.setAttribute('data-behind', '')
  // top: the evaluation generates the fact on its left edge, then on its right edge.
  show('.pa-log-0', 0, .02)
  show('.pa-top', 0, .1, { y: -6 })
  show('.pa-right', 0, .36, { y: -28 })
  // kill: x = … turns red; the incoming fact enters the block and is dropped.
  show('.pa-log-1', 1, .02)
  tl.to(q('.pa-left-0'), { fill: ctx.color('danger'), duration: D(1, .1) }, T(1, .06))
  tl.set(q('.pa-mid-old'), { opacity: 1 }, T(1, .2))
  move('.pa-mid-old', S.mid.x - S.top.x, S.mid.y - S.top.y, 1, .2)
  tl.to(q('.pa-mid-old'), { opacity: 0, duration: D(1, .1) }, T(1, .55))
  show('.pa-mid', 1, .6)
  // regen: the next statement evaluates again with the new x.
  show('.pa-log-2', 2, .02)
  tl.to(q('.pa-left-1'), { fill: ctx.color('ok'), duration: D(2, .1) }, T(2, .06))
  show('.pa-low', 2, .22, { y: -7 })
  // join: the two incoming facts meet before c; their intersection keeps the expression.
  move('.pa-low', S.meet.x - S.low.x, S.meet.y - S.low.y, 3, .02)
  move('.pa-right', S.meet.x - S.right.x, S.meet.y - S.right.y, 3, .26)
  tl.set(q('.pa-meet,.pa-cap'), { opacity: 1 }, T(3, .5)); tl.set(q('.pa-low,.pa-right'), { opacity: 0 }, T(3, .5))
  show('.pa-ring', 3, .56); show('.pa-log-3', 3, .64)
  // temporary: t holds the result on both paths; c reads t.
  hide('.pa-top-text', 4, .04); show('.pa-t-top', 4, .1)
  hide('.pa-left-1', 4, .26); show('.pa-t-left', 4, .32)
  hide('.pa-join-text', 4, .5); show('.pa-t-join', 4, .56)
  show('.pa-log-4', 4, .7)
  return tl
})
