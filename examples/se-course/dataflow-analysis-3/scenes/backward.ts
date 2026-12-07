import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, chip, frame, group, line, ROLE, SOFT, text, tools, TYPE } from './kit.ts'

// P (v = 3) flows into block B, whose successors are S1 (reads v) and S2. Control goes down; demand comes up.
const WORDS = {
  p: 'P', value: 'v = 3', b: 'B', unknown: '?', s1: 'S₁', s2: 'S₂', read: '… = v', other: '… …',
  in: 'IN[B]', inAsk: 'IN[B] = {?}', out: 'OUT[B]', outV: 'OUT[B] = {v}', v: 'v',
  inS1: 'IN[S₁] = {v}', inS2: 'IN[S₂] = { }',
  formula: 'OUT[B] = ∪ IN[S]', successors: 'S: each successor of B',
  control: 'Control flow', demand: 'Live information',
}
export default gsapScene(ctx => {
  frame(ctx.root,
    card(30, 3, 28, 10) + text(44, 9.8, WORDS.value, 'df-mono', TYPE.body, 'middle') + text(60, 9.8, WORDS.p, 'df-muted', TYPE.small) +
    line(44, 13, 44, 22, 'bw-control') +
    group('bw-in', text(47, 19, WORDS.in, 'df-muted', TYPE.small)) +
    group('bw-in-ask', text(47, 19, WORDS.inAsk, 'df-accent df-heavy', TYPE.small)) +
    card(30, 22, 28, 12) + text(44, 30.2, WORDS.unknown, 'df-heavy', TYPE.lead, 'middle') + text(60, 29.5, WORDS.b, 'df-muted', TYPE.small) +
    group('bw-out', text(60, 40, WORDS.out, 'df-muted', TYPE.small)) +
    group('bw-out-v', text(60, 40, WORDS.outV, 'df-accent df-heavy', TYPE.small)) +
    line(33, 34, 23, 50, 'bw-control') + line(55, 34, 65, 50, 'bw-control') +
    card(10, 50, 28, 12) + group('bw-s1-hit', card(10, 50, 28, 12, '', ROLE.accent, SOFT.accent)) +
    text(24, 58, WORDS.read, 'df-mono', TYPE.body, 'middle') + text(8, 57.5, WORDS.s1, 'df-muted', TYPE.small, 'end') +
    card(52, 50, 28, 12) + text(66, 58, WORDS.other, 'df-mono df-muted', TYPE.body, 'middle') + text(82, 57.5, WORDS.s2, 'df-muted', TYPE.small) +
    group('bw-local', text(24, 69, WORDS.inS1, 'df-accent', TYPE.small, 'middle') + text(66, 69, WORDS.inS2, 'df-muted', TYPE.small, 'middle')) +
    chip(19, 41.5, WORDS.v, 'bw-token', ROLE.abstract, 8) +
    group('bw-formula', card(96, 6, 60, 20, '', ROLE.line, ROLE.sunk) +
      text(126, 15, WORDS.formula, 'df-mono df-heavy', TYPE.lead, 'middle') + text(126, 22, WORDS.successors, 'df-muted', TYPE.small, 'middle')) +
    group('bw-arrow', line(90, 66, 90, 6, '', ROLE.accent, .9)) +
    group('bw-legend',
      line(98, 38, 98, 46, '', ROLE.line) + text(102, 43.5, WORDS.control, 'df-muted', TYPE.body) +
      line(98, 60, 98, 52, '', ROLE.accent, .9) + text(102, 57.5, WORDS.demand, 'df-accent df-heavy', TYPE.body)))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.bw-in-ask,.bw-out-v,.bw-s1-hit,.bw-local,.bw-token,.bw-formula,.bw-arrow,.bw-legend')
  // one: S1 reads v, so v is live at its entry.
  show('.bw-s1-hit', 1, .08)
  show('.bw-local', 1, .3)
  show('.bw-token', 1, .48)
  // union: the demand climbs the edge to the exit of B; the union rule names what just happened.
  tl.to(q('.bw-token'), { x: 21, y: -6, duration: D(2, .26), ease: 'power2.inOut' }, T(2, .08))
  hide('.bw-out', 2, .36); show('.bw-out-v', 2, .4)
  show('.bw-formula', 2, .6, { y: 2 })
  // direction: control flows down, the analysis moves up; the open question is IN[B].
  draw('.bw-arrow', 3, .06); tl.set(q('.bw-arrow'), { opacity: 1 }, T(3, .06))
  show('.bw-legend', 3, .36)
  hide('.bw-in', 3, .6); show('.bw-in-ask', 3, .64)
  return tl
})
