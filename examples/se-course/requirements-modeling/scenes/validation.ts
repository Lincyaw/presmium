import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, arrow, card, tile, verbs, TYPE, ROLE } from './kit.ts'

// Page 7: requirement validation, a quality step on the specification. Left: review by clients and developers and
// what it checks. Right: a prototype made from the specification, what it is for, and its two kinds.
const DOC = { x: 66, y: 16, w: 28, h: 40 }
const row = (x: number, y: number, w: number, label: string, cls: string, mark: 'tick' | 'dot') =>
  `<g class="${cls}">${card(x, y, w, 8)}${mark === 'tick' ? `<path class="rv-tick" d="M${x + 2.2} ${y + 4.2}l1.6 1.6l3.4 -3.4"/>` : `<circle class="rv-dot" cx="${x + 4}" cy="${y + 4}" r="1"/>`}${text(x + 8.5, y + 5.2, label, '', TYPE.small)}</g>`

export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame('rm-validation', `
    <g class="rv-doc"><path class="rv-sheet" d="M${DOC.x} ${DOC.y}H${DOC.x + DOC.w - 6}L${DOC.x + DOC.w} ${DOC.y + 6}V${DOC.y + DOC.h}H${DOC.x}Z"/><path class="rv-sheet" d="M${DOC.x + DOC.w - 6} ${DOC.y}V${DOC.y + 6}H${DOC.x + DOC.w}"/>
      ${text(80, 30, 'Requirements', 'bold', TYPE.small, 'middle')}${text(80, 34.4, 'specification', 'bold', TYPE.small, 'middle')}${[40, 44, 48].map(y => `<path class="rv-line" d="M${DOC.x + 4} ${y}H${DOC.x + DOC.w - 4}"/>`).join('')}
      ${text(80, 62, 'after elicitation', 'muted', TYPE.small, 'middle')}${text(80, 66.4, 'or analysis', 'muted', TYPE.small, 'middle')}</g>
    <g class="rv-review-head">${text(2, 6, 'Review', 'accent bold', TYPE.lead)}</g>
    ${tile(2, 10, 26, 10, 'clients', [], 'rv-who rv-who-0', 'user')}${tile(32, 10, 28, 10, 'developers', [], 'rv-who rv-who-1', 'system')}
    <g class="rv-inspect rv-inspect-0"><path class="rm-edge" d="M15 20.5C15 30 40 30 ${DOC.x - 1.5} 30"/><path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${DOC.x - 0.5} 30)"/></g>
    <g class="rv-inspect rv-inspect-1"><path class="rm-edge" d="M46 20.5C46 38 52 38 ${DOC.x - 1.5} 38"/><path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(${DOC.x - 0.5} 38)"/></g>
    ${row(2, 46, 58, 'all quality criteria', 'rv-check rv-check-0', 'tick')}${row(2, 57, 58, 'future validations (testing)', 'rv-check rv-check-1', 'tick')}
    <g class="rv-proto-head">${text(102, 6, 'Prototype', 'accent bold', TYPE.lead)}</g>
    ${arrow(94.5, 30, 101, 30, 'rv-make')}
    <g class="rv-window"><rect class="rv-frame" x="102" y="10" width="56" height="27" rx="1.6"/><path class="rv-bar" d="M102 15.5H158"/>${[0, 1, 2].map(i => `<circle class="rv-light" cx="${105 + i * 2.6}" cy="12.8" r="0.8"/>`).join('')}${text(130, 14, 'user interface', 'muted', TYPE.small, 'middle')}
      <rect class="rv-field" x="107" y="19.5" width="34" height="4.6" rx="0.6"/><rect class="rv-field" x="107" y="26.5" width="22" height="4.6" rx="0.6"/><rect class="rv-button" x="144" y="26.5" width="10" height="4.6" rx="0.8"/></g>
    ${row(102, 41, 56, 'study feasibility', 'rv-use rv-use-0', 'dot')}${row(102, 51, 56, 'impression of the future system', 'rv-use rv-use-1', 'dot')}
    ${tile(102, 62, 26, 11, 'throw-away', [], 'rv-kind rv-kind-0', 'fail')}${tile(131, 62, 27, 11, 'evolutionary', [], 'rv-kind rv-kind-1', 'pass')}
  `, `
    .rm-validation .rv-sheet{fill:${ROLE.surface};stroke:${ROLE.ink};stroke-width:.4;stroke-linejoin:round}
    .rm-validation .rv-line{stroke:${ROLE.line};stroke-width:.4}
    .rm-validation .rv-tick{fill:none;stroke:${ROLE.pass};stroke-width:.7;stroke-linecap:round;stroke-linejoin:round}
    .rm-validation .rv-dot{fill:${ROLE.accent}}
    .rm-validation .rv-frame{fill:${ROLE.surface};stroke:${ROLE.ink};stroke-width:.4}
    .rm-validation .rv-bar{stroke:${ROLE.line};stroke-width:.35}
    .rm-validation .rv-light{fill:${ROLE.line}}
    .rm-validation .rv-field{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.3}
    .rm-validation .rv-button{fill:${ROLE.accent}}
  `)
  const { q, show, draw, tl, T, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.rv-doc,.rv-review-head,.rv-who,.rv-inspect,.rv-check,.rv-proto-head,.rv-make,.rv-window,.rv-use,.rv-kind')
  undrawn('.rv-inspect,.rv-make')
  gsap.set(q('.rv-tick'), { drawSVG: '0%' })
  // 0 review: the specification; clients and developers inspect it; it is checked against two things.
  show('.rv-doc', 0, 0.02)
  show('.rv-review-head', 0, 0.14)
  ;[0, 1].forEach(i => { show(`.rv-who-${i}`, 0, 0.18 + i * 0.1, { y: -2 }); draw(`.rv-inspect-${i}`, 0, 0.26 + i * 0.1, 0.08) })
  ;[0, 1].forEach(i => {
    show(`.rv-check-${i}`, 0, 0.55 + i * 0.16, { x: -2 })
    tl.to(q(`.rv-check-${i} .rv-tick`), { drawSVG: '100%', duration: 0.4 }, T(0, 0.62 + i * 0.16))
  })
  // 1 mockup: a prototype is made from the specification; what it is for.
  show('.rv-proto-head', 1, 0.02)
  draw('.rv-make', 1, 0.08, 0.06)
  show('.rv-window', 1, 0.16, { x: 3 })
  ;[0, 1].forEach(i => show(`.rv-use-${i}`, 1, 0.48 + i * 0.16, { x: 3 }))
  // 2 choices: the two kinds of prototype.
  ;[0, 1].forEach(i => show(`.rv-kind-${i}`, 2, 0.08 + i * 0.22, { y: 3 }))
  return tl
})
