import { gsapScene } from '@lincyaw/addon-motion/scene'
import { PROGRAM, TYPE, frame, text, box, edge } from './kit.ts'

const WORDS = { concrete: 'Concrete execution', seed: 'x = 22   y = 7', z: 'z = 14', test: '14 == 22 ?', exit: 'false → return', next: 'Next input?', route: ['Symbolic execution', 'Concolic testing', 'Hybrid concolic testing'] }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`<g class="se-program">${box(2, 10, 64, PROGRAM.length * 6.4 + 6)}${PROGRAM.map((s, i) => text(4, 16 + i * 6.4, s, `se-code se-line-${i}`, TYPE.body)).join('')}</g><path class="ni-marker" d="M1 25.4l2 1.4-2 1.4z" fill="var(--pm-color-accent)"/>
    ${text(76, 9, WORDS.concrete, 'se-concrete', TYPE.lead)}
    <g class="ni-seed">${box(76, 14, 76, 12)}${text(80, 22, WORDS.seed, 'se-concrete se-code', TYPE.lead)}</g>
    ${edge('M76 20H70V28H64', 'ni-input')}
    <g class="ni-z">${text(78, 35, WORDS.z, 'se-concrete se-code', TYPE.big)}${text(78, 44, WORDS.test, 'se-code', TYPE.lead)}</g>
    <g class="ni-exit">${edge('M66 35H72V53H88')}${text(94, 54, WORDS.exit, 'se-muted', TYPE.lead)}</g>
    <g class="ni-question">${text(117, 63, WORDS.next, 'se-mid se-bold', TYPE.lead)}</g>
    <g class="ni-route">${edge('M52 70H58M109 70H115')}${WORDS.route.map((s, i) => text([25, 84, 139][i]!, 71, s, 'se-mid', TYPE.small)).join('')}</g>`, 'next-input')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.ni-seed,.ni-z,.ni-exit,.ni-question,.ni-route'), { opacity: 0 })
  gsap.set(q('.ni-input'), { drawSVG: '0%' })
  tl.fromTo(q('.ni-seed'), { x: 8, opacity: 0 }, { x: 0, opacity: 1, duration: .5, immediateRender: false }, T(0, .05))
  tl.to(q('.ni-input'), { drawSVG: '100%', duration: .6 }, T(0, .23))
  tl.to(q('.ni-marker'), { y: 6.4, duration: .55, ease: 'power2.inOut' }, T(1, .08))
  tl.to(q('.ni-z'), { opacity: 1, duration: .4 }, T(1, .27))
  tl.to(q('.se-line-3'), { fill: color('accent'), duration: .25 }, T(1, .30))
  tl.to(q('.ni-marker'), { y: 25.6, duration: .65, ease: 'power2.inOut' }, T(1, .42))
  tl.to(q('.ni-exit'), { opacity: 1, duration: .35 }, T(1, .63))
  tl.to(q('.ni-question'), { opacity: 1, duration: .4 }, T(2, .08))
  tl.to(q('.ni-route'), { opacity: 1, duration: .5 }, T(2, .37))
  return tl
})
