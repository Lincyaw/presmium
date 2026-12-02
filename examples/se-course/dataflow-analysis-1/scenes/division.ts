import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

// Source pp.35–39, using its idealized arithmetic. The denominator is isolated before the undefined result.
const WORDS = { numerator: 'Numerator', denominator: 'Denominator', result: 'Result', question: 'Zero: numerator or denominator?', rules: '− / − = +;  + / − = −', zero: '0 / − = 0', undefined: 'undefined', error: 'Division by zero' }
export default gsapScene(ctx => {
  const { root, gsap } = ctx
  frame(root,
    text(8, 7, 'Idealized arithmetic', 'df-muted', TYPE.small) +
    text(51, 15, WORDS.numerator, 'df-muted', TYPE.small, 'middle') + text(86, 15, WORDS.denominator, 'df-muted', TYPE.small, 'middle') + text(138, 15, WORDS.result, 'df-muted', TYPE.small, 'middle') +
    rect(44, 26, 14, 13) + rect(79, 26, 14, 13) + text(68, 35, '/', '', TYPE.big, 'middle') + rect(131, 26, 14, 13) +
    arrow('M100 32.5H125', 125, 32.5, 'div-evaluate', ROLE.accent, 'right') +
    chip(9, 28, '?', 'div-numerator', ROLE.abstract) + chip(26, 28, '?', 'div-denominator', ROLE.abstract) +
    group('div-result', text(138, 35.2, '+', 'df-heavy', TYPE.lead, 'middle')) +
    group('div-question', text(80, 58, WORDS.question, 'df-accent', TYPE.lead, 'middle')) +
    group('div-rules', text(80, 58, WORDS.rules, 'df-mono', TYPE.lead, 'middle')) +
    group('div-zero', text(80, 58, WORDS.zero, 'df-mono', TYPE.lead, 'middle')) +
    group('div-undefined', text(137, 47, WORDS.undefined, 'df-muted', TYPE.small, 'middle') + text(80, 66, WORDS.error, 'df-danger df-heavy', TYPE.lead, 'middle')) +
    group('div-cause', `<rect x="77" y="24" width="18" height="17" rx="3" fill="none" stroke="${ROLE.danger}" stroke-width=".8"/>`))
  const { tl, q, T, D, hideAtStart, show, hide, move, draw } = tools(ctx)
  hideAtStart('.div-result, .div-rules, .div-zero, .div-undefined, .div-cause')
  gsap.set(q('.div-evaluate .df-shaft'), { drawSVG: '0%' }); gsap.set(q('.div-evaluate .df-head'), { opacity: 0 })
  move('.div-numerator', 36, 0, 0, .1); move('.div-denominator', 54, 0, 0, .1)
  hide('.div-question', 1, 0)
  tl.set(q('.div-numerator text, .div-denominator text'), { textContent: '+' }, T(1, .12))
  draw('.div-evaluate', 1, .2); show('.div-result', 1, .38); show('.div-rules', 1, .39)
  hide('.div-result, .div-rules', 2, 0)
  tl.set(q('.div-numerator text'), { textContent: '0' }, T(2, .12)); tl.set(q('.div-denominator text'), { textContent: '−' }, T(2, .12))
  tl.set(q('.div-result text'), { textContent: '0' }, T(2, .32)); show('.div-result', 2, .34); show('.div-zero', 2, .36)
  hide('.div-result, .div-zero', 3, 0)
  tl.set(q('.div-numerator text'), { textContent: '⊤' }, T(3, .12)); tl.set(q('.div-denominator text'), { textContent: '0' }, T(3, .12))
  show('.div-cause', 3, .17)
  tl.to(q('.div-denominator rect'), { stroke: ROLE.danger, duration: D(3, .13) }, T(3, .19))
  tl.to(q('.div-evaluate .df-shaft, .div-evaluate .df-head'), { stroke: ROLE.danger, duration: D(3, .14) }, T(3, .26))
  tl.set(q('.div-result text'), { textContent: '⊥', fill: ROLE.danger }, T(3, .38)); show('.div-result', 3, .39); show('.div-undefined', 3, .4)
  return tl
})
