import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

// Source pp.34–38. Fixed operation slots; operand tokens enter them before the answer appears.
const WORDS = { statement: 'a = x + y', transfer: 'Transfer function', inputs: 'Abstract inputs', result: 'Result', same: '− + − = −', zero: '0 + 0 = 0', examples: 'Illustrative sums', mixed: 'Possible results' }
export default gsapScene(ctx => {
  const { root, gsap } = ctx
  frame(root,
    text(8, 10, WORDS.statement, 'df-mono df-heavy', TYPE.lead) + text(88, 10, WORDS.transfer, 'df-muted') +
    text(61, 24, WORDS.inputs, 'df-muted', TYPE.small, 'middle') + text(137, 24, WORDS.result, 'df-muted', TYPE.small, 'middle') +
    rect(58, 29, 14, 11) + rect(86, 29, 14, 11) + text(79, 36.8, '+', '', TYPE.lead, 'middle') +
    arrow('M105 34.5H126', 126, 34.5, 'add-evaluate', ROLE.accent, 'right') + rect(131, 29, 14, 11) +
    chip(10, 30, '+', 'add-left', ROLE.abstract, 12) + chip(34, 30, '+', 'add-right', ROLE.abstract, 12) +
    group('add-result', text(138, 37.2, '+', 'df-heavy', TYPE.lead, 'middle')) +
    group('add-same', text(10, 57, WORDS.same, 'df-mono', TYPE.lead) + text(10, 66, 'Known signs', 'df-muted', TYPE.small)) +
    group('add-zero', text(73, 57, WORDS.zero, 'df-mono', TYPE.lead) + text(73, 66, 'Exact abstract result', 'df-muted', TYPE.small)) +
    group('add-examples', text(7, 52, WORDS.examples, 'df-muted', TYPE.small) +
      text(7, 60, '10 + (−1) = 9', 'df-mono', TYPE.small) + text(7, 67, '1 + (−1) = 0', 'df-mono', TYPE.small) + text(7, 74, '1 + (−10) = −9', 'df-mono', TYPE.small)) +
    group('add-possibilities', chip(55, 58, '+', 'add-possible-plus') + chip(77, 58, '0', 'add-possible-zero') + chip(99, 58, '−', 'add-possible-minus')) +
    group('add-unknown', chip(133, 58, '⊤', '', ROLE.abstract) + text(139, 74, 'unknown', 'df-muted', TYPE.small, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.add-left, .add-right, .add-result, .add-same, .add-zero, .add-examples, .add-possibilities, .add-unknown')
  gsap.set(q('.add-evaluate .df-shaft'), { drawSVG: '0%' }); gsap.set(q('.add-evaluate .df-head'), { opacity: 0 })
  show('.add-left', 1, .02); show('.add-right', 1, .02)
  tl.to(q('.add-left'), { x: 49, duration: D(1, .16), ease: 'power2.inOut' }, T(1, .05)); tl.to(q('.add-right'), { x: 53, duration: D(1, .16), ease: 'power2.inOut' }, T(1, .05))
  draw('.add-evaluate', 1, .22); show('.add-result', 1, .38); show('.add-same', 1, .39)
  hide('.add-result', 2, 0)
  tl.set(q('.add-left text, .add-right text'), { textContent: '0' }, T(2, .14))
  tl.set(q('.add-result text'), { textContent: '0' }, T(2, .34))
  show('.add-result', 2, .35); show('.add-zero', 2, .36)
  hide('.add-same, .add-zero, .add-result', 3, 0)
  tl.set(q('.add-left text'), { textContent: '+' }, T(3, .12)); tl.set(q('.add-right text'), { textContent: '−' }, T(3, .12))
  show('.add-examples', 3, .05); show('.add-possibilities', 3, .13)
  // All three outcomes are retained until the result is read; they move toward the common unknown summary.
  tl.to(q('.add-possible-plus'), { x: 71, y: -12, duration: D(3, .15), ease: 'power2.inOut' }, T(3, .24))
  tl.to(q('.add-possible-zero'), { x: 49, y: -2, duration: D(3, .15), ease: 'power2.inOut' }, T(3, .24))
  tl.to(q('.add-possible-minus'), { x: 27, y: 8, duration: D(3, .15), ease: 'power2.inOut' }, T(3, .24))
  hide('.add-possible-plus, .add-possible-zero, .add-possible-minus', 3, .39)
  hide('.add-possibilities', 3, .42)
  show('.add-unknown', 3, .42)
  tl.set(q('.add-result text'), { textContent: '⊤' }, T(3, .41)); show('.add-result', 3, .42)
  return tl
})
