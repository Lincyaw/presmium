import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, card, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// The three warnings of the sign example, each checked against the concrete run. a = 9 is computed from x and y,
// never recovered from ⊤.
const WORDS = { expression: 'Expression', abstract: 'Abstract', concrete: 'Concrete', result: 'Warning', question: 'Which warnings are real?' }
const ROWS = [
  { expression: 'c = a / b', sign: 'b = 0', concrete: 'b = 0', warning: 'Division by zero', y: 22 },
  { expression: 'p = arr[y]', sign: 'y = −', concrete: 'y = −1', warning: 'Negative index', y: 38 },
  { expression: 'q = arr[a]', sign: 'a = ⊤', concrete: 'a = 9', warning: 'False positive', y: 54 },
]
const mark = (n: number, y: number, role: string) => `<circle cx="7" cy="${y - 1.3}" r="2.9" fill="${ROLE.surface}" stroke="${role}" stroke-width=".5"/>` + text(7, y, String(n), 'df-heavy', TYPE.small, 'middle')

export default gsapScene(ctx => {
  const { root } = ctx
  frame(root,
    text(13, 8, WORDS.expression, 'df-muted', TYPE.small) + text(53, 8, WORDS.abstract, 'df-muted', TYPE.small) + text(82, 8, WORDS.concrete, 'df-muted', TYPE.small) + text(120, 8, WORDS.result, 'df-muted', TYPE.small) +
    `<path d="M4 11H156" stroke="${ROLE.line}" stroke-width=".3"/>` +
    ROWS.map((r, i) => group(`wn-row wn-row-${i}`, group(`wn-mark-${i}`, mark(i + 1, r.y, i === 2 ? ROLE.warn : ROLE.danger)) +
      text(13, r.y, r.expression, 'df-mono', TYPE.lead) + text(53, r.y, r.sign, `df-mono wn-sign-${i}`, TYPE.lead) +
      group(`wn-concrete-${i}`, text(82, r.y, r.concrete, 'df-mono', TYPE.lead)) +
      arrow(`M106 ${r.y - 1.4}H116`, 116, r.y - 1.4, `wn-arrow-${i}`, i === 2 ? ROLE.warn : ROLE.danger, 'right') +
      group(`wn-warning-${i}`, text(119, r.y, r.warning, `${i === 2 ? 'df-warn' : 'df-danger'} df-heavy`, TYPE.body)))).join('') +
    group('wn-compute', text(82, 61, '= 10 + (−1)', 'df-mono df-muted', TYPE.small)) +
    group('wn-question', text(80, 71, WORDS.question, 'df-accent', TYPE.lead, 'middle')) +
    group('wn-answer', card(12, 64, 56, 10, '', 'var(--pm-color-danger-soft)', ROLE.danger, .45) + text(40, 70.6, '1, 2   useful', 'df-danger df-heavy', TYPE.body, 'middle') +
      card(84, 64, 56, 10, '', 'var(--pm-color-warn-soft)', ROLE.warn, .45) + text(112, 70.6, '3   false positive', 'df-warn df-heavy', TYPE.body, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.wn-mark-0, .wn-mark-1, .wn-mark-2, .wn-concrete-0, .wn-concrete-1, .wn-concrete-2, .wn-warning-0, .wn-warning-1, .wn-warning-2, .wn-compute, .wn-answer')
  for (let i = 0; i < 3; i++) {
    // Initialize every later arrow before its timeline is created.
    ctx.gsap.set(q(`.wn-arrow-${i} .df-shaft`), { drawSVG: '0%' }); ctx.gsap.set(q(`.wn-arrow-${i} .df-head`), { opacity: 0 })
  }
  hide('.wn-question', 1, 0)
  show('.wn-mark-0', 1, .03); show('.wn-concrete-0', 1, .1, { x: -4 }); draw('.wn-arrow-0', 1, .3); show('.wn-warning-0', 1, .46)
  show('.wn-mark-1', 2, .03); show('.wn-concrete-1', 2, .1, { x: -4 }); draw('.wn-arrow-1', 2, .3); show('.wn-warning-1', 2, .46)
  // false-positive: the abstract ⊤ is marked first, then the concrete value is computed, then the verdict
  show('.wn-mark-2', 3, .03)
  tl.to(q('.wn-sign-2'), { fill: ctx.color('warn'), duration: D(3, .12) }, T(3, .08))
  show('.wn-compute', 3, .2); show('.wn-concrete-2', 3, .3, { y: -2 }); draw('.wn-arrow-2', 3, .44); show('.wn-warning-2', 3, .56)
  show('.wn-answer', 3, .74, { y: 2 })
  return tl
})
