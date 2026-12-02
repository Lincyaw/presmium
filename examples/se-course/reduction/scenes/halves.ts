import { gsapScene } from '@lincyaw/addon-motion/scene'
import { HTML } from './data.ts'
import { arrow, frame, rect, ROLE, text, TYPE } from './kit.ts'

const WORDS = { whole: 'Whole input', first: 'First half', second: 'Second half', question: 'Predict each test result', interaction: 'Failure spans the two halves', source: 'Reduction.pdf, pp. 19–20' }
export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame(`
    ${text(6, 7, WORDS.whole, TYPE.body)}
    <g class="rh-whole-outline">${rect(4, 12, 112, 13, ROLE.soft, ROLE.accent)}</g>
    <g class="rh-full-summary">${text(60, 21, 'Two halves together', TYPE.body, ROLE.accent, 'text-anchor="middle"')}</g>
    <g class="rh-halves"><path d="M4 12v13M116 12v13" fill="none" stroke="${ROLE.line}" stroke-width="0.3"/>${rect(4, 32, 64, 12, ROLE.surface, ROLE.accent)}${rect(4, 50, 64, 12, ROLE.surface, ROLE.accent)}<g class="rh-half-labels">${text(77, 40, WORDS.first, TYPE.body)}${text(77, 58, WORDS.second, TYPE.body)}</g></g>
    <g class="rh-code">${[...HTML].map((s, i) => `<g class="rh-char rh-char-${i}">${text(7 + i * 2.55, 21, s === ' ' ? '\u00a0' : s, TYPE.lead, ROLE.accent, 'font-family="var(--pm-font-mono)" xml:space="preserve"')}</g>`).join('')}</g>
    <g class="rh-whole-f">${text(133, 22, 'F', TYPE.big, ROLE.failure)}${text(128, 30, 'same failure', TYPE.small, ROLE.failure)}</g>
    <g class="rh-question">${text(6, 72, WORDS.question, TYPE.lead)}${text(126, 40, '?', TYPE.big, ROLE.muted)}${text(126, 58, '?', TYPE.big, ROLE.muted)}</g>
    <g class="rh-pass-1">${text(126, 40, 'P', TYPE.big, ROLE.pass)}</g>
    <g class="rh-pass-2">${text(126, 58, 'P', TYPE.big, ROLE.pass)}</g>
    <g class="rh-conclusion">${text(6, 72, WORDS.interaction, TYPE.lead, ROLE.accent)}</g>
    <circle class="rh-packet" cx="112" cy="38" r="1.5" fill="${ROLE.accent}"/>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.rh-half-labels, .rh-whole-f, .rh-full-summary, .rh-halves, .rh-question, .rh-pass-1, .rh-pass-2, .rh-conclusion, .rh-packet'), { opacity: 0 })
  tl.fromTo(q('.rh-whole-f'), { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, T(0, 0.2))
  tl.to(q('.rh-halves'), { opacity: 1, duration: 0.25 }, T(1, 0.07))
  // Move the first half down, then the second down, then left below it.
  // The second half never crosses the already placed first-half glyphs.
  for (let i = 0; i < 20; i++) {
    tl.to(q(`.rh-char-${i}`), { y: 19, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.08))
  }
  for (let i = 20; i < HTML.length; i++) {
    tl.to(q(`.rh-char-${i}`), { y: 37, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.20))
    tl.to(q(`.rh-char-${i}`), { x: -51, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.32))
  }
  // The outline remains as an empty reference to the original whole, whose failure is already known.
  tl.to(q('.rh-half-labels'), { opacity: 1, duration: 0.3 }, T(1, 0.46))
  tl.to(q('.rh-full-summary'), { opacity: 1, duration: 0.3 }, T(1, 0.46))
  tl.to(q('.rh-question'), { opacity: 1, duration: 0.35 }, T(1, 0.56))
  tl.to(q('.rh-question'), { opacity: 0, duration: 0.18 }, T(2, 0.02))
  tl.set(q('.rh-packet'), { opacity: 1 }, T(2, 0.11))
  tl.to(q('.rh-packet'), { x: 10, duration: 0.45, ease: 'power2.inOut' }, T(2, 0.12))
  tl.to(q('.rh-packet'), { opacity: 0, duration: 0.1 }, T(2, 0.27))
  tl.to(q('.rh-pass-1'), { opacity: 1, duration: 0.22 }, T(2, 0.31))
  tl.set(q('.rh-packet'), { x: 0, y: 18, opacity: 1 }, T(2, 0.4))
  tl.to(q('.rh-packet'), { x: 10, duration: 0.45, ease: 'power2.inOut' }, T(2, 0.41))
  tl.to(q('.rh-packet'), { opacity: 0, duration: 0.1 }, T(2, 0.56))
  tl.to(q('.rh-pass-2'), { opacity: 1, duration: 0.22 }, T(2, 0.6))
  tl.to(q('.rh-conclusion'), { opacity: 1, duration: 0.35 }, T(2, 0.72))
  return tl
})
