import { gsapScene } from '@lincyaw/addon-motion/scene'
import { DIAMOND, diamond, factChip } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// Opening page: the source diamond, a question at the join, the two paths' facts, then t on both paths.
const S = DIAMOND.slot, R = 122
const code = (cls: string, x: number, y: number, body: string, anchor = 'start') =>
  `<text class="${cls} df-mono" x="${x}" y="${y}" text-anchor="${anchor}" style="font-size:${TYPE.lead}px">${body}</text>`
const T_ = '<tspan class="df-accent df-heavy">t</tspan>'
export default gsapScene(ctx => {
  frame(ctx.root, diamond('ru') +
    `<rect class="ru-ask-ring" x="${DIAMOND.join.x - 1.2}" y="${DIAMOND.join.y - 1.2}" width="${DIAMOND.join.w + 2.4}" height="${DIAMOND.join.h + 2.4}" rx="2.6" fill="none" stroke="${ROLE.accent}" stroke-width=".7"/>` +
    group('ru-question', text(R, 24, 'Reuse e¹⁶*x', 'df-accent', TYPE.lead) + text(R, 31, 'at c?', 'df-accent', TYPE.lead)) +
    factChip('ru-fact-left', S.low.x, S.low.y) + factChip('ru-fact-right', S.right.x, S.right.y) +
    factChip('ru-meet', S.meet.x, S.meet.y) +
    group('ru-cond-1', text(R, 12, '✓ All paths', 'df-ok', TYPE.body) + text(R + 4, 17.5, 'evaluate e¹⁶*x', '', TYPE.body)) +
    group('ru-cond-2', text(R, 27, '✓ x not redefined', 'df-ok', TYPE.body) + text(R + 4, 32.5, 'after it', '', TYPE.body)) +
    group('ru-available', text(R, 47, 'Available', 'df-ok df-heavy', TYPE.lead)) +
    group('ru-t-top', code('', 68, 8.6, `a = ${T_} = e¹⁶ * x`, 'middle')) +
    group('ru-t-left', code('', 30, DIAMOND.line(1) + 1.4, `b = ${T_} = e¹⁶ * x`)) +
    group('ru-t-join', code('', 68, 69.6, `c = ${T_}`, 'middle')) +
    group('ru-replace', text(R, 60, 'last result', 'df-muted', TYPE.body) + text(R, 66, 'kept in t', 'df-muted', TYPE.body)))
  const { tl, q, T, D, hideAtStart, show, hide, move } = tools(ctx)
  hideAtStart('.ru-fact-left,.ru-fact-right,.ru-meet,.ru-cond-1,.ru-cond-2,.ru-available,.ru-t-top,.ru-t-left,.ru-t-join,.ru-replace')
  // paths: the left block's last evaluation, then the top evaluation along the right edge.
  show('.ru-fact-left', 1, .06, { y: -7 })
  show('.ru-fact-right', 1, .36, { y: -22 })
  // guarantee: the two facts meet before c; then the two conditions that made them.
  move('.ru-fact-left', S.meet.x - S.low.x, S.meet.y - S.low.y, 2, .02)
  move('.ru-fact-right', S.meet.x - S.right.x, S.meet.y - S.right.y, 2, .26)
  for (const s of ['.ru-fact-left', '.ru-fact-right']) ctx.root.querySelector(s)?.setAttribute('data-behind', '')
  tl.set(q('.ru-meet'), { opacity: 1 }, T(2, .5)); tl.set(q('.ru-fact-left,.ru-fact-right'), { opacity: 0 }, T(2, .5))
  hide('.ru-question', 2, .5)
  tl.to(q('.ru-ask-ring'), { attr: { stroke: ctx.color('ok') }, duration: D(2, .1) }, T(2, .52))
  show('.ru-cond-1', 2, .56); show('.ru-cond-2', 2, .68); show('.ru-available', 2, .8)
  // reuse: t takes the result on both paths, then c reads t.
  hide('.ru-meet', 3, 0)
  hide('.ru-top-text', 3, .04); show('.ru-t-top', 3, .1)
  hide('.ru-left-1', 3, .26); show('.ru-t-left', 3, .32)
  hide('.ru-join-text', 3, .5); show('.ru-t-join', 3, .56)
  show('.ru-replace', 3, .7)
  return tl
})
