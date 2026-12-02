import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, frame, text, box, edge } from './kit.ts'

const WORDS = { concrete: ['x = 22', 'y = 7', 'z = 14'], symbolic: ['x = x₀', 'y = y₀', 'z = 2y₀'] }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`${text(8, 9, 'Concrete state', 'se-concrete', TYPE.lead)}${text(91, 9, 'Symbolic state', 'ss-symbolic se-symbolic', TYPE.lead)}
    ${box(6, 14, 59, 36)}<g class="ss-concrete">${WORDS.concrete.map((s, i) => text(11, 23 + 10 * i, s, 'se-concrete se-code', TYPE.lead)).join('')}</g>
    <g class="ss-symbolic">${box(89, 14, 65, 36)}${WORDS.symbolic.map((s, i) => text(94, 23 + 10 * i, s, 'se-symbolic se-code', TYPE.lead)).join('')}</g>
    ${[23, 33, 43].map(y => edge(`M67 ${y - 1}H86`, 'ss-map')).join('')}
    <g class="ss-branch">${text(80, 58, 'z == x', 'se-mid se-code', TYPE.lead)}${edge('M80 60L48 65M80 60L118 65')}${text(43, 72, '2y₀ = x₀', 'se-mid se-code se-symbolic', TYPE.lead)}${text(121, 72, '2y₀ ≠ x₀', 'se-mid se-code se-symbolic', TYPE.lead)}</g>
    <g class="ss-pc">${box(7, 54, 147, 20)}${text(12, 61, 'Path constraint (PC)', 'se-accent se-bold', TYPE.body)}${text(80, 69, '2y₀ ≠ x₀', 'se-mid se-code se-symbolic', TYPE.lead)}</g>`, 'symbolic-state')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.ss-concrete,.ss-symbolic,.ss-branch,.ss-pc'), { opacity: 0 })
  gsap.set(q('.ss-map'), { drawSVG: '0%' })
  tl.fromTo(q('.ss-concrete'), { y: 5, opacity: 0 }, { y: 0, opacity: 1, duration: .6, immediateRender: false }, T(0, .08))
  tl.to(q('.ss-map'), { drawSVG: '100%', duration: .6, stagger: .13 }, T(1, .12))
  tl.to(q('.ss-symbolic'), { opacity: 1, duration: .5 }, T(1, .40))
  tl.to(q('.ss-branch'), { opacity: 1, duration: .5 }, T(2, .22))
  tl.to(q('.ss-branch'), { opacity: 0, duration: .3 }, T(3, .04))
  tl.to(q('.ss-pc'), { opacity: 1, duration: .45 }, T(3, .28))
  tl.to(q('.ss-pc rect'), { stroke: color('accent'), duration: .4 }, T(3, .48))
  return tl
})
