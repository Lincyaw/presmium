import { gsapScene } from '@lincyaw/addon-motion/scene'
import { codePanel, frame, text, TYPE } from './kit.ts'

const CODE = ['int foo(int v) {', '  return secure_hash(v);', '}', 'void test_me(int x, int y) {', '  if (x != y)', '    if (foo(x) == foo(y))', '      ERROR;', '}']
const WORDS = { input: 'Observed input', query: 'Query to enter ERROR', replace: 'Concretization', unsat: 'UNSAT', missed: 'False-negative risk', observed: 'Observed hash values differ' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`${codePanel(CODE, 2, 6, 64)}
    <path class="me-marker" d="M2.6 37.6l2-1.2v2.4z" fill="var(--pm-color-accent)"/>
    ${text(75, 11, WORDS.input, 'se-concrete se-bold')}${text(75, 19, 'x = 22,  y = 7', 'se-concrete se-code', TYPE.lead)}
    <g class="me-path">${text(75, 30, WORDS.query, 'se-muted', TYPE.small)}${text(75, 38, 'x₀ ≠ y₀', 'me-prefix se-code se-symbolic', TYPE.lead)}${text(75, 46, 'foo(x₀) = foo(y₀)', 'me-query se-code se-symbolic', TYPE.lead)}</g>
    <g class="me-replace">${text(75, 55, 'y₀ → 7', 'me-substitution se-code se-concrete')}${text(75, 63, WORDS.replace, 'se-accent')}</g>
    <g class="me-final">${text(75, 55, 'H₂₂ ≠ H₇', 'se-code se-danger', TYPE.lead)}${text(75, 63, WORDS.unsat, 'se-danger se-bold')}${text(115, 63, WORDS.missed, 'se-warn se-bold')}</g>${text(75, 72, 'H₂₂ = foo(22); H₇ = foo(7)', 'me-hashes se-muted', TYPE.small)}
    `, 'missed-errors')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.me-path, .me-replace, .me-final, .me-hashes'), { opacity: 0 })
  tl.to(q('.se-line-4'), { fill: color('accent'), duration: .4 }, T(0, .20))
  tl.to(q('.me-path'), { opacity: 1, duration: .35 }, T(1, .14))
  tl.to(q('.me-marker'), { y: 6.4, duration: .65 }, T(1, .26))
  tl.to(q('.se-line-4'), { fill: color('ink'), duration: .3 }, T(1, .28))
  tl.to(q('.se-line-5'), { fill: color('accent'), duration: .35 }, T(1, .39))
  tl.to(q('.me-hashes'), { opacity: 1, duration: .25 }, T(2, .04))
  tl.to(q('.me-replace'), { opacity: 1, duration: .3 }, T(2, .04))
  tl.to(q('.me-query, .me-prefix'), { opacity: 0, duration: .18 }, T(2, .18))
  tl.set(q('.me-query'), { textContent: 'foo(x₀) = H₇' }, T(2, .25))
  tl.set(q('.me-prefix'), { textContent: 'x₀ ≠ 7' }, T(2, .25))
  tl.to(q('.me-query, .me-prefix'), { opacity: 1, duration: .3 }, T(2, .26))
  tl.to(q('.me-substitution'), { opacity: 0, duration: .18 }, T(2, .43))
  tl.set(q('.me-substitution'), { textContent: 'x₀ → 22' }, T(2, .50))
  tl.to(q('.me-substitution'), { opacity: 1, duration: .3 }, T(2, .51))
  tl.to(q('.me-query, .me-prefix'), { opacity: 0, duration: .18 }, T(2, .63))
  tl.set(q('.me-query'), { textContent: 'H₂₂ = H₇' }, T(2, .70))
  tl.set(q('.me-prefix'), { textContent: '22 ≠ 7' }, T(2, .70))
  tl.to(q('.me-query, .me-prefix'), { opacity: 1, duration: .3 }, T(2, .71))
  tl.to(q('.me-replace'), { opacity: 0, duration: .2 }, T(3, .06))
  tl.to(q('.me-query'), { fill: color('danger'), duration: .45 }, T(3, .23))
  tl.to(q('.me-final'), { opacity: 1, duration: .35 }, T(3, .45))
  return tl
})
