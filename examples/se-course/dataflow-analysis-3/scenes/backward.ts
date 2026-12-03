import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  block: 'B', left: 'S₁: … = v', right: 'S₂: …', input: 'IN[B]', output: 'OUT[B]',
  cfg: 'Control-flow graph (CFG)', before: 'Live before B', after: 'Live after B',
  leftIn: 'IN[S₁] = {v}', rightIn: 'IN[S₂] = ∅', v: 'v', unknown: '?', out: 'OUT[B] = {v}',
  may: 'One successor is enough', forward: 'Control flows forward', reverse: 'Demand flows backwards',
}
export default gsapScene(ctx => {
  frame(ctx.root,
    text(8, 7, WORDS.cfg, 'df-muted', TYPE.small) +
    rect(66, 13, 28, 12) + text(80, 21, WORDS.block, 'df-heavy', TYPE.lead, 'middle') +
    arrow('M72 25L43 43', 43, 43, 'bw-control bw-left') + arrow('M88 25L119 43', 119, 43, 'bw-control bw-right') +
    rect(24, 45, 38, 12) + text(43, 53, WORDS.left, 'df-mono', TYPE.body, 'middle') +
    rect(101, 45, 38, 12) + text(120, 53, WORDS.right, 'df-mono', TYPE.body, 'middle') +
    text(53, 15, WORDS.input, 'df-muted', TYPE.small, 'end') + text(107, 27, WORDS.output, 'df-muted', TYPE.small) +
    text(53, 21, WORDS.before, 'df-muted', TYPE.small, 'end') + text(107, 33, WORDS.after, 'df-muted', TYPE.small) +
    group('bw-demand', chip(32, 32, WORDS.v, 'bw-token', ROLE.abstract, 12)) +
    group('bw-local', text(43, 65, WORDS.leftIn, 'df-accent', TYPE.small, 'middle') +
      text(120, 65, WORDS.rightIn, 'df-muted', TYPE.small, 'middle')) +
    group('bw-out', text(80, 42, WORDS.out, 'df-accent df-heavy', TYPE.body, 'middle')) +
    group('bw-may', text(80, 74, WORDS.may, 'df-heavy', TYPE.body, 'middle')) +
    group('bw-directions', text(8, 74, WORDS.forward, 'df-muted', TYPE.small) + text(98, 74, WORDS.reverse, 'df-accent', TYPE.small)) +
    `<path class="bw-reverse" d="M51 42L73 28" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/><path class="bw-reverse" d="M70 28L73 28L72 31" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`)
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.bw-demand,.bw-local,.bw-out,.bw-may,.bw-directions,.bw-reverse')
  show('.bw-local', 1, .15); show('.bw-demand', 1, .26)
  tl.to(q('.bw-token'), { x: 35, y: -5, duration: D(2, .24), ease: 'power2.inOut' }, T(2, .13))
  show('.bw-out', 2, .47); show('.bw-may', 2, .55)
  hide('.bw-may', 3)
  show('.bw-reverse', 3, .18); show('.bw-directions', 3, .43)
  return tl
})
