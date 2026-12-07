import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, tile, verbs, TYPE } from './kit.ts'

// Page 3: the five types of requirements around one system, one per step, each with its own examples.
// Functional on the left (category 1), nonfunctional on the right (category 2).
const TYPES = [
  { name: 'Functionality', detail: ['what the software', 'is supposed to do'], x: 4, y: 14, tone: 'user' as const, from: [66, 35] },
  { name: 'External interfaces', detail: ['people · hardware', 'other software'], x: 4, y: 44, tone: 'user' as const, from: [66, 39] },
  { name: 'Performance', detail: ['speed · availability', 'response · recovery time'], x: 104, y: 8, tone: 'system' as const, from: [94, 33] },
  { name: 'Quality attributes', detail: ['portability · correctness', 'maintainability · security'], x: 104, y: 30, tone: 'system' as const, from: [94, 37] },
  { name: 'Design constraints', detail: ['standards · implementation', 'operations · legal'], x: 104, y: 52, tone: 'system' as const, from: [94, 41] },
]
const W = 52, H = 18

export default gsapScene(({ root, gsap, at, durations }) => {
  const link = (t: typeof TYPES[number], i: number) => {
    const left = t.x < 80, ex = left ? t.x + W : t.x, ey = t.y + H / 2
    const [hx, hy] = t.from
    return `<path class="rm-edge rd-link rd-link-${i}" d="M${hx} ${hy}C${(hx! + ex) / 2} ${hy} ${(hx! + ex) / 2} ${ey} ${ex} ${ey}"/>`
  }
  root.innerHTML = frame('rm-dimensions', `
    ${TYPES.map(link).join('')}
    <g class="rd-hub">${card(66, 29, 28, 16, '', 'accent')}${text(80, 38.6, 'System', 'bold', TYPE.lead, 'middle')}</g>
    <g class="rd-group rd-group-0">${text(30, 9, 'functional', 'muted', TYPE.small, 'middle')}</g>
    <g class="rd-group rd-group-1">${text(130, 4.6, 'nonfunctional', 'muted', TYPE.small, 'middle')}</g>
    ${TYPES.map((t, i) => tile(t.x, t.y, W, H, t.name, t.detail, `rd-type rd-type-${i}`, t.tone)).join('')}
  `)
  const { tl, show, draw, hidden } = verbs(root, gsap, at, durations)
  hidden('.rd-hub,.rd-group,.rd-type,.rd-link')
  gsap.set(root.querySelectorAll('.rd-link'), { drawSVG: '0%' })
  show('.rd-hub', 0, 0.04, { y: 2 })
  TYPES.forEach((t, k) => {
    // Each state: the link grows out of the system, then the type's card arrives at its end.
    const f = k === 0 ? 0.24 : 0.06
    if (k === 0) show('.rd-group-0', 0, 0.18)
    if (k === 2) show('.rd-group-1', 2, 0.02)
    draw(`.rd-link-${k}`, k, f, 0.1)
    show(`.rd-type-${k}`, k, f + 0.14, { x: t.x < 80 ? -3 : 3 })
  })
  return tl
})
