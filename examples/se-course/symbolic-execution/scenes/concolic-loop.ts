import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, edge, frame, text, TYPE } from './kit.ts'

const WORDS = { concrete: 'Concrete execution', symbolic: 'Symbolic execution', prefix: 'Keep prefix', flip: 'Negate last conjunct', solver: 'SMT solver', seed: 'Seed input', next: 'Next input' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    ${box(4, 23, 40, 20)}${text(24, 31, WORDS.concrete, 'se-mid se-concrete', TYPE.body)}${text(24, 38, 'Specific input values', 'se-mid se-muted', TYPE.small)}
    <g class="cl-notebook">${box(60, 23, 48, 20)}${text(84, 31, WORDS.symbolic, 'se-mid se-symbolic')}${text(84, 38, 'PC = A ∧ B ∧ C', 'cl-pc se-mid se-code')}</g>
    <g class="cl-solver">${box(121, 23, 35, 20)}${text(138.5, 34, WORDS.solver, 'se-mid')}</g>
    ${edge('M44 33H60', 'cl-collect')}${edge('M108 33H121', 'cl-query')}${edge('M138 44V67H1V10.5H6', 'cl-return')}
    <path class="cl-head-collect" d="M60 33l-2.5-1.3v2.6z" fill="var(--pm-color-line-strong)"/>
    <path class="cl-head-query" d="M121 33l-2.5-1.3v2.6z" fill="var(--pm-color-line-strong)"/>
    <path class="cl-head-return" d="M6 10.5l-2-1.3v2.6z" fill="var(--pm-color-accent)"/>
    <g class="cl-input">${box(6, 5, 36, 11)}${text(24, 12, WORDS.seed, 'se-mid se-concrete')}</g>
    <g class="cl-rules">${text(61, 52, WORDS.prefix, 'se-symbolic')}${text(61, 59, WORDS.flip, 'se-accent')}</g>
    <g class="cl-next">${box(120, 49, 36, 11)}${text(138, 56, WORDS.next, 'cl-next-label se-mid se-concrete')}</g>
    <g class="cl-definition">${text(4, 73, 'Concolic = concrete + symbolic', 'se-muted', TYPE.small)}</g>
    <circle class="cl-cursor" cx="24" cy="16" r="1.6" fill="var(--pm-color-category-1)"/>
    `, 'concolic-loop')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.cl-notebook, .cl-solver, .cl-rules, .cl-next, .cl-head-collect, .cl-head-query, .cl-head-return, .cl-definition'), { opacity: 0 })
  gsap.set(q('.cl-collect, .cl-query, .cl-return'), { drawSVG: '0%' })
  tl.to(q('.cl-cursor'), { attr: { cy: 20 }, duration: .7, ease: 'power2.inOut' }, T(0, .18))
  tl.to(q('.cl-definition'), { opacity: 1, duration: .35 }, T(0, .55))
  tl.to(q('.cl-notebook'), { opacity: 1, duration: .35 }, T(1, .06))
  tl.to(q('.cl-collect'), { drawSVG: '100%', duration: .6 }, T(1, .21))
  tl.to(q('.cl-head-collect'), { opacity: 1, duration: .1 }, T(1, .40))
  tl.to(q('.cl-cursor'), { attr: { cx: 84, cy: 20 }, duration: .8, ease: 'power2.inOut' }, T(1, .27))
  tl.to(q('.cl-rules'), { opacity: 1, duration: .3 }, T(2, .08))
  tl.to(q('.cl-pc'), { opacity: 0, duration: .2 }, T(2, .22))
  tl.set(q('.cl-pc'), { textContent: 'PC′ = A ∧ B ∧ ¬C' }, T(2, .29))
  tl.to(q('.cl-pc'), { opacity: 1, fill: color('accent'), duration: .35 }, T(2, .30))
  tl.to(q('.cl-solver'), { opacity: 1, duration: .3 }, T(3, .04))
  tl.to(q('.cl-query'), { drawSVG: '100%', duration: .5 }, T(3, .15))
  tl.to(q('.cl-head-query'), { opacity: 1, duration: .1 }, T(3, .31))
  tl.to(q('.cl-next'), { opacity: 1, duration: .3 }, T(3, .36))
  tl.to(q('.cl-return'), { drawSVG: '100%', stroke: color('accent'), duration: .75 }, T(3, .43))
  tl.to(q('.cl-next-label'), { opacity: 0, duration: .12 }, T(3, .47))
  tl.to(q('.cl-next rect'), { attr: { width: 3, height: 3, rx: 1.5 }, fill: color('accent'), stroke: color('accent'), duration: .18 }, T(3, .47))
  tl.to(q('.cl-next'), { y: 18, duration: .22 }, T(3, .55))
  tl.to(q('.cl-next'), { x: -119, duration: .32, ease: 'power2.inOut' }, T(3, .64))
  tl.to(q('.cl-next'), { y: -44, duration: .32, ease: 'power2.inOut' }, T(3, .75))
  tl.to(q('.cl-next'), { x: -114, duration: .22 }, T(3, .87))
  tl.to(q('.cl-next rect'), { attr: { width: 36, height: 11, rx: 1.6 }, fill: color('surface'), stroke: color('line-strong'), duration: .22 }, T(3, .87))
  tl.to(q('.cl-next-label'), { opacity: 1, duration: .12 }, T(3, .93))
  tl.to(q('.cl-input'), { opacity: 0, duration: .2 }, T(3, .47))
  tl.to(q('.cl-head-return'), { opacity: 1, duration: .1 }, T(3, .67))
  return tl
})
