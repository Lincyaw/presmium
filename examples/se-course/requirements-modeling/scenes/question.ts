import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, arrow, card, tile, verbs, ROLE, TYPE } from './kit.ts'

// Page 1: one request, one system boundary, and the route this lecture takes to make the request checkable.
// The customer and the library stay; the request travels inside; the route is laid out underneath, stop by stop.
const WORDS = {
  customer: 'Customer', request: 'Borrow a book', system: 'Library',
  inside: ['functions?', 'collaboration?', 'events?'], back: 'result?',
  route: [['Requirements', 'what is accepted'], ['Models', 'UML · FSM'], ['Checks', 'accept / reject']],
}
const SYS = { x: 74, y: 3, w: 82, h: 44 }
const actor = (x: number, y: number) => `<circle class="rq-person" cx="${x}" cy="${y}" r="3.2"/><path class="rq-person" d="M${x} ${y + 3.2}V${y + 15}M${x - 6} ${y + 8}H${x + 6}M${x} ${y + 15}l-5.5 7.5M${x} ${y + 15}l5.5 7.5"/>`
const book = (x: number, y: number) => `<rect class="rq-book" x="${x}" y="${y}" width="13" height="16" rx="0.8"/><path class="rq-spine" d="M${x + 2.6} ${y}V${y + 16}"/>`

export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame('rm-question', `
    <g class="rq-system">${card(SYS.x, SYS.y, SYS.w, SYS.h)}${text(SYS.x + SYS.w / 2, SYS.y + 7, WORDS.system, 'bold', TYPE.lead, 'middle')}</g>
    <g class="rq-customer">${actor(17, 10)}${text(17, 43, WORDS.customer, '', TYPE.body, 'middle')}</g>
    <g class="rq-request">${book(36, 13)}${text(42.5, 35, WORDS.request, 'bold', TYPE.body, 'middle')}</g>
    ${arrow(52, 21, 72, 21, 'rq-send')}
    <g class="rq-inside">${WORDS.inside.map((s, i) => `<g class="rq-slot rq-slot-${i}"><rect class="rq-dash" x="${SYS.x + 30 + 0}" y="${SYS.y + 11 + i * 10.5}" width="46" height="8.5" rx="1.2"/>${text(SYS.x + 53, SYS.y + 16.6 + i * 10.5, s, 'accent', TYPE.body, 'middle')}</g>`).join('')}</g>
    <g class="rq-back"><path class="rm-edge rq-dash-edge" d="M72 40H31"/><path class="rm-head" d="M0 0l-2.1 -1.1v2.2Z" transform="translate(30 40) rotate(180)"/>${text(51, 38, WORDS.back, 'accent', TYPE.body, 'middle')}</g>
    ${WORDS.route.map(([a, b], i) => tile(6 + i * 52, 54, 44, 19, a!, [b!], `rq-stop rq-stop-${i}`, i === 0 ? 'user' : i === 1 ? 'system' : 'pass')).join('')}
    ${arrow(50.5, 63.5, 57.5, 63.5, 'rq-route rq-route-0')}${arrow(102.5, 63.5, 109.5, 63.5, 'rq-route rq-route-1')}
  `, `
    .rm-question .rq-person{fill:none;stroke:${ROLE.user};stroke-width:.8;stroke-linecap:round;stroke-linejoin:round}
    .rm-question .rq-book{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.5}
    .rm-question .rq-spine{stroke:${ROLE.accent};stroke-width:.5}
    .rm-question .rq-dash{fill:${ROLE.surface};stroke:${ROLE.accent};stroke-width:.35;stroke-dasharray:1.2 .9}
    .rm-question .rq-dash-edge{stroke:${ROLE.accent};stroke-dasharray:1.2 .9}
    .rm-question .rq-back .rm-head{fill:${ROLE.accent}}
  `)
  const { q, tl, T, D, show, hide, draw, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.rq-customer,.rq-request,.rq-system,.rq-send,.rq-slot,.rq-back,.rq-stop,.rq-route')
  undrawn('.rq-send,.rq-back,.rq-route')
  // 0 request: the customer, the request in hand, the library over there.
  show('.rq-customer', 0, 0.04, { x: -3 })
  show('.rq-request', 0, 0.22, { y: 2 })
  show('.rq-system', 0, 0.42)
  // 1 gap: the request is sent across the boundary; inside, three open questions; the answer back is unknown.
  draw('.rq-send', 1, 0.04, 0.1)
  tl.to(q('.rq-request'), { x: 46, y: 6, duration: D(1, 0.12), ease: 'power2.inOut' }, T(1, 0.18))
  q('.rq-slot').forEach((_, i) => show(`.rq-slot-${i}`, 1, 0.38 + i * 0.1, { x: 3 }))
  draw('.rq-back', 1, 0.72, 0.1)
  // 2 route: the lecture's route is laid down under the picture, stop by stop.
  hide('.rq-send', 2, 0.02, 0.06, 0.35)
  show('.rq-stop-0', 2, 0.1, { y: 3 })
  draw('.rq-route-0', 2, 0.3, 0.06)
  show('.rq-stop-1', 2, 0.4, { y: 3 })
  draw('.rq-route-1', 2, 0.6, 0.06)
  show('.rq-stop-2', 2, 0.7, { y: 3 })
  return tl
})
