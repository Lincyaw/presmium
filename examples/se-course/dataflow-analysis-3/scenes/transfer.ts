import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, ROLE, SOFT, text, tools, TYPE } from './kit.ts'

// IN[B] ← B ← OUT[B]. The block first holds v = 2 (case 3); in `generate` k = v is put before it (case 6).
// The demand v copies out of OUT[B] (OUT keeps its member), meets the definition and stops; the read starts a new v
// that goes over the block into IN[B]. The formula below grows with each operation.
const WORDS = {
  in: 'IN[B]', out: 'OUT[B]', b: 'B', define: 'v = 2', read: 'k = v', v: 'v', empty: '{ }',
  def1: 'def_B = {v}', def2: 'def_B = {k, v}', use1: 'use_B = { }', use2: 'use_B = {v}',
  kill: 'OUT[B] − def_B = { }', gen: 'use_B ∪ (OUT[B] − def_B) = {v}',
  equation: 'IN[B] = use_B ∪ (OUT[B] − def_B)', successors: 'OUT[B] = ∪ IN[S]  ·  S: each successor of B',
  ask: 'IN[B] = ?',
}
const LANE = 96, LINE_Y = [25, 35.5], LIFT = 5.25
const token = (cls: string, behind = false) =>
  `<g class="${cls}"${behind ? ' data-behind' : ''}><circle cx="0" cy="0" r="3.1" fill="${ROLE.surface}" stroke="${ROLE.abstract}" stroke-width=".6"/>${text(0, 1.2, WORDS.v, 'df-heavy', TYPE.body, 'middle')}</g>`
export default gsapScene(ctx => {
  frame(ctx.root,
    text(22, 8, WORDS.in, 'df-heavy', TYPE.lead, 'middle') + text(80, 8, WORDS.b, 'df-heavy', TYPE.lead, 'middle') + text(138, 8, WORDS.out, 'df-heavy', TYPE.lead, 'middle') +
    card(6, 16, 32, 24) + card(56, 16, 48, 24) + card(122, 16, 32, 24) +
    line(121, 28, 105.5, 28) + line(55, 28, 39.5, 28) +
    group('tr-define', group('tr-hit-def', card(58, LINE_Y[1]! - 5.2, 44, 7.6, '', ROLE.danger, SOFT.danger)) +
    group('tr-hit-read', card(58, LINE_Y[0]! - 5.2, 44, 7.6, '', ROLE.accent, SOFT.accent)) +
    text(62, LINE_Y[1]!, WORDS.define, 'df-mono', TYPE.lead)) +
    group('tr-read', text(62, LINE_Y[0]!, WORDS.read, 'df-mono', TYPE.lead)) +
    group('tr-sets-1', text(80, 46, WORDS.def1, 'df-mono df-muted', TYPE.small, 'middle') + text(80, 51.5, WORDS.use1, 'df-mono df-muted', TYPE.small, 'middle')) +
    group('tr-sets-2', text(80, 46, WORDS.def2, 'df-mono df-muted', TYPE.small, 'middle') + text(80, 51.5, WORDS.use2, 'df-mono df-muted', TYPE.small, 'middle')) +
    group('tr-in-ask', text(22, 29.6, '?', 'df-muted df-heavy', TYPE.lead, 'middle')) +
    group('tr-in-empty', text(22, 29.6, WORDS.empty, 'df-mono df-danger df-heavy', TYPE.lead, 'middle')) +
    `<g transform="translate(138 28)">${token('tr-out')}</g>` +
    token('tr-copy', true) + token('tr-fresh', true) +
    card(6, 56, 148, 18, '', ROLE.line, ROLE.sunk) +
    group('tr-f-ask', text(80, 66.6, WORDS.ask, 'df-mono df-muted', TYPE.lead, 'middle')) +
    group('tr-f-kill', text(80, 66.6, WORDS.kill, 'df-mono', TYPE.lead, 'middle')) +
    group('tr-f-gen', text(80, 66.6, WORDS.gen, 'df-mono', TYPE.lead, 'middle')) +
    group('tr-f-eq', text(80, 63.4, WORDS.equation, 'df-mono df-heavy', TYPE.lead, 'middle') + text(80, 70.6, WORDS.successors, 'df-mono', TYPE.body, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.tr-hit-def,.tr-hit-read,.tr-read,.tr-sets-2,.tr-in-empty,.tr-copy,.tr-fresh,.tr-f-kill,.tr-f-gen,.tr-f-eq')
  ctx.gsap.set(q('.tr-copy'), { x: 138, y: 28 })
  ctx.gsap.set(q('.tr-define'), { y: -LIFT })
  ctx.gsap.set(q('.tr-fresh'), { x: LANE, y: LINE_Y[0]! - 1.3 })
  // kill: a copy of v leaves OUT[B], enters B in its lane and stops at v = 2.
  tl.to(q('.tr-copy'), { opacity: 1, duration: D(1, .06) }, T(1, .06))
  tl.to(q('.tr-copy'), { motionPath: { path: `M138 28L110 28L${LANE} ${LINE_Y[1]! - 1.3 - LIFT}` }, duration: D(1, .26), ease: 'power2.inOut' }, T(1, .1))
  show('.tr-hit-def', 1, .38)
  tl.to(q('.tr-copy circle'), { stroke: ctx.color('danger'), duration: D(1, .06) }, T(1, .4))
  tl.to(q('.tr-copy'), { opacity: 0, duration: D(1, .08) }, T(1, .48))
  hide('.tr-in-ask', 1, .5); show('.tr-in-empty', 1, .54)
  hide('.tr-f-ask', 1, .54); show('.tr-f-kill', 1, .58)
  // generate: k = v goes before v = 2; its read starts a new demand that travels over B into IN[B].
  tl.to(q('.tr-define'), { y: 0, duration: D(2, .12), ease: 'power2.inOut' }, T(2, .02))
  show('.tr-read', 2, .16, { y: -2 })
  hide('.tr-sets-1', 2, .04); show('.tr-sets-2', 2, .08)
  show('.tr-hit-read', 2, .24)
  tl.to(q('.tr-fresh'), { opacity: 1, duration: D(2, .06) }, T(2, .3))
  tl.to(q('.tr-fresh'), { motionPath: { path: `M${LANE} ${LINE_Y[0]! - 1.3}L${LANE} 12.4L22 12.4L22 28` }, duration: D(2, .3), ease: 'power2.inOut' }, T(2, .34))
  hide('.tr-in-empty', 2, .5)
  hide('.tr-f-kill', 2, .62); show('.tr-f-gen', 2, .66)
  // equation: the two rules, the block rule and the control-flow rule.
  hide('.tr-hit-def,.tr-hit-read', 3, .02)
  hide('.tr-f-gen', 3, .04); show('.tr-f-eq', 3, .12)
  return tl
})
