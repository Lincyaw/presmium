import { gsapScene } from '@lincyaw/addon-motion/scene'
import mapImage from '../images/map.jpeg'
import { frame, text, card, arrow, tile, verbs, TYPE, ROLE } from './kit.ts'

// Page 11: a map is an abstraction of reality. The map moves aside for what a model keeps and drops;
// then specifications, the precise statements obtained by modeling, at three stages, each between two parties.
const KEEPS = [
  ['abstractions of', 'things · people · processes'],
  ['relationships', 'between these abstractions'],
  ['simplifications', 'ignore irrelevant details'],
  ['relevance', 'depends on the purpose'],
]
const STAGES = [
  { name: 'requirement', left: 'end user', right: 'software developer' },
  { name: 'design', left: 'system architect', right: 'implementers' },
  { name: 'module', left: 'module user', right: 'module developer' },
]

export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame('rm-abstraction', `
    <g class="ra-map"><foreignObject class="ra-image" x="18" y="2" width="124" height="70"><img xmlns="http://www.w3.org/1999/xhtml" src="${mapImage}" alt="Map" style="width:100%;height:100%;object-fit:contain"/></foreignObject></g>
    <g class="ra-head">${text(84, 7, 'abstraction of reality', 'accent bold', TYPE.lead)}</g>
    ${KEEPS.map(([a, b], i) => `<g class="ra-keep ra-keep-${i}">${card(84, 11 + i * 12.6, 74, 11, '', i < 2 ? 'user' : 'system')}${text(87, 15.6 + i * 12.6, a!, 'bold', TYPE.small)}${text(87, 20 + i * 12.6, b!, '', TYPE.small)}</g>`).join('')}
    <g class="ra-complex">${text(84, 72.4, 'a means for dealing with complexity', 'muted', TYPE.small)}</g>
    <g class="ra-spec-head">${text(80, 6, 'specification: a precise statement of requirements', 'accent bold', TYPE.body, 'middle')}</g>
    ${STAGES.map((s, i) => {
      const y = 12 + i * 21
      return `<g class="ra-stage ra-stage-${i}">${tile(56, y, 48, 16, `${s.name} specification`, [], '', 'accent')}
        ${tile(4, y + 2, 40, 12, s.left, [], '', 'user')}${tile(116, y + 2, 40, 12, s.right, [], '', 'system')}
        <g class="ra-ties">${arrow(46, y + 8, 54.5, y + 8)}${arrow(114, y + 8, 105.5, y + 8)}</g></g>`
    }).join('')}
  `, `
    .rm-abstraction .ra-ties .rm-edge{stroke:${ROLE.ink}} .rm-abstraction .ra-ties .rm-head{fill:${ROLE.ink}}
  `)
  const { q, tl, T, D, show, hide, draw, hidden, undrawn } = verbs(root, gsap, at, durations)
  hidden('.ra-map,.ra-head,.ra-keep,.ra-complex,.ra-spec-head,.ra-stage,.ra-ties')
  undrawn('.ra-ties')
  // 0 reality: the map.
  show('.ra-map', 0, 0.06)
  // 1 purpose: the map moves aside; what an abstraction keeps, one by one.
  tl.to(q('.ra-image'), { attr: { x: 2, y: 10, width: 78, height: 54 }, duration: D(1, 0.12), ease: 'power2.inOut' }, T(1, 0.04))
  show('.ra-head', 1, 0.22, { x: 2 })
  KEEPS.forEach((_, i) => show(`.ra-keep-${i}`, 1, 0.3 + i * 0.12, { x: 3 }))
  show('.ra-complex', 1, 0.82)
  // 2 specification: three stages, each a precise statement between two parties.
  hide('.ra-map,.ra-head,.ra-keep,.ra-complex', 2, 0.02)
  show('.ra-spec-head', 2, 0.1)
  STAGES.forEach((_, i) => {
    show(`.ra-stage-${i}`, 2, 0.18 + i * 0.22, { y: 2 })
    draw(`.ra-stage-${i} .ra-ties`, 2, 0.26 + i * 0.22, 0.06)
  })
  return tl
})
