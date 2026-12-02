import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, edge, frame, text, TYPE } from './kit.ts'

// Source p26. The growing tree is a schematic of branches, not a measured path count.
const WORDS = { loop: 'Loops / recursion', growth: 'Path explosion', heap: 'Heap modeling', environment: 'Environment modeling', solver: 'Complex path constraints', depth: 'Coverage at depth' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const layers = [1, 2, 4, 8]
  const xy = (level: number, i: number) => ({ x: 6 + 58 * (i + .5) / layers[level]!, y: 10 + level * 13 })
  const nodes = layers.flatMap((count, level) => Array.from({ length: count }, (_, i) => {
    const p = xy(level, i)
    const parent = level ? xy(level - 1, Math.floor(i / 2)) : p
    return `<g class="ob-layer ob-layer-${level}">${level ? edge(`M${parent.x} ${parent.y + 1.4}L${p.x} ${p.y - 1.4}`, 'ob-branch') : ''}<circle cx="${p.x}" cy="${p.y}" r="1.4" fill="var(--pm-color-surface)" stroke="var(--pm-color-line-strong)" stroke-width=".4"/></g>`
  })).join('')
  root.innerHTML = frame(`${nodes}
    <g class="ob-loop">${edge('M37 6C49 1 52 14 42 15', 'ob-loop-edge')}<path d="M42 15l2.5-2.3.6 3.2z" fill="var(--pm-color-accent)"/>${text(73, 13, WORDS.loop, 'se-bold', TYPE.lead)}${text(73, 20, 'Unbounded execution tree', 'se-muted')}</g>
    <g class="ob-growth">${text(73, 31, WORDS.growth, 'se-warn se-bold', TYPE.lead)}${text(73, 38, 'A branch creates more paths', 'se-muted')}</g>
    <g class="ob-models">${box(73, 45, 38, 16)}${text(77, 51, WORDS.heap)}${text(77, 57, 'Pointers / cells', 'se-muted', TYPE.small)}${box(115, 45, 42, 16)}${text(119, 51, 'Environment')}${text(119, 57, 'Libraries / files', 'se-muted', TYPE.small)}</g>
    <g class="ob-limit">${edge('M5 58H65', 'ob-limit-line')}${text(5, 66, WORDS.depth, 'se-warn')}${text(73, 70, WORDS.solver, 'se-warn')}</g>`, 'obstacles')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.ob-layer, .ob-loop, .ob-growth, .ob-models, .ob-limit'), { opacity: 0 })
  gsap.set(q('.ob-branch, .ob-loop-edge, .ob-limit-line'), { drawSVG: '0%' })
  tl.to(q('.ob-layer-0, .ob-loop'), { opacity: 1, duration: .4 }, T(0, .04))
  tl.to(q('.ob-loop-edge'), { drawSVG: '100%', duration: .7 }, T(0, .19))
  for (let level = 1; level < 4; level++) {
    tl.to(q(`.ob-layer-${level}`), { opacity: 1, duration: .2 }, T(1, .06 + level * .12))
    tl.to(q(`.ob-layer-${level} .ob-branch`), { drawSVG: '100%', duration: .6 }, T(1, .06 + level * .12))
  }
  tl.to(q('.ob-growth'), { opacity: 1, duration: .35 }, T(1, .63))
  tl.to(q('.ob-models'), { opacity: 1, duration: .45 }, T(2, .18))
  tl.to(q('.ob-models .se-box'), { stroke: color('warn'), duration: .5 }, T(2, .42))
  tl.to(q('.ob-limit'), { opacity: 1, duration: .3 }, T(3, .09))
  tl.to(q('.ob-limit-line'), { drawSVG: '100%', stroke: color('warn'), duration: .75 }, T(3, .23))
  tl.to(q('.ob-layer-3'), { opacity: .4, duration: .5 }, T(3, .49))
  return tl
})
