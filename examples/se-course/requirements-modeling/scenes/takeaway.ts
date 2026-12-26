import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, arrow, card, tile, verbs, TYPE, ROLE } from './kit.ts'

// Page 25: four questions about the same request, each matched to the specification or model that answers it;
// then the FSM's strengths and limits, and the closing link from precise model to checkable behavior.
const ROWS = [
  { q: 'What is accepted?', m: 'Requirements', d: 'specification' },
  { q: 'How is it structured?', m: 'Class diagram', d: 'structure' },
  { q: 'Who collaborates, when?', m: 'Sequence diagram', d: 'messages in time' },
  { q: 'How does it respond?', m: 'FSM', d: 'events → states' },
]
const Y = (i: number) => 4 + i * 14
const PROS = ['simple', 'widely used: compilers, PL, AI']
const CONS = [['finite memory', 'no unbounded counter'], ['number of states', 'may explode'], ['concurrent events need', 'explicit ordering rules']]

export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame('rm-takeaway', `
    ${ROWS.map((r, i) => `<g class="tk-q tk-q-${i}">${card(2, Y(i), 46, 11, '', 'user')}${text(25, Y(i) + 7, r.q, 'bold', TYPE.small, 'middle')}</g>
      ${arrow(49, Y(i) + 5.5, 56, Y(i) + 5.5, `tk-link tk-link-${i}`)}
      ${tile(57, Y(i), 42, 11, r.m, [r.d], `tk-m tk-m-${i}`, i === 3 ? 'accent' : 'system')}`).join('')}
    <g class="tk-limits">${card(104, 4, 54, 53)}${text(107, 10, 'FSM', 'accent bold', TYPE.body)}
      ${PROS.map((s, i) => `<g class="tk-pro tk-pro-${i}"><path class="tk-tick" d="M107.4 ${15.6 + i * 5.6}l1.2 1.2l2.4 -2.4"/>${text(113, 17 + i * 5.6, s, '', TYPE.small)}</g>`).join('')}
      ${CONS.map(([a, b], i) => { return `<g class="tk-con tk-con-${i}"><path class="tk-cross" d="M107.6 ${28.6 + i * 9.6}l2.4 2.4m0 -2.4l-2.4 2.4"/>${text(113, 31 + i * 9.6, a!, '', TYPE.small)}${b ? text(113, 35.2 + i * 9.6, b, '', TYPE.small) : ''}</g>` }).join('')}</g>
    <g class="tk-end">${card(2, 61, 156, 12, '', 'accent')}${text(80, 68.8, 'Invalid membership → reject the request and record no loan', 'accent bold', TYPE.lead, 'middle')}</g>
  `, `
    .rm-takeaway .tk-tick{fill:none;stroke:${ROLE.pass};stroke-width:.6;stroke-linecap:round;stroke-linejoin:round}
    .rm-takeaway .tk-cross{fill:none;stroke:${ROLE.fail};stroke-width:.6;stroke-linecap:round}
  `)
  const { tl, show, draw, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.tk-q,.tk-link,.tk-m,.tk-limits,.tk-pro,.tk-con,.tk-end')
  undrawn('.tk-link')
  // 0 questions: four separate questions about the request.
  ROWS.forEach((_, i) => show(`.tk-q-${i}`, 0, 0.06 + i * 0.14, { x: -2 }))
  // 1 models: each question gets its model, top to bottom.
  ROWS.forEach((_, i) => { draw(`.tk-link-${i}`, 1, 0.06 + i * 0.2, 0.05); show(`.tk-m-${i}`, 1, 0.12 + i * 0.2, { x: -2 }) })
  // 2 limits: what the FSM is good for, what it cannot do; then the closing link.
  show('.tk-limits', 2, 0.04, { x: 3 })
  PROS.forEach((_, i) => show(`.tk-pro-${i}`, 2, 0.12 + i * 0.08))
  CONS.forEach((_, i) => show(`.tk-con-${i}`, 2, 0.3 + i * 0.1))
  show('.tk-end', 2, 0.72, { y: 2 })
  return tl
})
