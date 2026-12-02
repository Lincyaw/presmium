import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, codePanel, edge, frame, text, TYPE } from './kit.ts'

const WORDS = { concrete: 'Concrete state', symbolic: 'Symbolic state', pc: 'Path constraint', solver: 'SMT solver' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    ${codePanel()}
    <path class="cr-marker" d="M2.6 33.8l2-1.2v2.4z" fill="var(--pm-color-accent)"/>
    ${text(75, 10, WORDS.concrete, 'se-concrete se-bold')}${text(116, 10, WORDS.symbolic, 'se-symbolic se-bold')}
    ${text(75, 20, 'x = 22', 'cr-x se-concrete se-code')}${text(116, 20, 'x = x₀', 'se-symbolic se-code')}
    ${text(75, 27, 'y = 7', 'cr-y se-concrete se-code')}${text(116, 27, 'y = y₀', 'se-symbolic se-code')}
    ${text(75, 34, 'z = 14', 'cr-z se-concrete se-code')}${text(116, 34, 'z = 2y₀', 'se-symbolic se-code')}
    ${text(75, 44, WORDS.pc, 'se-muted', TYPE.small)}
    ${text(75, 52, '2y₀ ≠ x₀', 'cr-pc-first se-code', TYPE.lead)}
    ${text(75, 60, 'x₀ ≤ y₀ + 10', 'cr-pc-second se-code', TYPE.lead)}
    <g class="cr-solve">${text(5, 74, WORDS.solver, 'se-muted', TYPE.small)}${edge('M29 62V70H112', 'cr-return')}<path class="cr-arrow" d="M112 70l-2.5-1.3v2.6z" fill="var(--pm-color-accent)"/></g>
    <g class="cr-test">${box(115, 65, 42, 9)}${text(136, 71, '(2, 1)', 'cr-assignment se-mid se-concrete')}</g>
    <g class="cr-error">${text(49, 70, 'ERROR', 'se-danger se-bold', TYPE.lead)}${text(75, 70, 'Both branches taken', 'se-danger')}</g>
    `, 'concolic-runs')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.cr-pc-second, .cr-solve, .cr-test, .cr-error, .cr-arrow'), { opacity: 0 })
  gsap.set(q('.cr-return'), { drawSVG: '0%' })
  // The panel owns the surface; a small marker moves beside the exact statement.
  tl.to(q('.cr-marker'), { y: 1.4, duration: .55 }, T(0, .10))
  tl.to(q('.se-line-3'), { fill: color('accent'), duration: .4 }, T(0, .28))
  tl.to(q('.cr-pc-first'), { fill: color('accent'), duration: .4 }, T(0, .48))
  tl.to(q('.cr-pc-first'), { opacity: 0, duration: .18 }, T(1, .10))
  tl.set(q('.cr-pc-first'), { textContent: '2y₀ = x₀' }, T(1, .17))
  tl.to(q('.cr-pc-first'), { opacity: 1, duration: .25 }, T(1, .18))
  tl.to(q('.cr-solve'), { opacity: 1, duration: .25 }, T(1, .30))
  tl.to(q('.cr-return'), { drawSVG: '100%', stroke: color('accent'), duration: .6 }, T(1, .34))
  tl.to(q('.cr-arrow, .cr-test'), { opacity: 1, duration: .25 }, T(1, .52))
  // Return below the state panel, then rise entirely inside the code column.
  // The assignment becomes a small carrier while passing the diagram, then opens again at entry.
  tl.to(q('.cr-assignment'), { opacity: 0, duration: .12 }, T(1, .56))
  tl.to(q('.cr-test rect'), { attr: { width: 3, height: 3, rx: 1.5 }, fill: color('accent'), stroke: color('accent'), duration: .18 }, T(1, .56))
  tl.to(q('.cr-test'), { x: -114, y: 0, duration: .35, ease: 'power2.inOut' }, T(1, .63))
  tl.to(q('.cr-test'), { y: -64, duration: .35, ease: 'power2.inOut' }, T(1, .75))
  tl.to(q('.cr-test'), { x: -111, duration: .24, ease: 'power2.inOut' }, T(1, .86))
  tl.to(q('.cr-test rect'), { attr: { width: 42, height: 9, rx: 1.6 }, fill: color('surface'), stroke: color('line-strong'), duration: .24 }, T(1, .86))
  tl.to(q('.cr-assignment'), { opacity: 1, duration: .15 }, T(1, .91))
  tl.to(q('.cr-solve'), { opacity: 0, duration: .2 }, T(2, .03))
  tl.set(q('.cr-x'), { textContent: 'x = 2' }, T(2, .12))
  tl.set(q('.cr-y'), { textContent: 'y = 1' }, T(2, .12))
  tl.set(q('.cr-z'), { textContent: 'z = 2' }, T(2, .12))
  tl.to(q('.cr-test'), { opacity: 0, duration: .2 }, T(2, .18))
  tl.to(q('.se-line-3'), { fill: color('ink'), duration: .3 }, T(2, .19))
  tl.to(q('.cr-marker'), { y: 7.8, duration: .65 }, T(2, .23))
  tl.to(q('.se-line-4'), { fill: color('accent'), duration: .4 }, T(2, .30))
  tl.to(q('.cr-pc-second'), { opacity: 1, duration: .35 }, T(2, .54))
  tl.to(q('.cr-pc-second'), { opacity: 0, duration: .18 }, T(3, .10))
  tl.set(q('.cr-pc-second'), { textContent: 'x₀ > y₀ + 10' }, T(3, .17))
  tl.to(q('.cr-pc-second'), { opacity: 1, fill: color('accent'), duration: .25 }, T(3, .18))
  tl.to(q('.cr-solve'), { opacity: 1, duration: .25 }, T(3, .29))
  tl.set(q('.cr-test'), { x: 0, y: 0 }, T(3, .43))
  tl.set(q('.cr-assignment'), { textContent: '(30, 15)' }, T(3, .43))
  tl.to(q('.cr-test'), { opacity: 1, duration: .3 }, T(3, .44))
  // The assignment becomes a small carrier while passing the diagram, then opens again at entry.
  tl.to(q('.cr-assignment'), { opacity: 0, duration: .12 }, T(3, .56))
  tl.to(q('.cr-test rect'), { attr: { width: 3, height: 3, rx: 1.5 }, fill: color('accent'), stroke: color('accent'), duration: .18 }, T(3, .56))
  tl.to(q('.cr-test'), { x: -114, y: 0, duration: .35, ease: 'power2.inOut' }, T(3, .63))
  tl.to(q('.cr-test'), { y: -64, duration: .35, ease: 'power2.inOut' }, T(3, .75))
  tl.to(q('.cr-test'), { x: -111, duration: .24, ease: 'power2.inOut' }, T(3, .86))
  tl.to(q('.cr-test rect'), { attr: { width: 42, height: 9, rx: 1.6 }, fill: color('surface'), stroke: color('line-strong'), duration: .24 }, T(3, .86))
  tl.to(q('.cr-assignment'), { opacity: 1, duration: .15 }, T(3, .91))
  tl.to(q('.cr-solve'), { opacity: 0, duration: .2 }, T(4, .03))
  tl.set(q('.cr-x'), { textContent: 'x = 30' }, T(4, .12))
  tl.set(q('.cr-y'), { textContent: 'y = 15' }, T(4, .12))
  tl.set(q('.cr-z'), { textContent: 'z = 30' }, T(4, .12))
  tl.to(q('.cr-test'), { opacity: 0, duration: .2 }, T(4, .18))
  tl.to(q('.cr-marker'), { y: 14.2, duration: .7 }, T(4, .21))
  tl.to(q('.se-line-4'), { fill: color('ink'), duration: .3 }, T(4, .25))
  tl.to(q('.se-line-5'), { fill: color('danger'), duration: .4 }, T(4, .38))
  tl.to(q('.cr-error'), { opacity: 1, duration: .35 }, T(4, .60))
  return tl
})
