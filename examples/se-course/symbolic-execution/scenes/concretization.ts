import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, codePanel, edge, frame, text, TYPE } from './kit.ts'

const CODE = ['int foo(int v) {', '  return secure_hash(v);', '}', 'void test_me(int x, int y) {', '  int z = foo(y);', '  if (z == x)', '    if (x > y + 10) ERROR;', '}']
const WORDS = { observed: 'Observed execution', query: 'Query for the next input', stuck: 'Unsupported symbolic hash', concrete: 'Concretization', error: 'ERROR' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`${codePanel(CODE, 2, 10, 64)}
    <path class="cz-marker" d="M2.6 41.6l2-1.2v2.4z" fill="var(--pm-color-accent)"/>
    ${text(75, 10, WORDS.observed, 'se-concrete se-bold')}${text(75, 18, 'x = 22,  y = 7', 'cz-input se-code se-concrete')}
    ${text(75, 26, 'H = foo(7)', 'se-code se-concrete', TYPE.lead)}${text(75, 33, 'z = H', 'se-concrete')}${text(75, 38.5, 'Source observation: H > 17', 'se-muted', TYPE.small)}
    <g class="cz-query">${text(75, 43, WORDS.query, 'se-muted', TYPE.small)}${text(75, 51, 'foo(y₀) = x₀', 'cz-formula se-code se-symbolic', TYPE.lead)}${text(75, 59, WORDS.stuck, 'cz-stuck se-warn')}</g>
    <g class="cz-replace">${text(75, 59, 'y₀ → 7', 'cz-value se-code se-concrete')}${text(75, 68, WORDS.concrete, 'se-accent se-bold')}</g>
    <g class="cz-result">${box(113, 62, 44, 9)}${text(135, 68, '(H, 7)', 'cz-assignment se-mid se-concrete se-code')}</g>
    <g class="cz-rerun">${text(75, 43, 'H = x', 'se-ok se-code', TYPE.lead)}${text(75, 51, 'H > 17', 'se-ok se-code', TYPE.lead)}${text(75, 59, 'Source example, p49', 'se-muted', TYPE.small)}${text(75, 71, WORDS.error, 'se-danger se-bold', TYPE.lead)}</g>
    ${edge('M113 71V74H1V4.5H6', 'cz-return')}
    `, 'concretization')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.cz-query, .cz-replace, .cz-result, .cz-rerun, .cz-return'), { opacity: 0 })
  gsap.set(q('.cz-return'), { drawSVG: '0%' })
  tl.to(q('.cz-marker'), { y: 0, duration: .65 }, T(0, .12))
  tl.to(q('.se-line-4'), { fill: color('accent'), duration: .35 }, T(0, .32))
  tl.to(q('.cz-query'), { opacity: 1, duration: .35 }, T(1, .14))
  tl.to(q('.cz-marker'), { y: 6.4, duration: .65 }, T(1, .23))
  tl.to(q('.se-line-4'), { fill: color('ink'), duration: .3 }, T(1, .25))
  tl.to(q('.se-line-5'), { fill: color('accent'), duration: .35 }, T(1, .36))
  tl.to(q('.cz-stuck'), { fill: color('warn'), duration: .5 }, T(1, .53))
  tl.to(q('.cz-stuck'), { opacity: 0, duration: .2 }, T(2, .08))
  tl.to(q('.cz-replace'), { opacity: 1, duration: .3 }, T(2, .16))
  tl.to(q('.cz-formula'), { opacity: 0, duration: .18 }, T(2, .27))
  tl.set(q('.cz-formula'), { textContent: 'H = x₀' }, T(2, .34))
  tl.to(q('.cz-formula'), { opacity: 1, fill: color('accent'), duration: .3 }, T(2, .35))
  tl.to(q('.cz-result'), { opacity: 1, duration: .35 }, T(2, .54))
  tl.to(q('.cz-return'), { opacity: 1, drawSVG: '100%', stroke: color('accent'), duration: .8 }, T(2, .59))
  tl.to(q('.cz-assignment'), { opacity: 0, duration: .12 }, T(2, .64))
  tl.to(q('.cz-result rect'), { attr: { width: 3, height: 3, rx: 1.5 }, fill: color('accent'), stroke: color('accent'), duration: .18 }, T(2, .64))
  tl.to(q('.cz-result'), { x: -112, duration: .25, ease: 'power2.inOut' }, T(2, .70))
  tl.to(q('.cz-result'), { y: -62, duration: .25, ease: 'power2.inOut' }, T(2, .79))
  tl.to(q('.cz-result'), { x: -107, duration: .22, ease: 'power2.inOut' }, T(2, .88))
  tl.to(q('.cz-result rect'), { attr: { width: 44, height: 9, rx: 1.6 }, fill: color('surface'), stroke: color('line-strong'), duration: .22 }, T(2, .88))
  tl.to(q('.cz-assignment'), { opacity: 1, duration: .15 }, T(2, .93))
  tl.to(q('.cz-query, .cz-replace, .cz-return'), { opacity: 0, duration: .22 }, T(3, .04))
  tl.set(q('.cz-input'), { textContent: 'x = H,  y = 7' }, T(3, .15))
  tl.to(q('.cz-result'), { opacity: 0, duration: .2 }, T(3, .19))
  tl.to(q('.cz-marker'), { y: 12.8, duration: .7 }, T(3, .22))
  tl.to(q('.se-line-5'), { fill: color('ink'), duration: .3 }, T(3, .24))
  tl.to(q('.se-line-6'), { fill: color('danger'), duration: .35 }, T(3, .40))
  tl.to(q('.cz-rerun'), { opacity: 1, duration: .35 }, T(3, .56))
  return tl
})
