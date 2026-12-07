import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, tile, verbs, TYPE, ROLE } from './kit.ts'

// Page 12: UML and what it shows; then its diagram family: structure (static) and behavior (dynamic).
// The three diagrams this lecture uses are numbered in the order they come: class, use case, sequence.
const BLUEPRINT = ['activities (jobs)', 'components and how they interact', 'how the system will run', 'how entities interact', 'external user interface']
const STRUCT = ['Class', 'Component', 'Object', 'Profile', 'Composite structure', 'Deployment', 'Package']
const BEHAV = ['Activity', 'Use case', 'State machine', 'Interaction']
const INTER = ['Sequence', 'Communication', 'Interaction overview', 'Timing']
const RY = (i: number) => 27.4 + i * 6.6
const MARK: Record<string, number> = { Class: 1, 'Use case': 2, Sequence: 3 }

export default gsapScene(({ root, gsap, at, durations }) => {
  const leaf = (x: number, y: number, w: number, s: string, cls: string) => {
    const n = MARK[s]
    return `<g class="${cls}">${card(x, y, w, 5.6, '', n ? 'accent' : '')}${text(x + 2.2, y + 4, s, n ? 'bold' : '', TYPE.small)}${n ? `<circle class="vw-badge" cx="${x + w - 3}" cy="${y + 2.8}" r="2.1"/>${text(x + w - 3, y + 3.85, String(n), 'vw-n bold', TYPE.small, 'middle')}` : ''}</g>`
  }
  const rail = (x: number, y0: number, n: number, cls: string) => `<path class="rm-edge vw-rail ${cls}" d="M${x} ${y0}V${RY(n - 1) + 2.8}${Array.from({ length: n }, (_, i) => `M${x} ${RY(i) + 2.8}H${x + 3}`).join('')}"/>`
  root.innerHTML = frame('rm-views', `
    <g class="vw-def">${text(80, 21, 'Unified Modeling Language', 'bold', TYPE.lead, 'middle')}${text(80, 27, 'a general-purpose modeling language to visualize system design', 'muted', TYPE.small, 'middle')}
      ${text(80, 38, 'architectural blueprints', 'accent bold', TYPE.small, 'middle')}
      ${BLUEPRINT.map((s, i) => { const r = i < 3 ? 0 : 1, c = i < 3 ? i : i - 3, n = r === 0 ? 3 : 2, w = 48; const x = 80 - (n * w + (n - 1) * 2) / 2 + c * (w + 2); return `<g class="vw-chip vw-chip-${i}">${card(x, 41 + r * 10, w, 8, '', 'user')}${text(x + w / 2, 46 + r * 10, s, '', TYPE.small, 'middle')}</g>` }).join('')}</g>
    <g class="vw-root">${tile(64, 2, 32, 8, 'Diagram', [], '', '')}<path class="rm-edge vw-trunk vw-trunk-s" d="M80 10.5V12.5H26V14.5"/><path class="rm-edge vw-trunk vw-trunk-b" d="M80 12.5H102V14.5"/></g>
    <g class="vw-s">${tile(6, 15, 40, 8, 'Structure', [], '', 'user')}${text(48, 20.8, 'static', 'accent bold', TYPE.body)}${rail(8, 23.5, STRUCT.length, 'vw-s-rail')}
      ${STRUCT.map((s, i) => leaf(11, RY(i), 42, s, `vw-leaf vw-s-${i}`)).join('')}</g>
    <g class="vw-b">${tile(82, 15, 40, 8, 'Behavior', [], '', 'system')}${text(124, 20.8, 'dynamic', 'accent bold', TYPE.body)}${rail(84, 23.5, BEHAV.length, 'vw-b-rail')}
      ${BEHAV.map((s, i) => leaf(87, RY(i), 34, s, `vw-leaf vw-b-${i}`)).join('')}
      <path class="rm-edge vw-i-rail" d="M121.5 ${RY(3) + 2.8}H124V${RY(6) + 2.8}${[3, 4, 5, 6].map(i => `M124 ${RY(i) + 2.8}H126`).join('')}"/>
      ${INTER.map((s, i) => leaf(126, RY(3 + i), 32, s, `vw-leaf vw-i-${i}`)).join('')}</g>
  `, `
    .rm-views .vw-rail,.rm-views .vw-i-rail,.rm-views .vw-trunk{stroke:${ROLE.line};stroke-width:.4}
    .rm-views .vw-badge{fill:${ROLE.accent}}
    .rm-views .vw-n{fill:var(--pm-color-on-accent)}
  `)
  const { q, tl, T, show, hide, hidden } = verbs(root, gsap, at, durations)
  hidden('.vw-def,.vw-chip,.vw-root,.vw-s,.vw-b,.vw-leaf')
  gsap.set(q('.vw-rail,.vw-i-rail,.vw-trunk'), { drawSVG: '0%' })
  // 0 uml: the name and what it shows.
  show('.vw-def', 0, 0.04)
  BLUEPRINT.forEach((_, i) => show(`.vw-chip-${i}`, 0, 0.24 + i * 0.1, { y: 2 }))
  // 1 static: the blueprints give way to the diagram family; the structure branch grows.
  hide('.vw-def', 1, 0.02)
  show('.vw-root', 1, 0.1)
  tl.to(q('.vw-trunk-s'), { drawSVG: '100%', duration: 0.5 }, T(1, 0.14))
  show('.vw-s', 1, 0.22)
  tl.to(q('.vw-s-rail'), { drawSVG: '100%', duration: 0.6 }, T(1, 0.3))
  STRUCT.forEach((_, i) => show(`.vw-s-${i}`, 1, 0.32 + i * 0.05, { x: -2 }))
  // 2 dynamic: the behavior branch, then interaction diagrams under it.
  tl.to(q('.vw-trunk-b'), { drawSVG: '100%', duration: 0.4 }, T(2, 0.02))
  show('.vw-b', 2, 0.06)
  tl.to(q('.vw-b-rail'), { drawSVG: '100%', duration: 0.6 }, T(2, 0.1))
  BEHAV.forEach((_, i) => show(`.vw-b-${i}`, 2, 0.14 + i * 0.07, { x: -2 }))
  tl.to(q('.vw-i-rail'), { drawSVG: '100%', duration: 0.5 }, T(2, 0.48))
  INTER.forEach((_, i) => show(`.vw-i-${i}`, 2, 0.52 + i * 0.07, { x: -2 }))
  return tl
})
