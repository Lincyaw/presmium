import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, rect, ROLE, text, TYPE } from './kit.ts'

const WORDS = { candidate: 'Current input', subsets: 'Subset Δᵢ', complement: 'Complement ∇ᵢ', refine: 'Neither gives F: refine', retained: 'retained', removed: 'excluded', source: 'Reduction.pdf, pp. 21–22' }
const X = (i: number) => 8 + i * 12
const token = (i: number, y: number, cls: string, filled = true) => `<g class="${cls}">${rect(X(i), y, 10, 8, filled ? ROLE.soft : ROLE.surface, filled ? ROLE.accent : ROLE.line)}${text(X(i) + 5, y + 5.7, `${i + 1}`, TYPE.small, filled ? ROLE.ink : ROLE.muted, 'text-anchor="middle"')}</g>`
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    ${text(8, 7, WORDS.candidate, TYPE.body)}${Array.from({ length: 8 }, (_, i) => token(i, 12, `rp-input rp-input-${i}`)).join('')}
    <g class="rp-n2">${text(125, 18, 'n = 2', TYPE.lead, ROLE.accent)}<path d="M54 10v12" stroke="${ROLE.ink}" stroke-width="0.6"/>${text(31, 27, 'Δ₁', TYPE.body, ROLE.muted, 'text-anchor="middle"')}${text(79, 27, 'Δ₂', TYPE.body, ROLE.muted, 'text-anchor="middle"')}</g>
    <g class="rp-subset-title">${text(8, 39, WORDS.subsets, TYPE.body)}</g>
    <g class="rp-complement-title">${text(8, 39, WORDS.complement, TYPE.body)}</g>
    <g class="rp-sample">${Array.from({ length: 8 }, (_, i) => token(i, 43, `rp-sample-cell rp-sample-${i}`, i < 4)).join('')}${arrow(108, 47, 120, 47)}${text(126, 49, 'Test', TYPE.body)}</g>
    <g class="rp-legend">${rect(8, 61, 4, 4, ROLE.soft, ROLE.accent)}${text(15, 64.5, WORDS.retained, TYPE.small)}${rect(47, 61, 4, 4)}${text(54, 64.5, WORDS.removed, TYPE.small, ROLE.muted)}</g>
    <g class="rp-refine">${text(8, 39, WORDS.refine, TYPE.lead)}${text(125, 18, 'n = 4', TYPE.lead, ROLE.accent)}<path class="rp-cuts" d="M30 10v12M78 10v12" stroke="${ROLE.ink}" stroke-width="0.6"/>${[1, 2, 3, 4].map((n, i) => text(19 + i * 24, 27, `Δ${['₁','₂','₃','₄'][i]}`, TYPE.body, ROLE.muted, 'text-anchor="middle"')).join('')}${text(8, 61, 'Smaller subsets · larger complements', TYPE.body)}${text(8, 72, 'Delta debugging', TYPE.lead, ROLE.accent)}</g>
    <circle class="rp-packet" cx="109" cy="47" r="1.4" fill="${ROLE.accent}"/>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.rp-n2, .rp-subset-title, .rp-complement-title, .rp-sample, .rp-refine, .rp-legend, .rp-packet'), { opacity: 0 })
  tl.fromTo(q('.rp-n2'), { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, T(0, 0.13))
  tl.to(q('.rp-subset-title, .rp-sample'), { opacity: 1, duration: 0.4 }, T(1, 0.1))
  tl.to(q('.rp-legend'), { opacity: 1, duration: 0.3 }, T(1, 0.2))
  tl.set(q('.rp-packet'), { opacity: 1 }, T(1, 0.4))
  tl.to(q('.rp-packet'), { x: 12, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.41))
  tl.to(q('.rp-packet'), { opacity: 0, duration: 0.1 }, T(1, 0.61))
  tl.to(q('.rp-subset-title'), { opacity: 0, duration: 0.2 }, T(2, 0.02))
  tl.to(q('.rp-complement-title'), { opacity: 1, duration: 0.35 }, T(2, 0.15))
  for (let i = 0; i < 8; i++) {
    tl.to(q(`.rp-sample-${i} rect`), { fill: color(i >= 4 ? 'accent-soft' : 'surface'), stroke: color(i >= 4 ? 'accent' : 'line-strong'), duration: 0.65 }, T(2, 0.15))
    tl.to(q(`.rp-sample-${i} text`), { fill: color(i >= 4 ? 'ink' : 'muted'), duration: 0.65 }, T(2, 0.15))
  }
  tl.set(q('.rp-packet'), { x: 0, opacity: 1 }, T(2, 0.4))
  tl.to(q('.rp-packet'), { x: 12, duration: 0.6, ease: 'power2.inOut' }, T(2, 0.41))
  tl.to(q('.rp-packet'), { opacity: 0, duration: 0.1 }, T(2, 0.61))
  tl.to(q('.rp-complement-title, .rp-sample, .rp-n2 text, .rp-legend'), { opacity: 0, duration: 0.2 }, T(3, 0.02))
  tl.to(q('.rp-refine'), { opacity: 1, duration: 0.35 }, T(3, 0.15))
  gsap.set(q('.rp-cuts'), { scaleY: 0, transformOrigin: 'center center' })
  tl.to(q('.rp-cuts'), { scaleY: 1, duration: 0.65, ease: 'power2.inOut' }, T(3, 0.2))
  return tl
})
