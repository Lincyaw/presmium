import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const LABEL = { code: 'c = a / b;', question: 'Could b be zero?', analysis: 'Static analysis', result: 'Possible errors', before: 'Before execution', why: 'Why approximate', signs: 'Analyze signs', flow: 'Follow control flow' }

export default gsapScene(ctx => {
  frame(ctx.root,
    group('br-code', rect(54, 18, 52, 20) + text(80, 31, LABEL.code, 'df-mono', TYPE.lead, 'middle')) +
    group('br-question', text(80, 56, LABEL.question, '', TYPE.lead, 'middle')) +
    group('br-lens', `<circle cx="82" cy="28" r="11" fill="${ROLE.sunk}" stroke="${ROLE.accent}" stroke-width=".7"/><path d="M90 36L96 42" fill="none" stroke="${ROLE.accent}" stroke-width="1.5"/>` + text(82, 50, LABEL.analysis, 'df-accent', TYPE.body, 'middle')) +
    arrow('M62 28H70', 70, 28, 'br-in', ROLE.accent, 'right') +
    arrow('M94 28H107', 107, 28, 'br-out', ROLE.accent, 'right') +
    group('br-result', rect(110, 19, 45, 18) + text(132.5, 30, LABEL.result, '', TYPE.body, 'middle') + text(132.5, 46, LABEL.before, 'df-muted', TYPE.small, 'middle')) +
    group('br-route', text(5, 67, LABEL.why, '', TYPE.body) + text(60, 67, LABEL.signs, '', TYPE.body) + text(111, 67, LABEL.flow, '', TYPE.body)) +
    arrow('M43 65H55', 55, 65, 'br-route-a', ROLE.line, 'right') + arrow('M96 65H106', 106, 65, 'br-route-b', ROLE.line, 'right'))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.br-code,.br-question,.br-lens,.br-result,.br-route')
  draw('.br-in', 1, .35); draw('.br-out', 1, .52)
  draw('.br-route-a', 2, .22); draw('.br-route-b', 2, .42)
  show('.br-code', 0, .04, { y: 3 }); show('.br-question', 0, .27)
  hide('.br-question', 1, 0)
  tl.to(q('.br-code'), { x: -45, duration: D(1, .22), ease: 'power2.inOut' }, T(1, .08))
  show('.br-lens', 1, .34); show('.br-result', 1, .72)
  show('.br-route', 2, .08)
  return tl
})
