import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, codePanel, edge, frame, text, TYPE } from './kit.ts'

const CODE = ['int foo(int v){return 2*v+1;}', 'int test_me(int x, cell *p) {', '  if (x > 0)', '    if (p != NULL)', '      if (foo(x) == p->data)', '        if (p->next == p)', '          ERROR;', '  return 0;', '}']
const WORDS = { heap: 'Concrete heap', data: 'data', next: 'next', pc: 'Path constraint', solver: 'Solve for a new heap' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`${codePanel(CODE, 2, 5, 64)}
    <path class="hi-marker" d="M2.6 23.8l2-1.2v2.4z" fill="var(--pm-color-accent)"/>
    ${text(75, 10, WORDS.heap, 'se-bold')}${text(75, 18, 'x = 236', 'hi-x se-code se-concrete', TYPE.lead)}
    ${text(76, 32, 'p', 'se-code')}${edge('M81 31H99', 'hi-pointer')}
    ${text(103, 32, 'NULL', 'hi-null se-code se-concrete')}
    <g class="hi-cell">${box(101, 23, 55, 17)}${edge('M128 23V40')}${text(114, 20, WORDS.data, 'se-mid se-muted', TYPE.small)}${text(142, 20, WORDS.next, 'se-mid se-muted', TYPE.small)}${text(114, 33, '634', 'hi-data se-mid se-code se-concrete')}${text(142, 33, 'NULL', 'se-mid se-code se-concrete')}</g>
    ${text(75, 49, WORDS.pc, 'se-muted', TYPE.small)}${text(75, 57, 'x₀ > 0 ∧ p₀ = NULL', 'hi-pc se-code se-symbolic')}
    <g class="hi-compare">${text(75, 66, 'foo(236) = 473 ≠ 634', 'se-code se-warn')}</g>
    <g class="hi-solved">${text(75, 66, '2x₀ + 1 = data₀', 'se-code se-symbolic')}${text(75, 73, 'x = 1,  data = 3', 'se-code se-ok')}</g>
    <g class="hi-solver">${text(4, 74, WORDS.solver, 'se-accent', TYPE.small)}</g>
    `, 'heap-input')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.hi-cell, .hi-compare, .hi-solved, .hi-solver'), { opacity: 0 })
  tl.to(q('.hi-marker'), { y: 0, duration: .65 }, T(0, .10))
  tl.to(q('.se-line-2'), { fill: color('accent'), duration: .4 }, T(0, .25))
  tl.to(q('.hi-marker'), { y: 6.4, duration: .65 }, T(0, .42))
  tl.to(q('.se-line-2'), { fill: color('ink'), duration: .3 }, T(0, .43))
  tl.to(q('.se-line-3'), { fill: color('accent'), duration: .4 }, T(0, .55))
  tl.to(q('.hi-null'), { opacity: 0, duration: .2 }, T(1, .10))
  tl.to(q('.hi-pc'), { opacity: 0, duration: .18 }, T(1, .16))
  tl.set(q('.hi-pc'), { textContent: 'x₀ > 0 ∧ p₀ ≠ NULL' }, T(1, .23))
  tl.to(q('.hi-pc'), { opacity: 1, fill: color('accent'), duration: .3 }, T(1, .24))
  tl.to(q('.hi-cell'), { opacity: 1, duration: .45 }, T(1, .42))
  tl.to(q('.hi-pointer'), { stroke: color('accent'), duration: .45 }, T(1, .42))
  tl.to(q('.hi-marker'), { y: 12.8, duration: .7 }, T(2, .12))
  tl.to(q('.se-line-3'), { fill: color('ink'), duration: .3 }, T(2, .14))
  tl.to(q('.se-line-4'), { fill: color('accent'), duration: .4 }, T(2, .32))
  tl.to(q('.hi-compare'), { opacity: 1, duration: .35 }, T(2, .53))
  tl.to(q('.hi-compare'), { opacity: 0, duration: .2 }, T(3, .06))
  tl.to(q('.hi-solver'), { opacity: 1, duration: .3 }, T(3, .16))
  tl.to(q('.hi-x, .hi-data'), { opacity: 0, duration: .18 }, T(3, .25))
  tl.set(q('.hi-x'), { textContent: 'x = 1' }, T(3, .32))
  tl.set(q('.hi-data'), { textContent: '3' }, T(3, .32))
  tl.to(q('.hi-x, .hi-data'), { opacity: 1, duration: .35 }, T(3, .33))
  tl.to(q('.hi-solved'), { opacity: 1, duration: .35 }, T(3, .55))
  return tl
})
