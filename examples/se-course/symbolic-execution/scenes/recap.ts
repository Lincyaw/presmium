import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, edge, frame, text, TYPE } from './kit.ts'

const WORDS = { observe: 'Run + record', change: 'Change a branch', solve: 'Solve', initial: 'C₁ ∧ … ∧ Cₙ', next: 'C₁ ∧ … ∧ ¬Cₙ', input: 'Next input', prefix: 'Preserved prefix', random: 'Random exploration', repeat: 'Run the generated input' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    <g class="rc-observe">${box(2, 6, 43, 15)}${text(23.5, 15.5, WORDS.observe, 'se-mid se-bold')}</g>
    <g class="rc-change">${box(59, 6, 43, 15)}${text(80.5, 15.5, WORDS.change, 'se-mid se-bold', TYPE.small)}</g>
    <g class="rc-solve">${box(116, 6, 42, 15)}${text(137, 15.5, WORDS.solve, 'se-mid se-bold')}</g>
    ${edge('M45 13.5H57', 'rc-edge rc-edge-1')}<path class="rc-head rc-head-1" d="M58 13.5l-2-1.3v2.6z" fill="var(--pm-color-accent)"/>
    ${edge('M102 13.5H114', 'rc-edge rc-edge-2')}<path class="rc-head rc-head-2" d="M115 13.5l-2-1.3v2.6z" fill="var(--pm-color-accent)"/>
    <g class="rc-old">${text(23.5, 38, WORDS.initial, 'se-mid se-code se-symbolic')}</g>
    <g class="rc-new">${text(80.5, 38, WORDS.next, 'se-mid se-code se-symbolic')}${edge('M66 42H85M66 42V44M85 42V44', 'rc-brace')}${text(75.5, 51, WORDS.prefix, 'se-mid se-muted', TYPE.small)}</g>
    <g class="rc-input">${box(116, 30, 42, 13)}${text(137, 38.5, WORDS.input, 'rc-input-label se-mid se-concrete')}</g>
    ${edge('M137 44V62H23.5V58M23.5 43V22', 'rc-return')}<path class="rc-return-head" d="M23.5 21l-1.3 2h2.6z" fill="var(--pm-color-accent)"/>
    <g class="rc-repeat">${text(80, 59, WORDS.repeat, 'se-mid se-accent', TYPE.small)}${text(80, 72, '+ Random exploration', 'se-mid se-muted', TYPE.small)}</g>
    <circle class="rc-token" cx="23.5" cy="3" r="1.7" fill="var(--pm-color-accent)"/>
  `, 'recap')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.rc-change,.rc-solve,.rc-old,.rc-new,.rc-input,.rc-repeat,.rc-head,.rc-return-head'), { opacity: 0 })
  gsap.set(q('.rc-edge,.rc-return'), { drawSVG: '0%' })
  tl.to(q('.rc-observe rect'), { fill: color('accent-soft'), stroke: color('accent'), duration: .35 }, T(0, .08))
  tl.to(q('.rc-old'), { opacity: 1, duration: .35 }, T(0, .42))
  tl.to(q('.rc-change'), { opacity: 1, duration: .3 }, T(1, .05))
  tl.to(q('.rc-edge-1'), { drawSVG: '100%', stroke: color('accent'), duration: .5 }, T(1, .12))
  tl.to(q('.rc-head-1'), { opacity: 1, duration: .1 }, T(1, .27))
  tl.to(q('.rc-token'), { attr: { cx: 80.5 }, duration: .65, ease: 'power2.inOut' }, T(1, .20))
  tl.to(q('.rc-old'), { x: 57, opacity: 0, duration: .6, ease: 'power2.inOut' }, T(1, .32))
  tl.to(q('.rc-new'), { opacity: 1, duration: .35 }, T(1, .52))
  tl.to(q('.rc-solve'), { opacity: 1, duration: .3 }, T(2, .05))
  tl.to(q('.rc-edge-2'), { drawSVG: '100%', stroke: color('accent'), duration: .5 }, T(2, .12))
  tl.to(q('.rc-head-2'), { opacity: 1, duration: .1 }, T(2, .27))
  tl.to(q('.rc-token'), { attr: { cx: 137 }, duration: .65, ease: 'power2.inOut' }, T(2, .20))
  tl.to(q('.rc-input'), { opacity: 1, duration: .35 }, T(2, .50))
  tl.to(q('.rc-return'), { drawSVG: '100%', stroke: color('accent'), duration: .85 }, T(3, .10))
  tl.to(q('.rc-input-label'), { opacity: 0, duration: .12 }, T(3, .18))
  tl.to(q('.rc-input rect'), { attr: { width: 3, height: 3, rx: 1.5 }, fill: color('accent'), stroke: color('accent'), duration: .18 }, T(3, .18))
  tl.to(q('.rc-input'), { y: 33, duration: .25 }, T(3, .25))
  tl.to(q('.rc-input'), { x: -113.5, duration: .45, ease: 'power2.inOut' }, T(3, .36))
  tl.to(q('.rc-input'), { y: 14, duration: .25 }, T(3, .52))
  tl.to(q('.rc-input rect'), { attr: { width: 42, height: 13, rx: 1.6 }, fill: color('surface'), stroke: color('line-strong'), duration: .25 }, T(3, .62))
  tl.to(q('.rc-input-label'), { opacity: 1, duration: .15 }, T(3, .69))
  tl.to(q('.rc-return-head,.rc-repeat'), { opacity: 1, duration: .35 }, T(3, .54))
  return tl
})
