import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, verbs, TYPE, ROLE } from './kit.ts'

// Page 14: one class built compartment by compartment (name, attributes with types, operations with signatures);
// visibility on a second class; then three equally valid forms of the same class, down to the name alone.
const X = 55, W = 50, Y = 12
const HEAD = 10, ATTR = 12, OPS = 16
const NAME = 'TariffSchedule'
const member = (x: number, y: number, s: string, cls = '') => text(x + 2.6, y, s, `cl-member ${cls}`, TYPE.body)
const klass = (x: number, cls: string, attrs: string[], ops: string[], frameCls = '') => `<g class="${cls}">
  <rect class="cl-box ${frameCls}" x="${x}" y="${Y}" width="${W}" height="${HEAD + (attrs.length ? ATTR : 0) + (ops.length ? OPS : 0)}" rx="0.8"/>
  <rect class="cl-head" x="${x}" y="${Y}" width="${W}" height="${HEAD}" rx="0.8"/>${text(x + W / 2, Y + 6.6, NAME, 'bold', TYPE.lead, 'middle')}
  ${attrs.length ? `<g class="cl-attrs"><path class="cl-rule" d="M${x} ${Y + HEAD}H${x + W}"/>${attrs.map(a => member(x, Y + HEAD + 7.4, a)).join('')}</g>` : ''}
  ${ops.length ? `<g class="cl-ops"><path class="cl-rule" d="M${x} ${Y + HEAD + ATTR}H${x + W}"/>${ops.map((o, i) => member(x, Y + HEAD + ATTR + 6.4 + i * 5.6, o)).join('')}</g>` : ''}</g>`
const pointer = (x1: number, x2: number, y: number, label: string, cls: string, anchor: 'start' | 'end') =>
  `<g class="${cls}"><path class="cl-pointer" d="M${x1} ${y}H${x2}"/>${text(anchor === 'start' ? x2 + 1.6 : x2 - 1.6, y + 1.1, label, 'accent bold', TYPE.body, anchor)}</g>`
const VIS = [['+ name', 'public'], ['- password', 'private'], ['# price', 'protected']]

export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame('rm-class', `
    ${klass(X, 'cl-main', ['zone2price: Table'], ['getZones( ): Enumeration', 'getPrice(z: Zone): Price'], 'cl-main-box')}
    ${pointer(X + W + 1, X + W + 7, Y + 5, 'Name', 'cl-tag cl-tag-name', 'start')}
    ${pointer(X + W + 1, X + W + 7, Y + HEAD + 6, 'Attributes', 'cl-tag cl-tag-attrs', 'start')}
    ${pointer(X + W + 1, X + W + 7, Y + HEAD + ATTR + 8, 'Operations', 'cl-tag cl-tag-ops', 'start')}
    ${pointer(X - 1, X - 7, Y + HEAD + 6, 'Type', 'cl-tag cl-tag-type', 'end')}
    ${pointer(X - 1, X - 7, Y + HEAD + ATTR + 8, 'Signature', 'cl-tag cl-tag-sig', 'end')}
    <g class="cl-random"><rect class="cl-box" x="72" y="${Y}" width="40" height="${HEAD + 22}" rx="0.8"/><rect class="cl-head" x="72" y="${Y}" width="40" height="${HEAD}" rx="0.8"/>${text(92, Y + 6.6, 'RandomClass', 'bold', TYPE.lead, 'middle')}<path class="cl-rule" d="M72 ${Y + HEAD}H112"/>
      ${VIS.map(([m, v], i) => `<g class="cl-vis cl-vis-${i}">${member(72, Y + HEAD + 6 + i * 6.4, m!, 'rm-mono')}<path class="cl-pointer" d="M113 ${Y + HEAD + 4.9 + i * 6.4}H119"/>${text(120.6, Y + HEAD + 6 + i * 6.4, v!, 'accent bold', TYPE.body)}</g>`).join('')}</g>
    ${klass(55, 'cl-bare', ['zone2price'], ['getZones( )', 'getPrice( )'])}
    ${klass(108, 'cl-name', [], [])}
    <g class="cl-notes">${[['typed members', 2], ['untyped members', 55], ['name only', 108]].map(([s, x]) => text(Number(x) + W / 2, 56, String(s), 'muted', TYPE.small, 'middle')).join('')}
      ${text(80, 64, 'all three are valid UML', 'accent bold', TYPE.lead, 'middle')}${text(80, 70.5, 'the class name is the only mandatory part', 'muted', TYPE.body, 'middle')}</g>
  `, `
    .rm-class .cl-box{fill:${ROLE.surface};stroke:${ROLE.user};stroke-width:.45}
    .rm-class .cl-head{fill:var(--pm-color-category-1-soft);stroke:${ROLE.user};stroke-width:.45}
    .rm-class .cl-rule{stroke:${ROLE.user};stroke-width:.4}
    .rm-class .cl-pointer{fill:none;stroke:${ROLE.accent};stroke-width:.4}
  `)
  const { q, tl, T, D, show, hide, hidden } = verbs(root, gsap, at, durations)
  hidden('.cl-main,.cl-main .cl-attrs,.cl-main .cl-ops,.cl-tag,.cl-random,.cl-vis,.cl-bare,.cl-name,.cl-notes')
  gsap.set(q('.cl-main-box'), { attr: { height: HEAD } })
  // 0 name: the class, by name.
  show('.cl-main', 0, 0.04, { y: 2 })
  show('.cl-tag-name', 0, 0.3, { x: -2 })
  // 1 attributes: the box opens a compartment; the attribute and its type.
  tl.to(q('.cl-main-box'), { attr: { height: HEAD + ATTR }, duration: D(1, 0.1), ease: 'power2.inOut' }, T(1, 0.04))
  show('.cl-main .cl-attrs', 1, 0.16)
  show('.cl-tag-attrs', 1, 0.34, { x: -2 })
  show('.cl-tag-type', 1, 0.5, { x: 2 })
  // 2 operations: a third compartment; two operations and their signatures.
  tl.to(q('.cl-main-box'), { attr: { height: HEAD + ATTR + OPS }, duration: D(2, 0.1), ease: 'power2.inOut' }, T(2, 0.04))
  show('.cl-main .cl-ops', 2, 0.16)
  show('.cl-tag-ops', 2, 0.34, { x: -2 })
  show('.cl-tag-sig', 2, 0.5, { x: 2 })
  // 3 visibility: the tags leave and the class steps left; a second class shows the three visibility marks.
  hide('.cl-tag', 3, 0.02)
  tl.to(q('.cl-main'), { x: 2 - X, duration: D(3, 0.12), ease: 'power2.inOut' }, T(3, 0.08))
  show('.cl-random', 3, 0.26)
  VIS.forEach((_, i) => show(`.cl-vis-${i}`, 3, 0.36 + i * 0.12, { x: -2 }))
  // 4 minimal: the second class leaves; the same class in two shorter forms, each still valid.
  hide('.cl-random', 4, 0.02)
  show('.cl-bare', 4, 0.12, { x: -3 })
  show('.cl-name', 4, 0.32, { x: -3 })
  show('.cl-notes', 4, 0.52)
  return tl
})
