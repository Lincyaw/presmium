import { gsapScene } from '@lincyaw/addon-motion/scene'
import { edge, frame, text, TYPE } from './kit.ts'

// Left: an execution tree that grows with each step. Right: the practical issues, one row each, in the order they
// are met; the detail line says what makes each one hard.
const ISSUES = [
  ['Unbounded loops or recursion', 'potentially infinite execution tree'],
  ['Path explosion', 'two feasible choices per level: 2ⁿ paths at depth n'],
  ['Heap modeling', 'symbolic data structures and pointers'],
  ['Environment modeling', 'native / system / library calls, files, network'],
  ['SMT solver limitations', 'complex path constraints'],
  ['Coverage problem', 'hard to reach deep, especially with loops'],
]
const STEP = [0, 1, 2, 2, 3, 3]
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const layers = [1, 2, 4, 8]
  const xy = (level: number, i: number) => ({ x: 4 + 60 * (i + .5) / layers[level]!, y: 12 + level * 14 })
  const nodes = layers.flatMap((count, level) => Array.from({ length: count }, (_, i) => {
    const p = xy(level, i)
    const parent = level ? xy(level - 1, Math.floor(i / 2)) : p
    return `<g class="ob-layer ob-layer-${level}">${level ? edge(`M${parent.x} ${parent.y + 1.4}L${p.x} ${p.y - 1.4}`, 'ob-branch') : ''}<circle cx="${p.x}" cy="${p.y}" r="1.4" fill="var(--pm-color-surface)" stroke="var(--pm-color-line-strong)" stroke-width=".4"/></g>`
  })).join('')
  root.innerHTML = frame(`${nodes}
    ${edge('M36 8C46 3 50 15 37.6 13.2', 'ob-loop-edge')}<path class="ob-loop-head" d="M37.4 13.1l2.6-2 .4 3.2z" fill="var(--pm-color-accent)"/>
    <g class="ob-more">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => text(4 + 60 * (i + .5) / 8, 61, '⋮', 'se-mid se-muted', TYPE.lead)).join('')}</g>
    <g class="ob-deep">${edge('M4 66H64', 'ob-deep-line')}${text(34, 72, 'deep paths out of reach', 'se-mid se-danger', TYPE.small)}</g>
    ${ISSUES.map(([name, detail], i) => `<g class="ob-row ob-row-${i}">${text(74, 10 + i * 11, name!, 'se-bold se-danger', TYPE.body)}${text(74, 15 + i * 11, detail!, 'se-muted', TYPE.small)}</g>`).join('')}`, 'obstacles')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.ob-layer,.ob-row,.ob-loop-head,.ob-more,.ob-deep'), { opacity: 0 })
  gsap.set(q('.ob-branch,.ob-loop-edge,.ob-deep-line'), { drawSVG: '0%' })
  const row = (i: number, f: number) => tl.fromTo(q(`.ob-row-${i}`), { opacity: 0, x: 2 }, { opacity: 1, x: 0, duration: .4, immediateRender: false }, T(STEP[i]!, f))
  // tree: a loop sends execution back to the same branch, so the tree has no end.
  tl.to(q('.ob-layer-0'), { opacity: 1, duration: .3 }, T(0, .06))
  tl.to(q('.ob-loop-edge'), { drawSVG: '100%', duration: .7 }, T(0, .16))
  tl.to(q('.ob-loop-head'), { opacity: 1, duration: .1 }, T(0, .16) + .65)
  row(0, .4)
  // growth: every level of branches doubles the paths.
  for (let level = 1; level < 4; level++) {
    tl.to(q(`.ob-layer-${level}`), { opacity: 1, duration: .2 }, T(1, .04 + (level - 1) * .14))
    tl.to(q(`.ob-layer-${level} .ob-branch`), { drawSVG: '100%', duration: .45 }, T(1, .04 + (level - 1) * .14))
  }
  tl.to(q('.ob-more'), { opacity: 1, duration: .35 }, T(1, .46))
  row(1, .56)
  // models: data structures and the environment must be modeled symbolically.
  row(2, .1)
  row(3, .4)
  // solver: complex constraints, and the deep part of the tree stays out of reach.
  row(4, .08)
  tl.to(q('.ob-layer-3,.ob-more'), { opacity: .35, duration: .5 }, T(3, .36))
  tl.to(q('.ob-deep'), { opacity: 1, duration: .3 }, T(3, .4))
  tl.to(q('.ob-deep-line'), { drawSVG: '100%', stroke: color('danger'), duration: .6 }, T(3, .4))
  row(5, .5)
  return tl
})
