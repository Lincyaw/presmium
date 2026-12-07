import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, card, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// The division the lecture follows, then the properties a static analysis can ask about a program before running it.
const LABEL = { program: 'Program P', code: 'c = a / b;', question: 'Could b be zero?', before: 'before running P' }
const PROPERTIES = [
  'Private info leaks?', 'Null dereference?', 'Cast operations safe?', 'v1, v2 same location?',
  'Assert fails?', 'Dead code?', 'Division by zero?', 'Negative array index?',
]
const FOCUS = new Set([6, 7]) // the two this lecture checks
const ROUTE = ['1  Why approximate', '2  Analyze signs', '3  Follow control flow']
const COL = [76, 117], ROW = (i: number) => 6 + i * 11

export default gsapScene(ctx => {
  frame(ctx.root,
    group('br-program-label', text(4, 17, LABEL.program, 'df-muted', TYPE.small)) +
    group('br-code', card(58, 20, 44, 14) + text(80, 28.6, LABEL.code, 'df-mono', TYPE.lead, 'middle') + text(80, 43, LABEL.question, '', TYPE.body, 'middle')) +
    arrow('M49 27H53', 53, 27, 'br-in', ROLE.accent, 'right') +
    group('br-lens', `<circle cx="61" cy="27" r="6" fill="${ROLE.sunk}" stroke="${ROLE.accent}" stroke-width=".7"/><path d="M65.3 31.3L68.6 34.6" fill="none" stroke="${ROLE.accent}" stroke-width="1.3"/>` + text(61, 48, LABEL.before, 'df-accent', TYPE.small, 'middle')) +
    arrow('M68 27H74', 74, 27, 'br-out', ROLE.accent, 'right') +
    PROPERTIES.map((p, i) => {
      const x = COL[i % 2]!, y = ROW(Math.floor(i / 2)), focus = FOCUS.has(i)
      return group(`br-prop br-prop-${i}`, card(x, y, 39, 9, '', focus ? 'var(--pm-color-accent-soft)' : ROLE.surface, focus ? ROLE.accent : ROLE.line, focus ? .55 : .35) + text(x + 19.5, y + 5.9, p, focus ? 'df-heavy' : '', TYPE.small, 'middle'))
    }).join('') +
    ROUTE.map((r, i) => group(`br-step br-step-${i}`, card(5 + i * 52, 59, 46, 11) + text(28 + i * 52, 66, r, '', TYPE.body, 'middle'))).join('') +
    arrow('M52 64.5H56', 56, 64.5, 'br-route-a', ROLE.line, 'right') + arrow('M104 64.5H108', 108, 64.5, 'br-route-b', ROLE.line, 'right'))
  const { tl, q, hideAtStart, show, draw, move } = tools(ctx)
  hideAtStart('.br-code, .br-program-label, .br-lens, .br-prop, .br-step')
  show('.br-code', 0, .04, { y: 3 })
  // The program moves into the analysis, which then asks its questions; the lecture's two are the last ones.
  move('.br-code', -54, 0, 1, .04)
  show('.br-program-label', 1, .24)
  draw('.br-in', 1, .26); show('.br-lens', 1, .3); draw('.br-out', 1, .42)
  PROPERTIES.forEach((_, i) => show(`.br-prop-${i}`, 1, .48 + i * .055, { x: -2 }))
  q('.br-step').forEach((_, i) => show(`.br-step-${i}`, 2, .06 + i * .3, { x: -2 }))
  draw('.br-route-a', 2, .22); draw('.br-route-b', 2, .52)
  return tl
})
