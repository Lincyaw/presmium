import { gsapScene } from '@lincyaw/addon-motion/scene'
import { BLOCKS, ROUNDS, setLabel } from './data.ts'
import { card, chip, frame, group, line, ROLE, SOFT, text, tools, TYPE } from './kit.ts'

// B4 once more: the incoming x and y each travel down their own lane to the first statement that touches them.
// The answer stays on screen while the rules line up below it.
const b4 = BLOCKS.find(b => b.id === 'B4')!, final = ROUNDS[2]!
const WORDS = {
  ask: 'At IN[B4], which old value is live?', block: 'B4', x: 'x', y: 'y',
  xAnswer: 'old x: dead', yAnswer: 'old y: live', input: `IN[B4] = ${setLabel(final.input.B4!)}`,
  rules: [['OUT[B] =', '∪ IN[S]'], ['− def_B'], ['+ use_B'], ['repeat until', 'no IN changes'], ['dead value', '→ reuse register']],
}
const LINE_Y = [27, 37.5], LANE = { x: 92, y: 102 }
export default gsapScene(ctx => {
  frame(ctx.root,
    text(80, 6, WORDS.ask, 'df-heavy', TYPE.lead, 'middle') +
    card(44, 18, 68, 25) + text(44, 15.5, WORDS.block, 'df-muted', TYPE.small) +
    group('tk-hit-x', card(46, LINE_Y[0]! - 5.2, 64, 7.6, '', ROLE.danger, SOFT.danger)) +
    group('tk-hit-y', card(46, LINE_Y[1]! - 5.2, 64, 7.6, '', ROLE.accent, SOFT.accent)) +
    b4.code.map((s, i) => text(50, LINE_Y[i]!, s, 'df-mono', TYPE.lead)).join('') +
    `<path d="M${LANE.x} 19V${LINE_Y[0]! - 4}M${LANE.y} 19V${LINE_Y[1]! - 4}" fill="none" stroke="${ROLE.line}" stroke-width=".35" stroke-dasharray="1 1"/>` +
    chip(LANE.x - 4, 8.5, WORDS.x, 'tk-x', ROLE.concrete, 8).replace('<g ', '<g data-behind ') +
    chip(LANE.y - 4, 8.5, WORDS.y, 'tk-y', ROLE.concrete, 8).replace('<g ', '<g data-behind ') +
    group('tk-x-answer', text(118, LINE_Y[0]! + .5, WORDS.xAnswer, 'df-danger df-heavy', TYPE.body)) +
    group('tk-y-answer', text(118, LINE_Y[1]! + .5, WORDS.yAnswer, 'df-accent df-heavy', TYPE.body)) +
    group('tk-in', text(78, 50, WORDS.input, 'df-mono df-accent df-heavy', TYPE.body, 'middle')) +
    WORDS.rules.map((r, i) => group(`tk-rule tk-rule-${i}`, card(6 + i * 30.5, 56, 26, 16, '', i === 4 ? ROLE.accent : ROLE.line, i === 4 ? SOFT.accent : ROLE.surface) +
      r.map((s, j) => text(19 + i * 30.5, (r.length === 1 ? 65.4 : 62.8) + j * 5, s, i < 3 ? 'df-mono' : '', TYPE.small, 'middle')).join(''))).join('') +
    [0, 1, 2, 3].map(i => line(32.2 + i * 30.5, 64, 36.3 + i * 30.5, 64, `tk-rule-edge tk-rule-edge-${i}`, ROLE.accent)).join(''))
  const { tl, q, T, D, hideAtStart, show } = tools(ctx)
  hideAtStart('.tk-hit-x,.tk-hit-y,.tk-x-answer,.tk-y-answer,.tk-in,.tk-rule,.tk-rule-edge')
  // answer: x first (stops at its definition), then y (reaches its read).
  tl.to(q('.tk-x'), { y: LINE_Y[0]! - 1.3 - 13, duration: D(1, .18), ease: 'power2.inOut' }, T(1, .06))
  show('.tk-hit-x', 1, .24)
  tl.to(q('.tk-x rect'), { stroke: ctx.color('danger'), duration: D(1, .06) }, T(1, .26))
  show('.tk-x-answer', 1, .3)
  tl.to(q('.tk-y'), { y: LINE_Y[1]! - 1.3 - 13, duration: D(1, .2), ease: 'power2.inOut' }, T(1, .38))
  show('.tk-hit-y', 1, .58)
  show('.tk-y-answer', 1, .62)
  show('.tk-in', 1, .76)
  // rules: one card after another, ending with the register reuse they serve.
  for (let i = 0; i < 5; i++) {
    show(`.tk-rule-${i}`, 2, .06 + i * .13, { y: 2 })
    if (i) show(`.tk-rule-edge-${i - 1}`, 2, .02 + i * .13)
  }
  return tl
})
