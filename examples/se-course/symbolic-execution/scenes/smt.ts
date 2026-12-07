import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, box, edge, esc, frame, text } from './kit.ts'

// One SMT formula: which theory reads which part, then the solver's derivation row by row down to f(3) ≠ f(3).
// Each row keeps the column of the previous one; the part that changed is in the accent colour.
const L0 = 'b + 2 = c  ∧  f(read(write(a,b,3), c-2)) ≠ f(c-b+1)'
const CW = TYPE.lead * .6
const X0 = 80 - L0.length * CW / 2
const at0 = (s: string, from = 0) => X0 + (L0.indexOf(s, from) + s.length / 2) * CW
// The parts each theory interprets: [first character, length] in L0.
const span = (t: string, from = 0): [number, number] => [L0.indexOf(t, from), t.length]
const PARTS = {
  arith: [span('b + 2 = c'), span('c-2'), span('c-b+1')],
  array: [span('read(write(a,b,3)')],
  fn: [span('f(read'), span('f(c-b')].map(([i]) => [i, 1] as [number, number]),
}
const TONE = { arith: 'accent', array: 'warn', fn: 'ok' } as const
const CARD = { y: 18, h: 9, w: 40, x: { arith: 8, array: 60, fn: 112 } }
type Seg = [string, string?]
const ROW = { x: 4, f: 23, label: 107 }
const rowY = [37, 46, 55, 68]
const ROWS: { segs: Seg[], label: string }[] = [
  { segs: [['f(read(write(a,b,3), '], ['b+2-2', 'se-accent'], [')) ≠ f('], ['b+2-b+1', 'se-accent'], [')']], label: 'substitute c by b+2' },
  { segs: [['f(read(write(a,b,3), '], ['b', 'se-accent'], [')) ≠ f('], ['3', 'se-accent'], [')']], label: 'arithmetic' },
  { segs: [['f('], ['3', 'se-accent'], [') ≠ f(3)']], label: 'array theory axiom' },
  { segs: [['f is a function: f(3) = f(3)']], label: '' },
]
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const segs = (x: number, y: number, s: Seg[], size: number) => `<text x="${x}" y="${y}" class="se-code" font-size="${size}">${s.map(([t, c]) => `<tspan class="${c ?? ''}">${esc(t)}</tspan>`).join('')}</text>`
  const card = (k: keyof typeof CARD.x, name: string) => `<g class="sm-card sm-card-${k}">${box(CARD.x[k], CARD.y, CARD.w, CARD.h)}${text(CARD.x[k] + CARD.w / 2, CARD.y + 6, name, 'se-mid se-bold', TYPE.body)}</g>`
  const links = (k: keyof typeof PARTS) => PARTS[k].map(([i, n]) => edge(`M${X0 + i * CW + .3} 11.6H${X0 + (i + n) * CW - .3}`, `sm-link sm-link-${k}`)).join('')
  root.innerHTML = frame(`<style>.se-smt .sm-rule{stroke:var(--pm-color-line);stroke-width:.25}</style>
    <g class="sm-formula"><text y="9" class="se-code se-symbolic" font-size="${TYPE.lead}">${[...L0].map((c, i) => c === ' ' ? '' : `<tspan x="${X0 + i * CW}" class="${c === '∧' ? 'se-accent' : ''}">${esc(c)}</tspan>`).join('')}</text></g>
    <g class="sm-ask">${text(80, 50, 'satisfiable?', 'se-mid se-muted', TYPE.lead)}</g>
    ${links('arith')}${links('array')}${links('fn')}
    ${card('arith', 'Arithmetic')}${card('array', 'Array theory')}${card('fn', 'Uninterpreted function')}
    <path class="sm-rule" d="M4 31H156"/>
    ${ROWS.map((r, i) => `<g class="sm-row sm-row-${i}">${i < 3 ? text(ROW.x, rowY[i]!, 'b+2=c ∧', 'se-code se-muted', TYPE.body) : ''}${segs(i < 3 ? ROW.f : ROW.x, rowY[i]!, r.segs, i < 3 ? TYPE.body : TYPE.lead)}${r.label ? text(ROW.label, rowY[i]!, r.label, 'se-ok', TYPE.small) : ''}</g>`).join('')}
    <g class="sm-axiom">${text(ROW.label, rowY[2]! + 5.4, 'read(write(a,i,v), i) = v', 'se-code se-ok', TYPE.small)}</g>
    <g class="sm-unsat">${text(156, rowY[3]!, 'UNSAT', 'se-end se-danger se-bold', TYPE.big)}</g>`, 'smt')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.sm-ask,.sm-card,.sm-row,.sm-axiom,.sm-unsat,.sm-rule'), { opacity: 0 })
  gsap.set(q('.sm-link'), { drawSVG: '0%' })
  // terms: the formula alone, large in the middle; it rises to make room for the theories.
  gsap.set(q('.sm-formula'), { y: 26, scale: 1.2, svgOrigin: '80 7' })
  tl.fromTo(q('.sm-formula'), { opacity: 0 }, { opacity: 1, duration: .5, immediateRender: false }, T(0, .06))
  tl.fromTo(q('.sm-ask'), { opacity: 0 }, { opacity: 1, duration: .4, immediateRender: false }, T(0, .4))
  tl.to(q('.sm-ask'), { opacity: 0, duration: .25 }, T(1, .02))
  tl.to(q('.sm-formula'), { y: 0, scale: 1, duration: .7, ease: 'power2.inOut' }, T(1, .06))
  // theories: one card per theory, each linked to the parts of the formula it interprets.
  ;(['arith', 'fn', 'array'] as const).forEach((k, i) => {
    gsap.set(q(`.sm-link-${k}`), { stroke: color(TONE[k]), strokeWidth: .7 })
    gsap.set(q(`.sm-card-${k} rect`), { stroke: color(TONE[k]) })
    tl.to(q(`.sm-link-${k}`), { drawSVG: '100%', duration: .45, stagger: .08 }, T(1, .3 + i * .2))
    tl.fromTo(q(`.sm-card-${k}`), { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(1, .38 + i * .2))
  })
  // derivation: one row per rule, each written under the previous one.
  tl.to(q('.sm-rule'), { opacity: 1, duration: .3 }, T(2, .04))
  for (let i = 0; i < 3; i++) tl.fromTo(q(`.sm-row-${i}`), { opacity: 0, y: -3 }, { opacity: 1, y: 0, duration: .55, immediateRender: false }, T(2 + i, .12))
  tl.to(q('.sm-axiom'), { opacity: 1, duration: .4 }, T(4, .45))
  tl.fromTo(q('.sm-row-3'), { opacity: 0, y: -3 }, { opacity: 1, y: 0, duration: .55, immediateRender: false }, T(5, .1))
  tl.fromTo(q('.sm-unsat'), { opacity: 0, scale: .9, transformOrigin: '100% 50%' }, { opacity: 1, scale: 1, duration: .45, immediateRender: false }, T(5, .45))
    return tl
})
