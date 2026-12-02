import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// Source pp.47–50. The concrete a=9 is calculated independently, never recovered by inverting ⊤.
const WORDS = { expression: 'Expression', abstract: 'Abstract', concrete: 'Concrete', result: 'Warning', question: 'Which warnings are definite?', falsePositive: 'False positive' }
const ROWS = [
  { expression: 'c = a / b', sign: 'b = 0', concrete: 'b = 0', y: 23 },
  { expression: 'p = arr[y]', sign: 'y = −', concrete: 'y = −1', y: 43 },
  { expression: 'q = arr[a]', sign: 'a = ⊤', concrete: 'a = 9', y: 63 },
]
export default gsapScene(ctx => {
  const { root } = ctx
  frame(root,
    text(7, 7, WORDS.expression, 'df-muted', TYPE.small) + text(56, 7, WORDS.abstract, 'df-muted', TYPE.small) + text(89, 7, WORDS.concrete, 'df-muted', TYPE.small) + text(129, 7, WORDS.result, 'df-muted', TYPE.small) +
    ROWS.map((r, i) => group(`wn-row wn-row-${i}`, text(7, r.y, r.expression, 'df-mono', TYPE.body) +
      text(56, r.y, r.sign, 'df-mono', TYPE.body) +
      group(`wn-concrete-${i}`, text(89, r.y, r.concrete, 'df-mono', TYPE.body)) +
      arrow(`M114 ${r.y-1}H123`, 123, r.y-1, `wn-arrow-${i}`, i === 2 ? ROLE.warn : ROLE.danger, 'right'))).join('') +
    group('wn-question', text(80, 74, WORDS.question, 'df-accent', TYPE.body, 'middle')) +
    group('wn-division', text(128, 20, 'Division', 'df-danger df-heavy', TYPE.small) + text(128, 26, 'by zero', 'df-danger df-heavy', TYPE.small)) +
    group('wn-negative', text(128, 40, 'Negative', 'df-danger df-heavy', TYPE.small) + text(128, 46, 'index', 'df-danger df-heavy', TYPE.small)) +
    group('wn-compute', text(89, 55, '10 + (−1)', 'df-mono df-muted', TYPE.small)) +
    group('wn-false-positive', text(128, 60, 'False', 'df-warn df-heavy', TYPE.small) + text(128, 66, 'positive', 'df-warn df-heavy', TYPE.small)) +
    group('wn-answer', text(7, 74, 'Two genuine issues · one false positive', 'df-muted', TYPE.small)))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.wn-concrete-0, .wn-concrete-1, .wn-concrete-2, .wn-division, .wn-negative, .wn-compute, .wn-false-positive, .wn-answer')
  for (let i = 0; i < 3; i++) {
    const paths = q(`.wn-arrow-${i} .df-shaft`), heads = q(`.wn-arrow-${i} .df-head`)
    // Initialize every later arrow before its timeline is created.
    ctx.gsap.set(paths, { drawSVG: '0%' }); ctx.gsap.set(heads, { opacity: 0 })
  }
  hide('.wn-question', 1, 0)
  show('.wn-concrete-0', 1, .04, { x: -4 }); draw('.wn-arrow-0', 1, .2); show('.wn-division', 1, .38)
  show('.wn-concrete-1', 2, .04, { x: -4 }); draw('.wn-arrow-1', 2, .2); show('.wn-negative', 2, .38)
  show('.wn-compute', 3, .04)
  tl.to(q('.wn-row-2 > text:nth-child(2)'), { fill: ROLE.warn, duration: D(3, .14) }, T(3, .09))
  show('.wn-concrete-2', 3, .14, { y: -2 }); draw('.wn-arrow-2', 3, .26); show('.wn-false-positive', 3, .42); show('.wn-answer', 3, .43)
  return tl
})
