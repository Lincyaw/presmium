import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { apply, rulesFrame, rulesSetup, SLOTS } from './rules.ts'
import type { Rule } from './rules.ts'

// The division rules of the sign analysis (idealized arithmetic). The denominator is marked before ⊥ appears.
const RULES: Rule[] = [
  { a: '+', op: '/', b: '+', r: '+' },
  { a: '−', op: '/', b: '−', r: '+' },
  { a: '+', op: '/', b: '−', r: '−' },
  { a: '0', op: '/', b: '−', r: '0' },
  { a: '⊤', op: '/', b: '0', r: '⊥', danger: true },
]

export default gsapScene(ctx => {
  const { root, gsap } = ctx
  frame(root, rulesFrame('div', RULES, 'c = a / b', '/', ['numerator', 'denominator', 'result']) +
    group('div-question', text(110, 58, 'Which operand makes it undefined?', 'df-accent', TYPE.body, 'middle')) +
    group('div-cause', `<rect x="${SLOTS.b - 1.6}" y="${SLOTS.y - 1.6}" width="${SLOTS.w + 3.2}" height="${SLOTS.h + 3.2}" rx="3" fill="none" stroke="${ROLE.danger}" stroke-width=".8"/>`) +
    group('div-undefined', text(110, 58, 'Division by zero', 'df-danger df-heavy', TYPE.lead, 'middle') + text(110, 66, '⊥ = undefined', 'df-muted', TYPE.body, 'middle')))
  const t = tools(ctx)
  const { tl, hideAtStart, hide, show } = t
  rulesSetup('div', RULES, t, root, gsap)
  hideAtStart('.div-cause, .div-undefined')
  // nonzero: three rules with nonzero denominators, one after another
  hide('.div-question', 1, 0)
  apply('div', 0, 1, .04, t)
  apply('div', 1, 1, .34, t, 0)
  apply('div', 2, 1, .64, t, 1)
  // zero-numerator
  apply('div', 3, 2, .04, t, 2)
  // zero-denominator: the zero denominator is marked first, then the undefined result follows from it
  apply('div', 4, 3, .04, t, 3, .2)
  show('.div-cause', 3, .26)
  show('.div-undefined', 3, .7, { y: 2 })
  return tl
})
