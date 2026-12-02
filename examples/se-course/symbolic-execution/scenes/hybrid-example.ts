import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, edge, frame, text, TYPE } from './kit.ts'

const WORDS = { random: 'Random testing', saved: 'Saved state: 2', solve: 's[0..3] = ICSE', concolic: 'Concolic testing', cover: 'COVER_ME', first: "c = ':'", second: 'c = \\n' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    ${text(2, 5, WORDS.random, 'se-concrete se-bold')}
    <circle class="hx-random-token" cx="18" cy="21" r="2.1" fill="var(--pm-color-category-1)"/>
    ${[18, 65, 112].map((x, i) => `<g class="hx-state hx-state-${i}"><circle cx="${x}" cy="21" r="8" fill="var(--pm-color-surface)" stroke="var(--pm-color-line-strong)" stroke-width=".4"/>${text(x, 22.5, String(i), 'se-mid se-bold', TYPE.lead)}</g>`).join('')}
    ${edge('M26 21H56', 'hx-edge hx-edge-1')}<path class="hx-head hx-head-1" d="M57 21l-2-1.3v2.6z" fill="var(--pm-color-category-1)"/>
    ${edge('M73 21H103', 'hx-edge hx-edge-2')}<path class="hx-head hx-head-2" d="M104 21l-2-1.3v2.6z" fill="var(--pm-color-category-1)"/>
    ${text(41.5, 16, WORDS.first, 'se-mid', TYPE.small)}${text(88.5, 16, WORDS.second, 'se-mid', TYPE.small)}
    <g class="hx-checkpoint"><circle cx="112" cy="21" r="10" fill="none" stroke="var(--pm-color-accent)" stroke-width=".65"/>${text(136, 25, 'Checkpoint', 'se-mid se-accent', TYPE.small)}${text(136, 38, WORDS.saved, 'se-mid se-accent', TYPE.small)}</g>
    <g class="hx-string">${text(2, 45, WORDS.concolic, 'se-symbolic se-bold')}${['I', 'C', 'S', 'E'].map((c, i) => `<g class="hx-char hx-char-${i}">${box(78 + i * 18, 43, 14, 12)}${text(85 + i * 18, 51.2, c, 'se-mid se-symbolic se-bold', TYPE.lead)}</g>`).join('')}</g>
    <g class="hx-query">${text(45, 62, WORDS.solve, 'se-mid se-code', TYPE.small)}</g>
    ${edge('M112 29V40M112 55V64', 'hx-cover-edge')}
    <g class="hx-cover">${box(92, 65, 40, 9)}${text(112, 71, WORDS.cover, 'se-mid se-ok se-bold')}</g>
    <circle class="hx-solved-token" cx="112" cy="32" r="1.8" fill="var(--pm-color-category-2)"/>
  `, 'hybrid-example')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.hx-head,.hx-checkpoint,.hx-string,.hx-char,.hx-query,.hx-cover,.hx-solved-token'), { opacity: 0 })
  gsap.set(q('.hx-edge,.hx-cover-edge'), { drawSVG: '0%' })
  tl.to(q('.hx-state-0 circle'), { fill: color('category-1-soft'), stroke: color('category-1'), duration: .3 }, T(0, .04))
  tl.to(q('.hx-edge-1'), { drawSVG: '100%', stroke: color('category-1'), duration: .45 }, T(0, .12))
  tl.to(q('.hx-head-1'), { opacity: 1, duration: .1 }, T(0, .25))
  tl.to(q('.hx-random-token'), { attr: { cx: 65 }, duration: .65, ease: 'power2.inOut' }, T(0, .16))
  tl.to(q('.hx-state-1 circle'), { fill: color('category-1-soft'), stroke: color('category-1'), duration: .3 }, T(0, .34))
  tl.to(q('.hx-edge-2'), { drawSVG: '100%', stroke: color('category-1'), duration: .45 }, T(0, .39))
  tl.to(q('.hx-head-2'), { opacity: 1, duration: .1 }, T(0, .52))
  tl.to(q('.hx-random-token'), { attr: { cx: 112 }, duration: .65, ease: 'power2.inOut' }, T(0, .43))
  tl.to(q('.hx-state-2 circle'), { fill: color('category-1-soft'), stroke: color('category-1'), duration: .3 }, T(0, .62))
  tl.to(q('.hx-checkpoint'), { opacity: 1, duration: .4 }, T(1, .20))
  tl.to(q('.hx-random-token'), { opacity: 0, duration: .2 }, T(1, .35))
  tl.to(q('.hx-string'), { opacity: 1, duration: .25 }, T(2, .06))
  q('.hx-char').forEach((c, i) => tl.to(c, { opacity: 1, duration: .3 }, T(2, .14 + i * .11)))
  tl.to(q('.hx-query'), { opacity: 1, duration: .3 }, T(2, .63))
  tl.to(q('.hx-cover-edge'), { drawSVG: '100%', stroke: color('ok'), duration: .65 }, T(3, .12))
  tl.to(q('.hx-solved-token'), { opacity: 1, duration: .1 }, T(3, .15))
  tl.to(q('.hx-solved-token'), { attr: { cy: 69 }, duration: .8, ease: 'power2.inOut' }, T(3, .22))
  tl.to(q('.hx-solved-token'), { opacity: 0, duration: .15 }, T(3, .46))
  tl.to(q('.hx-cover'), { opacity: 1, duration: .35 }, T(3, .52))
  tl.to(q('.hx-cover rect'), { fill: color('ok-soft'), stroke: color('ok'), duration: .35 }, T(3, .52))
  return tl
})
