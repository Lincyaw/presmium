import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, rect, ROLE, text, TYPE } from './kit.ts'

const WORDS = {
  input: 'Failure-inducing input', reduced: 'Reduced input', test: 'Test', failure: 'Same failure',
  removed: 'Irrelevant material', benefits: ['Communication', 'Debugging', 'Duplicates'],
  acts: ['small, simplified report', 'smaller states, shorter runs', 'what is relevant'],
  questions: ['10,000 lines of code?', 'this exact schedule of events?', 'this sequence of function calls?'],
}
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const bars = Array.from({ length: 12 }, (_, i) => `<g class="rm-line rm-line-${i}"><rect x="14" y="${15 + i * 2.9}" width="${[47, 38, 43, 35, 44, 29, 42, 37, 48, 33, 40, 36][i]}" height="1.15" rx="0.4" fill="${i === 4 || i === 5 ? ROLE.accent : ROLE.line}"/></g>`).join('')
  root.innerHTML = frame(`
    <g class="rm-input-label">${text(8, 7, WORDS.input, TYPE.body)}</g>
    <g class="rm-reduced-label">${text(8, 7, WORDS.reduced, TYPE.body, ROLE.accent)}</g>
    ${rect(8, 11, 59, 43, ROLE.surface, ROLE.line, 'class="rm-paper"')}${bars}
    ${arrow(73, 31, 103, 31, ROLE.muted, 'class="rm-link"')}
    ${rect(107, 22, 22, 18)}${text(118, 33, WORDS.test, TYPE.lead, ROLE.ink, 'text-anchor="middle"')}
    <circle class="rm-packet" cx="74" cy="31" r="1.7" fill="${ROLE.accent}"/>
    <g class="rm-fail">${text(145, 34, 'F', TYPE.big, ROLE.failure, 'text-anchor="middle"')}${text(118, 48, WORDS.failure, TYPE.body, ROLE.failure, 'text-anchor="middle"')}</g>
    <g class="rm-questions">${WORDS.questions.map((s, i) => text(78, 58 + i * 6.5, s, TYPE.body, ROLE.muted)).join('')}</g>
    <g class="rm-discard-label">${text(8, 64, WORDS.removed, TYPE.small, ROLE.muted)}</g>
    <g class="rm-benefits">${WORDS.benefits.map((s, i) => {
      const x = 9 + i * 51
      const icon = i === 0 ? `<path d="M${x} 51h10v7h-7l-3 3z" fill="none" stroke="${ROLE.accent}" stroke-width="0.5"/>` : i === 1 ? `<circle cx="${x + 4}" cy="55" r="3.5" fill="none" stroke="${ROLE.accent}" stroke-width="0.5"/><path d="M${x + 6.5} 57.5l3 3" stroke="${ROLE.accent}" stroke-width="0.7"/>` : `${rect(x, 51, 7, 8, ROLE.surface, ROLE.accent)}${rect(x + 3, 54, 7, 8, ROLE.surface, ROLE.accent)}`
      return `<g class="rm-benefit">${icon}${text(x + 14, 57, s, TYPE.body)}${text(x, 70, WORDS.acts[i]!, TYPE.small, ROLE.muted)}</g>`
    }).join('')}</g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.rm-reduced-label, .rm-fail, .rm-packet, .rm-discard-label, .rm-benefit, .rm-questions'), { opacity: 0 })
  tl.to(q('.rm-questions'), { opacity: 1, duration: 0.4 }, T(0, 0.62))
  tl.to(q('.rm-packet'), { opacity: 1, duration: 0.1 }, T(0, 0.12))
  tl.to(q('.rm-packet'), { x: 31, duration: 0.65, ease: 'power2.inOut' }, T(0, 0.16))
  tl.to(q('.rm-packet'), { opacity: 0, duration: 0.12 }, T(0, 0.38))
  tl.to(q('.rm-fail'), { opacity: 1, duration: 0.35 }, T(0, 0.43))
  tl.to(q('.rm-fail, .rm-questions'), { opacity: 0, duration: 0.18 }, T(1, 0.02))
  for (let i = 0; i < 12; i++) {
    if (i === 4 || i === 5) continue
    tl.to(q(`.rm-line-${i}`), { y: 47 - (15 + i * 2.9) + (i % 4) * 2.1, opacity: 0.15, duration: 0.7, ease: 'power2.inOut' }, T(1, 0.08))
  }
  tl.to(q('.rm-discard-label'), { opacity: 1, duration: 0.3 }, T(1, 0.16))
  tl.to(q('.rm-line-4'), { y: -10.6, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.31))
  tl.to(q('.rm-line-5'), { y: -7.5, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.31))
  tl.to(q('.rm-paper'), { attr: { height: 20 }, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.31))
  tl.to(q('.rm-input-label'), { opacity: 0, duration: 0.2 }, T(1, 0.31))
  tl.to(q('.rm-reduced-label'), { opacity: 1, duration: 0.3 }, T(1, 0.43))
  tl.set(q('.rm-packet'), { x: 0 }, T(1, 0.47))
  tl.to(q('.rm-packet'), { opacity: 1, duration: 0.08 }, T(1, 0.48))
  tl.to(q('.rm-packet'), { x: 31, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.49))
  tl.to(q('.rm-packet'), { opacity: 0, duration: 0.1 }, T(1, 0.68))
  tl.to(q('.rm-fail'), { opacity: 1, duration: 0.3 }, T(1, 0.7))
  tl.to(q('.rm-discard-label, .rm-line:not(.rm-line-4):not(.rm-line-5)'), { opacity: 0, duration: 0.25 }, T(2, 0.03))
  q('.rm-benefit').forEach((el, i) => tl.to(el, { opacity: 1, duration: 0.4 }, T(2, 0.19 + i * 0.14)))
  return tl
})
