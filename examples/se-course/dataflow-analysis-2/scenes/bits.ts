import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, card, group, edge, tools } from './kit.ts'
import { DEFINITIONS, bits, union } from './data.ts'

// The eight definitions of the running example as cards; bit i from the left is Di.
// S = {D1, D3, D4}; the second operand is {D3, D4, D5, D6}.
const selected = [1, 3, 4]
const other = [3, 4, 5, 6]
const result = union(selected, other)
const X = (i: number) => 9 + i * 18.5
const CARD = (i: number) => ({ x: i < 4 ? 6 : 84, y: 3 + (i % 4) * 8.5 })
const STRIP = 48
export default gsapScene(ctx => {
  const { root, color } = ctx
  frame(root,
    group('rb-list', DEFINITIONS.map((d, i) => {
      const { x, y } = CARD(i)
      return group(`rb-card rb-card-${d.id}`, `${card(x, y, 70, 7.2, 'rb-card-box')}${text(x + 3, y + 5.1, `D${d.id}`, 'rd-mono rd-heavy', TYPE.body)}${text(x + 14, y + 5.1, d.statement, 'rd-mono', TYPE.body)}`)
    }).join('')) +
    group('rb-member', text(80, 42, 'S = {D1, D3, D4}', 'rd-mono rd-accent', TYPE.lead, 'middle')) +
    group('rb-strip', DEFINITIONS.map((d, i) => `${text(X(i) + 7, STRIP - 2, `D${d.id}`, 'rd-muted rd-mono', TYPE.small, 'middle')}${rect(X(i), STRIP, 14, 10, `rb-cell rb-cell-${d.id}`)}${text(X(i) + 7, STRIP + 7.4, '0', `rb-zero rb-zero-${d.id} rd-mono`, TYPE.lead, 'middle')}${text(X(i) + 7, STRIP + 7.4, '1', `rb-one rb-one-${d.id} rd-mono rd-accent rd-heavy`, TYPE.lead, 'middle')}`).join('') + text(4, STRIP + 7.4, 'S', 'rd-accent rd-heavy', TYPE.lead)) +
    group('rb-code', text(80, 71, bits(selected), 'rd-mono rd-accent rd-heavy', TYPE.big, 'middle')) +
    group('rb-or', `${text(4, 40, 'OR', 'rd-muted rd-heavy', TYPE.lead)}${DEFINITIONS.map((d, i) => text(X(i) + 7, 40, bits(other)[i]!, `rd-mono ${other.includes(d.id) ? 'rd-fact rd-heavy' : ''}`, TYPE.lead, 'middle')).join('')}${edge('M4 44H158')}`) +
    group('rb-res', `${text(4, 53, '=', 'rd-muted rd-heavy', TYPE.lead)}${DEFINITIONS.map((d, i) => text(X(i) + 7, 53, bits(result)[i]!, `rd-mono ${result.includes(d.id) ? 'rd-ok rd-heavy' : ''}`, TYPE.lead, 'middle')).join('')}${text(80, 64, '1 if 1 in either vector', 'rd-muted', TYPE.body, 'middle')}`)
  )
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.rb-member,.rb-strip,.rb-one,.rb-code,.rb-or,.rb-res')
  // membership: the three members are outlined, the rest step back.
  DEFINITIONS.filter(d => !selected.includes(d.id)).forEach(d => tl.to(q(`.rb-card-${d.id}`), { opacity: .35, duration: D(1, .08) }, T(1, .08)))
  selected.forEach((id, i) => tl.to(q(`.rb-card-${id} .rb-card-box`), { stroke: color('accent'), duration: .3 }, T(1, .18 + i * .08)))
  show('.rb-member', 1, .46)
  // encode: the strip appears all zero, then each member's cell turns to 1, left to right.
  show('.rb-strip', 2, .06)
  selected.forEach((id, i) => {
    const f = .22 + i * .11
    tl.to(q(`.rb-cell-${id}`), { stroke: color('accent'), duration: .25 }, T(2, f))
    hide(`.rb-zero-${id}`, 2, f)
    show(`.rb-one-${id}`, 2, f + .04)
  })
  show('.rb-code', 2, .62)
  // union: the list and the code leave; the strip rises to make room for the OR below it.
  hide('.rb-list,.rb-code,.rb-member', 3, 0)
  tl.to(q('.rb-strip'), { y: 20 - STRIP, duration: .7, ease: 'power2.inOut' }, T(3, .08))
  show('.rb-or', 3, .28)
  show('.rb-res', 3, .52)
  return tl
})
