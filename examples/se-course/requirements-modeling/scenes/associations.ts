import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, verbs, TYPE, ROLE } from './kit.ts'

// Page 15: an association between classes with its optional label and roles (and what a link between objects means),
// then multiplicity at each end, then navigability as three directed rows.
const L = { x: 14, w: 34 }, R = { x: 112, w: 34 }
const cls = (x: number, y: number, name: string) => `${card(x, y, 34, 9, 'as-class', 'user')}${text(x + 17, y + 6.1, name, 'bold', TYPE.body, 'middle')}`
const line = (y: number, c = '') => `<path class="rm-edge as-line ${c}" d="M${L.x + L.w} ${y + 4.5}H${R.x}"/>`
const LINKS = ['A sends a message to B', 'A has an attribute whose value is B', 'A creates B', 'A receives a message with B as argument']
const KINDS = [['exact number', '1, 2 … (1 is the default)'], ['arbitrary number', '* (zero or more)'], ['range', '1..3, 1..*']]
const NAV = [
  { head: 'company', label: 'Person knows about Company' },
  { head: 'person', label: 'Company knows about Person' },
  { head: 'both', label: 'Person and Company know about each other' },
]
const openHead = (x: number, y: number, dir: 1 | -1) => `<path class="as-open" d="M${x - dir * 2.4} ${y - 1.5}L${x} ${y}L${x - dir * 2.4} ${y + 1.5}"/>`

export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame('rm-associations', `
    <g class="as-roles">${cls(L.x, 10, 'Person')}${cls(R.x, 10, 'Company')}${line(10)}
      <g class="as-label">${text(80, 12.6, 'works for', 'bold', TYPE.body, 'middle')}${text(80, 5, 'optional label', 'accent', TYPE.small, 'middle')}</g>
      <g class="as-role">${text(L.x + L.w + 2, 19.6, 'employee', '', TYPE.body)}${text(R.x - 2, 19.6, 'employer', '', TYPE.body, 'end')}${text(80, 24.4, 'optional roles', 'accent', TYPE.small, 'middle')}</g></g>
    <g class="as-links">${text(14, 36, 'a link between objects A and B:', 'muted bold', TYPE.small)}${LINKS.map((s, i) => `<g class="as-link as-link-${i}">${card(14 + (i % 2) * 67, 39 + Math.floor(i / 2) * 10, 65, 8)}${text(16.4 + (i % 2) * 67, 44.2 + Math.floor(i / 2) * 10, s, '', TYPE.small)}</g>`).join('')}</g>
    <g class="as-mult">
      <g class="as-row as-row-0">${cls(L.x, 8, 'City')}${cls(R.x, 8, 'Country')}${line(8)}${text(80, 10.8, 'is capital of', '', TYPE.body, 'middle')}${text(L.x + L.w + 1.6, 18, '1', 'as-m bold', TYPE.lead)}${text(R.x - 1.6, 18, '0..1', 'as-m bold', TYPE.lead, 'end')}${text(80, 25, '1-to-(at most) 1', 'muted', TYPE.small, 'middle')}</g>
      <g class="as-row as-row-1">${cls(L.x, 32, 'Polygon')}${cls(R.x, 32, 'Point')}${line(32)}${text(R.x - 1.6, 42, '3..*', 'as-m bold', TYPE.lead, 'end')}${text(80, 49, '1-to-many', 'muted', TYPE.small, 'middle')}</g>
      <g class="as-kinds">${KINDS.map(([a, b], i) => `<g class="as-kind as-kind-${i}">${card(4 + i * 51.4, 56, 49.4, 15, '', 'accent')}${text(6.6 + i * 51.4, 61.8, a!, 'bold', TYPE.small)}${text(6.6 + i * 51.4, 67.4, b!, 'rm-mono', TYPE.small)}</g>`).join('')}</g></g>
    <g class="as-nav">${NAV.map((n, i) => {
      const y = 4 + i * 23
      return `<g class="as-nrow as-nrow-${i}">${cls(L.x, y, 'Person')}${cls(R.x, y, 'Company')}${line(y)}${text(L.x + L.w + 1.6, y + 3, '*', 'as-m bold', TYPE.lead)}
        <g class="as-dir">${n.head !== 'person' ? openHead(R.x - 0.3, y + 4.5, 1) : ''}${n.head !== 'company' ? openHead(L.x + L.w + 0.3, y + 4.5, -1) : ''}</g>
        ${text(80, y + 15.4, n.label, 'accent', TYPE.body, 'middle')}</g>`
    }).join('')}</g>
  `, `
    .rm-associations .as-line{stroke:${ROLE.ink};stroke-width:.45}
    .rm-associations .as-open{fill:none;stroke:${ROLE.ink};stroke-width:.5;stroke-linejoin:round}
    .rm-associations .as-m{fill:${ROLE.accent}}
  `)
  const { q, tl, T, show, hide, hidden } = verbs(root, gsap, at, durations)
  hidden('.as-roles,.as-label,.as-role,.as-links,.as-link,.as-mult,.as-row,.as-kind,.as-nav,.as-nrow,.as-dir')
  gsap.set(q('.as-line'), { drawSVG: '0%' })
  const grow = (s: string, k: number, f: number) => tl.to(q(`${s} .as-line`), { drawSVG: '100%', duration: 0.55, ease: 'power2.inOut' }, T(k, f))
  // 0 roles: two classes, the association, its label, its roles; what a link between objects means.
  show('.as-roles', 0, 0.02)
  grow('.as-roles', 0, 0.12)
  show('.as-label', 0, 0.24, { y: -1 })
  show('.as-role', 0, 0.38, { y: 1 })
  show('.as-links', 0, 0.52)
  LINKS.forEach((_, i) => show(`.as-link-${i}`, 0, 0.56 + i * 0.08, { y: 2 }))
  // 1 multiplicity: the first example leaves; numbers at the ends of two associations; the notations.
  hide('.as-roles,.as-links', 1, 0.02)
  tl.set(q('.as-mult'), { opacity: 1 }, T(1, 0.08))
  ;[0, 1].forEach(r => { show(`.as-row-${r}`, 1, 0.1 + r * 0.22); grow(`.as-row-${r}`, 1, 0.14 + r * 0.22) })
  KINDS.forEach((_, i) => show(`.as-kind-${i}`, 1, 0.58 + i * 0.1, { y: 2 }))
  // 2 navigation: three rows; each direction appears only after its line.
  hide('.as-mult', 2, 0.02)
  tl.set(q('.as-nav'), { opacity: 1 }, T(2, 0.08))
  NAV.forEach((_, i) => {
    const f = 0.1 + i * 0.26
    show(`.as-nrow-${i}`, 2, f)
    grow(`.as-nrow-${i}`, 2, f + 0.02)
    show(`.as-nrow-${i} .as-dir`, 2, f + 0.12)
  })
  return tl
})
