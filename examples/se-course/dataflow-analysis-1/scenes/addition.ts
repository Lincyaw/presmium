import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, sign, text, tools, TYPE } from './kit.ts'
import { apply, rulesFrame, rulesSetup, SLOTS } from './rules.ts'
import type { Rule } from './rules.ts'

// The addition rules of the sign analysis, filled one by one; the mixed case shows why its answer is ⊤.
const RULES: Rule[] = [
  { a: '+', op: '+', b: '+', r: '+' },
  { a: '−', op: '+', b: '−', r: '−' },
  { a: '0', op: '+', b: '0', r: '0' },
  { a: '+', op: '+', b: '−', r: '⊤' },
]
// Three positive-plus-negative sums with three different signs.
const MIXED = [{ sum: '10 + (−1) = 9', s: '+' }, { sum: '1 + (−1) = 0', s: '0' }, { sum: '1 + (−10) = −9', s: '−' }]
const MY = (i: number) => 52 + i * 8.6

export default gsapScene(ctx => {
  const { root, gsap } = ctx
  frame(root, rulesFrame('add', RULES, 'a = x + y', '+', ['x', 'y', 'a']) +
    MIXED.map((m, i) => group(`add-mixed add-mixed-${i}`, text(76, MY(i), m.sum, 'df-mono', TYPE.body) + text(108, MY(i), '→', 'df-muted', TYPE.body))).join('') +
    MIXED.map((m, i) => sign(114, MY(i) - 5.2, m.s, `add-mixed-sign add-mixed-sign-${i}`, ROLE.abstract, 8, 7, TYPE.body) + sign(114, MY(i) - 5.2, m.s, `add-mixed-copy add-mixed-copy-${i}`, ROLE.abstract, 8, 7, TYPE.body)).join(''))
  const t = tools(ctx)
  const { tl, q, T, D, hideAtStart, show } = t
  rulesSetup('add', RULES, t, root, gsap)
  hideAtStart('.add-mixed, .add-mixed-sign, .add-mixed-copy')
  root.querySelectorAll('.add-mixed-copy').forEach(el => el.setAttribute('data-behind', ''))
  // same-sign
  apply('add', 0, 1, .04, t)
  apply('add', 1, 1, .42, t, 0)
  // zero
  apply('add', 2, 2, .04, t, 1)
  // mixed: the operands arrive, three concrete sums give three signs, and the one sign that covers them is ⊤
  apply('add', 3, 3, .04, t, 2, .5)
  MIXED.forEach((_, i) => { show(`.add-mixed-${i}`, 3, .2 + i * .07, { x: -2 }); show(`.add-mixed-sign-${i}`, 3, .24 + i * .07) })
  const into = { x: SLOTS.r + 3 - 114, y: SLOTS.y + 2.5 }
  MIXED.forEach((_, i) => tl.set(q(`.add-mixed-copy-${i}`), { opacity: 1 }, T(3, .44 + i * .06)))
  MIXED.forEach((_, i) => tl.to(q(`.add-mixed-copy-${i}`), { x: into.x, y: into.y - (MY(i) - 5.2), opacity: 0, duration: D(3, .14), ease: 'power2.in' }, T(3, .44 + i * .06)))
  return tl
})
