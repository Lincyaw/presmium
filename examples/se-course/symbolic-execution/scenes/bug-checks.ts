import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, frame, text, box, edge } from './kit.ts'

const WORDS = { division: 'y = x / z', zero: 'z = 0', nonzero: 'z ≠ 0', query: 'PC ∧ z = 0', result: 'Divide-by-zero input', others: 'Other checkers: overflow · underflow' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`${box(50, 3, 60, 13)}${text(80, 12, WORDS.division, 'se-mid se-code', TYPE.big)}
    <g class="bc-fork">${edge('M80 17L36 32', 'bc-zero-edge')}${edge('M80 17L125 32', 'bc-nonzero-edge')}${text(34, 40, WORDS.zero, 'se-mid se-code se-danger', TYPE.lead)}${text(126, 40, WORDS.nonzero, 'se-mid se-code se-ok', TYPE.lead)}</g>
    <g class="bc-query">${box(5, 47, 62, 15)}${text(36, 57, WORDS.query, 'se-mid se-code se-symbolic', TYPE.lead)}${edge('M36 42V46', 'bc-query-edge')}${edge('M68 54H86', 'bc-solver-edge')}${box(89, 47, 65, 15)}${text(121, 56, 'SMT solver', 'se-mid', TYPE.lead)}</g>
    <g class="bc-report">${text(80, 58, WORDS.result, 'se-mid se-danger se-bold', TYPE.lead)}${text(80, 72, WORDS.others, 'se-mid se-muted', TYPE.body)}</g>`, 'bug-checks')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.bc-fork,.bc-query,.bc-report,.se-bug-checks > rect'), { opacity: 0 })
  gsap.set(q('.bc-zero-edge,.bc-nonzero-edge,.bc-query-edge,.bc-solver-edge'), { drawSVG: '0%' })
  tl.fromTo(q('.se-bug-checks > rect'), { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: false }, T(0, .08))
  tl.to(q('.bc-fork'), { opacity: 1, duration: .25 }, T(1, .15))
  tl.to(q('.bc-zero-edge,.bc-nonzero-edge'), { drawSVG: '100%', duration: .65, stagger: .12 }, T(1, .17))
  tl.to(q('.bc-query'), { opacity: 1, duration: .3 }, T(2, .12))
  tl.to(q('.bc-query-edge'), { drawSVG: '100%', duration: .4 }, T(2, .18))
  tl.to(q('.bc-solver-edge'), { drawSVG: '100%', duration: .6 }, T(2, .37))
  tl.to(q('.bc-query rect'), { stroke: color('accent'), duration: .4 }, T(2, .58))
  tl.to(q('.bc-query'), { y: -3, opacity: 0, duration: .3 }, T(3, .03))
  tl.to(q('.bc-zero-edge'), { stroke: color('danger'), duration: .4 }, T(3, .21))
  tl.to(q('.bc-report'), { opacity: 1, duration: .45 }, T(3, .39))
  return tl
})
