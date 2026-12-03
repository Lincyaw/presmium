import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  register: 'Register R', current: 'Current value', value: 'v = 3', later: 'Future use', use: '… = v',
  question: 'Can R be reused now?', keep: 'Keep the current value', read: 'Find a future use',
  backward: 'Propagate demand backwards', reuse: 'Choose a dead value to replace',
}
export default gsapScene(ctx => {
  frame(ctx.root,
    text(11, 12, WORDS.register, 'df-heavy', TYPE.lead) + text(113, 12, WORDS.later, 'df-heavy', TYPE.lead) +
    rect(9, 21, 39, 25) + rect(111, 21, 40, 25) + text(131, 36, WORDS.use, 'df-mono', TYPE.lead, 'middle') +
    text(11, 53, WORDS.current, 'df-muted', TYPE.small) + arrow('M51 33H106', 106, 33, 'ov-path', ROLE.line, 'right') +
    chip(17, 28, WORDS.value, 'ov-value', ROLE.concrete, 24) +
    group('ov-question', text(80, 66, WORDS.question, 'df-accent', TYPE.lead, 'middle')) +
    group('ov-keep', text(80, 66, WORDS.keep, 'df-accent df-heavy', TYPE.lead, 'middle')) +
    group('ov-route', text(8, 64, WORDS.read, '', TYPE.small) + arrow('M39 63H48', 48, 63, '', ROLE.accent, 'right') +
      text(51, 64, WORDS.backward, '', TYPE.small) + arrow('M97 63H106', 106, 63, '', ROLE.accent, 'right') +
      text(110, 64, WORDS.reuse, '', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.ov-keep, .ov-route')
  hide('.ov-question', 1)
  tl.to(q('.ov-value'), { x: 100, y: 14, duration: D(1, .25), ease: 'power2.inOut' }, T(1, .15))
  show('.ov-keep', 1, .5)
  hide('.ov-keep', 2)
  show('.ov-route', 2, .22)
  return tl
})
