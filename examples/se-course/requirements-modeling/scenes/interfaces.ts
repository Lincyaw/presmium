import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, tile, verbs, ROLE, TYPE } from './kit.ts'

// Page 5: the software system and the four kinds of party it exchanges data with. One exchange (with users) is
// picked; its specification fills up in three groups: ends and purpose, formats and units, range and relationships.
const PARTIES = ['Users', 'Hardware', 'Networks', 'Other software']
const PY = (i: number) => 5 + i * 17
const SYS = { x: 42, y: 28, w: 22, h: 20 }
const GROUPS = [
  { name: 'ends', rows: ['purpose', 'source of input', 'destination of output'] },
  { name: 'format', rows: ['units of measure', 'screen and window formats', 'data and command formats'] },
  { name: 'range', rows: ['valid range · accuracy · tolerance', 'relationships to other inputs / outputs'] },
]
const SPEC = { x: 74, w: 84 }
const GY = [12, 36, 60]

export default gsapScene(({ root, gsap, at, durations, color }) => {
  const spoke = (i: number) => {
    const y = PY(i) + 5, sy = SYS.y + 4 + i * 4
    return `<path class="rm-edge ri-spoke ri-spoke-${i}" d="M30 ${y}C36 ${y} 36 ${sy} ${SYS.x} ${sy}"/>`
  }
  const group = (g: typeof GROUPS[number], k: number) => `<g class="ri-group ri-group-${k}">
    ${text(SPEC.x + 2, GY[k]! + 3.8, g.name, 'accent bold', TYPE.small)}
    ${g.rows.map((r, i) => `<g class="ri-row ri-row-${k}-${i}">${card(SPEC.x + 16, GY[k]! + i * 7.4, SPEC.w - 16, 6.4)}${text(SPEC.x + 19, GY[k]! + i * 7.4 + 4.4, r, '', TYPE.small)}</g>`).join('')}</g>`
  root.innerHTML = frame('rm-interfaces', `
    ${[0, 1, 2, 3].map(spoke).join('')}
    ${PARTIES.map((p, i) => tile(2, PY(i), 28, 10, p, [], `ri-party ri-party-${i}`, i === 0 ? 'user' : '')).join('')}
    <g class="ri-system">${card(SYS.x, SYS.y, SYS.w, SYS.h, '', 'system')}${text(SYS.x + SYS.w / 2, SYS.y + 9, 'Software', 'bold', TYPE.body, 'middle')}${text(SYS.x + SYS.w / 2, SYS.y + 13.6, 'system', 'bold', TYPE.body, 'middle')}</g>
    <g class="ri-pick"><path class="ri-callout" d="M${SYS.x + SYS.w} ${SYS.y + 4}C68 ${SYS.y + 4} 68 6 ${SPEC.x} 6"/>${text(SPEC.x + 2, 6.8, 'Interface: Users ↔ Software system', 'bold', TYPE.body)}</g>
    ${GROUPS.map(group).join('')}
  `, `
    .rm-interfaces .ri-callout{fill:none;stroke:${ROLE.accent};stroke-width:.4;stroke-dasharray:1.2 .9}
  `)
  const { q, tl, T, show, draw, to, hidden } = verbs(root, gsap, at, durations)
  hidden('.ri-party,.ri-system,.ri-spoke,.ri-pick,.ri-group,.ri-row')
  gsap.set(q('.ri-spoke,.ri-callout'), { drawSVG: '0%' })
  // 0 ends: the system, its four kinds of party; the exchange with users is picked; its ends and purpose are written.
  show('.ri-system', 0, 0.02)
  q('.ri-party').forEach((_, i) => { show(`.ri-party-${i}`, 0, 0.1 + i * 0.05, { x: -2 }); draw(`.ri-spoke-${i}`, 0, 0.12 + i * 0.05, 0.08) })
  to('.ri-spoke-0', 0, 0.42, { stroke: color('accent'), strokeWidth: 0.8 }, 0.06)
  tl.set(q('.ri-pick'), { opacity: 1 }, T(0, 0.5))
  tl.fromTo(q('.ri-callout'), { drawSVG: '0%' }, { drawSVG: '100%', duration: 0.5, immediateRender: false }, T(0, 0.5))
  tl.fromTo(q('.ri-pick text'), { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, T(0, 0.58))
  GROUPS.forEach((g, k) => {
    // Each state adds one group of the specification, row by row.
    const f = k === 0 ? 0.66 : 0.06
    tl.set(q(`.ri-group-${k}`), { opacity: 1 }, T(k, f))
    show(`.ri-group-${k} > text`, k, f)
    g.rows.forEach((_, i) => show(`.ri-row-${k}-${i}`, k, f + 0.08 + i * (k === 0 ? 0.06 : 0.12), { x: 3 }))
  })
  return tl
})
