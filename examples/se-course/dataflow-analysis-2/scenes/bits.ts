import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, chip, edge, tools } from './kit.ts'
import { DEFINITIONS, bits, union } from './data.ts'

// The first eight bits specialize the definition-index convention in PDF p30.
const selected = [1, 3, 4]
const other = [3, 4, 5, 6]
const result = union(selected, other)
const X = (i: number) => 10 + i * 18
export default gsapScene(ctx => {
  const { root, gsap, color } = ctx
  frame(root,
    group('rb-source', DEFINITIONS.map((d, i) => {
      const x = i < 4 ? 4 : 84, y = 2 + (i % 4) * 7.5
      return `${selected.includes(d.id) ? '' : chip(x, y, `D${d.id}`, '', ROLE.fact, 12)}${text(x + 16, y + 5.7, d.statement, 'rd-mono', TYPE.small)}`
    }).join('')) +
    selected.map(id => {
      const i = id - 1, y = 2 + i * 7.5
      return chip(4, y, `D${id}`, `rb-selected rb-d${id}`, ROLE.fact, 12)
    }).join('') +
    group('rb-strip', DEFINITIONS.map((d, i) => `${text(X(i) + 6, 47, `D${d.id}`, 'rd-muted', TYPE.small, 'middle')}${rect(X(i), 49, 12, 9)}${text(X(i) + 6, 55.8, '0', `rb-zero rb-zero-${d.id} rd-mono`, TYPE.lead, 'middle')}${text(X(i) + 6, 55.8, '1', `rb-one rb-one-${d.id} rd-mono rd-fact`, TYPE.lead, 'middle')}`).join('')) +
    group('rb-member', text(80, 71, 'S = {D1, D3, D4}', 'rd-mono', TYPE.lead, 'middle')) +
    group('rb-or', `${text(4, 9, 'Bitwise OR', 'rd-heavy', TYPE.lead)}${text(4, 33, 'S', 'rd-muted', TYPE.small)}${text(4, 52, 'OR', 'rd-muted', TYPE.small)}${text(4, 70, '=', 'rd-muted', TYPE.lead)}${DEFINITIONS.map((d, i) => text(X(i)+6, 52, bits(other)[i]!, `rd-mono ${other.includes(d.id)?'rd-fact':''}`, TYPE.lead, 'middle')).join('')}${edge('M10 57H148')}${DEFINITIONS.map((d, i) => text(X(i)+6, 70, bits(result)[i]!, `rb-result rb-result-${d.id} rd-mono ${result.includes(d.id)?'rd-ok':''}`, TYPE.lead, 'middle')).join('')}`)
  )
  const { tl, q, T, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.rb-strip,.rb-member,.rb-one,.rb-or,.rb-result')
  // Membership is first a selection of the original definition tokens.
  hide('.rb-source',1,0)
  selected.forEach(id => {
    const originalY = 2 + (id-1)*7.5
    tl.to(q(`.rb-d${id}`), { x:X(id-1)-4, y:34-originalY, duration:.7, ease:'power2.inOut' }, T(1,.12))
  })
  show('.rb-member',1,.43)
  show('.rb-strip',2,.04)
  selected.forEach((id,i) => {
    const f=.16+i*.09
    hide(`.rb-zero-${id}`,2,f)
    show(`.rb-one-${id}`,2,f+.08)
    tl.to(q(`.rb-d${id} rect`),{stroke:color('ok'),duration:.35},T(2,f+.08))
  })
  // Keep the same bit cells; make room for the second operand below them.
  hide('.rb-source,.rb-selected,.rb-member',3,0)
  tl.to(q('.rb-strip'),{y:-23,duration:.65,ease:'power2.inOut'},T(3,.09))
  show('.rb-or',3,.25)
  DEFINITIONS.forEach((d,i)=> {
    const f=.36+i*.018
    tl.to(q(`.rb-result-${d.id}`),{opacity:1,duration:.23},T(3,f))
    if(other.includes(d.id)&&!selected.includes(d.id)) tl.to(q(`.rb-result-${d.id}`),{fill:color('ok'),duration:.25},T(3,f))
  })
  return tl
})
