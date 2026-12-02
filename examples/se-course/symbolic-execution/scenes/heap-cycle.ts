import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, codePanel, edge, frame, text, TYPE } from './kit.ts'

const CODE = ['int foo(int v){return 2*v+1;}', 'int test_me(int x, cell *p) {', '  if (x > 0)', '    if (p != NULL)', '      if (foo(x) == p->data)', '        if (p->next == p)', '          ERROR;', '  return 0;', '}']
const WORDS = { heap: 'Concrete heap', pc: 'Preserved prefix', flip: 'Negate the final branch', error: 'ERROR' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`${codePanel(CODE, 2, 5, 64)}
    <path class="hc-marker" d="M2.6 23.8l2-1.2v2.4z" fill="var(--pm-color-accent)"/>
    ${text(75, 10, WORDS.heap, 'se-bold')}${text(75, 18, 'x = 1', 'se-code se-concrete', TYPE.lead)}
    ${text(76, 32, 'p', 'se-code')}${edge('M81 31H99', 'hc-p')}
    ${box(101, 23, 55, 17)}${edge('M128 23V40')}${text(114, 20, 'data', 'se-mid se-muted', TYPE.small)}${text(142, 20, 'next', 'se-mid se-muted', TYPE.small)}${text(114, 33, '3', 'se-mid se-code se-concrete')}${text(142, 33, 'NULL', 'hc-null se-mid se-code se-concrete')}
    <path class="hc-next" d="M142 32C145 32 148 32 151 32C153 32 155 32 158 32" fill="none" stroke="var(--pm-color-category-1)" stroke-width=".6"/>
    <path class="hc-head" d="M101 31l-2.4-1.4v2.8z" fill="var(--pm-color-category-1)"/>
    <g class="hc-prefix">${text(75, 49, WORDS.pc, 'se-muted', TYPE.small)}${text(75, 56, 'x₀ > 0 ∧ p₀ ≠ NULL', 'se-code se-symbolic')}${text(75, 63, '2x₀ + 1 = data₀', 'se-code se-symbolic')}</g>
    <g class="hc-constraint">${text(75, 72, 'next₀ ≠ p₀', 'hc-final se-code se-accent')}</g>
    <g class="hc-error">${text(32, 74, WORDS.error, 'se-danger se-bold', TYPE.lead)}${text(122, 72, 'Self-reference', 'se-concrete', TYPE.small)}</g>
    `, 'heap-cycle')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.hc-prefix, .hc-constraint, .hc-error, .hc-next, .hc-head'), { opacity: 0 })
  tl.to(q('.hc-marker'), { y: 0, duration: .6 }, T(0, .12))
  tl.to(q('.hc-prefix'), { opacity: 1, duration: .35 }, T(1, .09))
  tl.to(q('.hc-marker'), { y: 19.2, duration: .85, ease: 'power2.inOut' }, T(1, .23))
  tl.to(q('.se-line-5'), { fill: color('accent'), duration: .35 }, T(1, .49))
  tl.to(q('.hc-constraint'), { opacity: 1, duration: .3 }, T(1, .59))
  tl.to(q('.hc-final'), { opacity: 0, duration: .18 }, T(2, .13))
  tl.set(q('.hc-final'), { textContent: 'next₀ = p₀' }, T(2, .20))
  tl.to(q('.hc-final'), { opacity: 1, duration: .35 }, T(2, .21))
  tl.to(q('.hc-null'), { opacity: 0, duration: .2 }, T(3, .08))
  tl.to(q('.hc-next'), { opacity: 1, duration: .1 }, T(3, .17))
  // Same next-pointer path bends back into the very same cell, not a copied cell.
  tl.to(q('.hc-next'), { attr: { d: 'M142 32C151 32 155 9 127 8C96 7 90 21 101 31' }, duration: .9, ease: 'power2.inOut' }, T(3, .20))
  tl.to(q('.hc-head'), { opacity: 1, duration: .1 }, T(3, .47))
  tl.to(q('.hc-marker'), { y: 25.6, duration: .55 }, T(3, .49))
  tl.to(q('.se-line-5'), { fill: color('ink'), duration: .3 }, T(3, .49))
  tl.to(q('.se-line-6'), { fill: color('danger'), duration: .35 }, T(3, .59))
  tl.to(q('.hc-error'), { opacity: 1, duration: .3 }, T(3, .68))
  return tl
})
