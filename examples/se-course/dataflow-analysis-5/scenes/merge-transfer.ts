import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  s1: 's1', s3: 's3', s2: 's2', out1: 'OUT[s1]', out3: 'OUT[s3]', input: 'IN[s2]', output: 'OUT[s2]',
  a: '{a}', b: '{b}', joined: '{a,b}', result: '{a,b,c}', join: '⊔ = ∪', transfer: 'f₂',
  inputValue: 'IN[s2] = {a,b}', outputValue: 'OUT[s2] = {a,b,c}',
}

export default gsapScene(ctx => {
  frame(ctx.root,
    rect(9, 5, 30, 10) + text(24, 12, WORDS.s1, '', TYPE.body, 'middle') +
    rect(55, 5, 30, 10) + text(70, 12, WORDS.s3, '', TYPE.body, 'middle') +
    text(24, 21, WORDS.out1, 'df5-muted', TYPE.small, 'middle') + text(70, 21, WORDS.out3, 'df5-muted', TYPE.small, 'middle') +
    arrow('M24 34L38 41', 38, 41, 'mt-edge-a') + arrow('M70 34L56 41', 56, 41, 'mt-edge-b') +
    group('mt-target', rect(28, 41, 40, 17) + text(19, 58, WORDS.s2, '', TYPE.body, 'middle') + text(48, 63, WORDS.input, 'df5-muted', TYPE.small, 'middle')) +
    group('mt-transfer', rect(91, 44, 22, 11) + text(102, 38, WORDS.transfer, 'df5-accent', TYPE.lead, 'middle')) +
    arrow('M70 49.5H90', 90, 49.5, 'mt-to-transfer', ROLE.accent, 'right') +
    arrow('M114 49.5H124', 124, 49.5, 'mt-to-output', ROLE.accent, 'right') +
    group('mt-output-label', text(138, 63, WORDS.output, 'df5-muted', TYPE.small, 'middle')) +
    group('mt-join-label', text(9, 49, WORDS.join, 'df5-accent', TYPE.body)) +
    group('mt-input-summary', text(8, 72, WORDS.inputValue, 'df5-muted', TYPE.small)) +
    group('mt-output-summary', text(104, 72, WORDS.outputValue, 'df5-ok', TYPE.small)) +
    chip(12.5, 25, WORDS.a, 'mt-operand-a', ROLE.first) + chip(58.5, 25, WORDS.b, 'mt-operand-b', ROLE.second) +
    chip(36.5, 45, WORDS.joined, 'mt-value', ROLE.accent))
  const { tl, q, T, D, hideAtStart, show, hide, move, draw } = tools(ctx)
  hideAtStart('.mt-target,.mt-transfer,.mt-join-label,.mt-value,.mt-output-label,.mt-input-summary,.mt-output-summary')
  draw('.mt-edge-a', 0, .13); draw('.mt-edge-b', 0, .42)
  show('.mt-target,.mt-join-label', 1, .04)
  move('.mt-operand-a', 11, 9, 1, .12)
  move('.mt-operand-b', -11, 9, 1, .39)
  hide('.mt-operand-a,.mt-operand-b', 1, .64)
  show('.mt-value', 1, .79)
  show('.mt-input-summary', 2, .02)
  show('.mt-transfer', 2, .08); draw('.mt-to-transfer', 2, .23)
  move('.mt-value', 54, 0, 2, .48)
  // The same set token leaves the transfer with the sourced output value.
  tl.set(q('.mt-value text'), { textContent: WORDS.result }, T(3, .10))
  draw('.mt-to-output', 3, .15)
  move('.mt-value', 89, 0, 3, .40)
  show('.mt-output-label,.mt-output-summary', 3, .73)
  return tl
})
