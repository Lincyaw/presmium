import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, arrow, card, tile, verbs, ROLE, TYPE } from './kit.ts'

// Page 2: the definition (a feature the system must have, a constraint it must satisfy, accepted by the client),
// then acceptance conditions versus choices left to the team, and the resulting specification.
const WORDS = {
  client: 'Client', system: 'System',
  feature: ['Feature', 'must have'], constraint: ['Constraint', 'must satisfy'], accepted: 'accepted by the client',
  what: 'what', how: 'how', whatHead: 'Acceptance conditions', howHead: 'Choices unless mandated',
  part: ['Functionality', 'User interaction', 'Error handling', 'Environmental conditions'],
  notPart: ['System structure', 'Implementation technology', 'System design', 'Development methodology'],
  spec: ['Requirements', 'Specification'], engineering: 'requirements engineering',
}
const COL = { what: 72, how: 114, w: { what: 40, how: 44 }, y: 4, h: 62 }
const item = (x: number, i: number) => ({ x: x + 1.6, y: COL.y + 20 + i * 9.5 })
const PAPER = { x: 100, y: 3, w: 56, h: 66 }

export default gsapScene(({ root, gsap, at, durations }) => {
  const column = (key: 'what' | 'how', words: string[], tone: 'user' | 'fail') => `
    <g class="rr-col rr-col-${key}">${card(COL[key], COL.y, COL.w[key], COL.h, `rr-col-card-${key}`, tone)}
      <g class="rr-col-head-${key}">${text(COL[key] + COL.w[key] / 2, COL.y + 7, WORDS[key], `${key === 'what' ? 'accent' : 'fail'} bold`, TYPE.lead, 'middle')}${text(COL[key] + COL.w[key] / 2, COL.y + 12.6, key === 'what' ? WORDS.whatHead : WORDS.howHead, 'muted', TYPE.small, 'middle')}</g>
      ${words.map((s, i) => { const p = item(COL[key], i); return `<g class="rr-item rr-item-${key} rr-item-${key}-${i}"><circle class="rr-dot-${key}" cx="${p.x + 1}" cy="${p.y - 1}" r="0.8"/>${text(p.x + 3, p.y, s, '', TYPE.small)}</g>` }).join('')}
    </g>`
  root.innerHTML = frame('rm-requirement', `
    <g class="rr-client"><circle class="rr-person" cx="8" cy="17" r="2.8"/><path class="rr-person" d="M8 19.8V31M2.5 24H13.5M8 31l-5 7M8 31l5 7"/>${text(8, 45, WORDS.client, '', TYPE.body, 'middle')}</g>
    <g class="rr-accept"><rect class="rr-dashed" x="18" y="3" width="50" height="56" rx="2"/>${text(43, 65, WORDS.accepted, 'accent', TYPE.body, 'middle')}</g>
    <g class="rr-system">${card(21, 6, 44, 50)}${text(43, 13.5, WORDS.system, 'bold', TYPE.lead, 'middle')}</g>
    ${arrow(14, 28, 20, 28, 'rr-link')}
    ${tile(25, 18, 36, 15, WORDS.feature[0]!, [WORDS.feature[1]!], 'rr-feature', 'accent')}
    ${tile(25, 37, 36, 15, WORDS.constraint[0]!, [WORDS.constraint[1]!], 'rr-constraint', 'accent')}
    <g class="rr-paper"><path class="rr-sheet" d="M${PAPER.x} ${PAPER.y}H${PAPER.x + PAPER.w - 7}L${PAPER.x + PAPER.w} ${PAPER.y + 7}V${PAPER.y + PAPER.h}H${PAPER.x}Z"/><path class="rr-sheet" d="M${PAPER.x + PAPER.w - 7} ${PAPER.y}V${PAPER.y + 7}H${PAPER.x + PAPER.w}"/>
      ${text(PAPER.x + 4, PAPER.y + 8.5, WORDS.spec[0]!, 'bold', TYPE.lead)}${text(PAPER.x + 4, PAPER.y + 14, WORDS.spec[1]!, 'bold', TYPE.lead)}</g>
    ${column('what', WORDS.part, 'user')}${column('how', WORDS.notPart, 'fail')}
    <g class="rr-engineering">${arrow(69, 31, 98, 31)}${text(83.5, 28.6, WORDS.engineering.split(' ')[0]!, 'muted', TYPE.small, 'middle')}${text(83.5, 36.4, WORDS.engineering.split(' ')[1]!, 'muted', TYPE.small, 'middle')}</g>
  `, `
    .rm-requirement .rr-person{fill:none;stroke:${ROLE.user};stroke-width:.7;stroke-linecap:round;stroke-linejoin:round}
    .rm-requirement .rr-dashed{fill:none;stroke:${ROLE.accent};stroke-width:.4;stroke-dasharray:1.4 1}
    .rm-requirement .rr-sheet{fill:${ROLE.surface};stroke:${ROLE.ink};stroke-width:.4;stroke-linejoin:round}
    .rm-requirement .rr-dot-what{fill:${ROLE.user}} .rm-requirement .rr-dot-how{fill:${ROLE.fail}}
  `)
  const { q, tl, T, D, show, hide, draw, to, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.rr-client,.rr-system,.rr-link,.rr-feature,.rr-constraint,.rr-accept,.rr-col,.rr-col-head-what,.rr-col-card-what,.rr-item,.rr-paper,.rr-engineering')
  undrawn('.rr-link,.rr-engineering')
  // 0 feature: the client and the system; the first kind of requirement, a feature it must have.
  show('.rr-client', 0, 0.04, { x: -3 })
  show('.rr-system', 0, 0.2)
  draw('.rr-link', 0, 0.34, 0.08)
  show('.rr-feature', 0, 0.5, { y: 2 })
  // 1 constraint: the second kind; then the acceptance boundary closes around both.
  show('.rr-constraint', 1, 0.06, { y: 2 })
  tl.fromTo(q('.rr-accept'), { opacity: 0, scale: 1.06, svgOrigin: '43 31' }, { opacity: 1, scale: 1, duration: D(1, 0.12), ease: 'power2.out', immediateRender: false }, T(1, 0.4))
  // 2 what: distinguish required behavior from decisions the team normally makes.
  tl.set(q('.rr-col-what'), { opacity: 1 }, T(2, 0.04))
  show('.rr-col-card-what, .rr-col-head-what', 2, 0.04)
  q('.rr-item-what').forEach((_, i) => show(`.rr-item-what-${i}`, 2, 0.16 + i * 0.06, { x: -2 }))
  show('.rr-col-how', 2, 0.5)
  tl.set(q('.rr-item-how'), { opacity: 1 }, T(2, 0.5))
  // 3 document: "how" leaves; requirements engineering gathers the "what" into the specification.
  hide('.rr-col-how', 3, 0.02)
  hide('.rr-col-card-what, .rr-col-head-what', 3, 0.1)
  show('.rr-paper', 3, 0.14)
  draw('.rr-engineering', 3, 0.14, 0.1)
  // The arrow's words step aside while the items pass; the items go last first, so none passes another.
  tl.to(q('.rr-engineering text'), { opacity: 0, duration: 0.4 }, T(3, 0.26))
  const n = q('.rr-item-what').length
  q('.rr-item-what').forEach((_, i) => to(`.rr-item-what-${i}`, 3, 0.3 + (n - 1 - i) * 0.13, { x: PAPER.x + 1 - COL.what, y: 6 + i * 2 }, 0.1))
  tl.to(q('.rr-engineering text'), { opacity: 1, duration: 0.4 }, T(3, 0.88))
  return tl
})
