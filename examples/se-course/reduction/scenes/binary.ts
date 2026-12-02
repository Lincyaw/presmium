import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, rect, ROLE, text, TYPE } from './kit.ts'

const WORDS = { candidate: 'Candidate', retained: 'Retained parts', discarded: 'Discarded', oracle: 'Illustrative single-trigger input', failure: 'F · same failure', pass: 'P · passes', final: 'Part 6 remains' }
const X = (i: number) => 6 + i * 6.7
const W = 5.8
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    ${text(6, 8, WORDS.oracle, TYPE.small, ROLE.muted)}
    <g class="rb-label">${text(6, 19, WORDS.retained, TYPE.body)}</g>
    ${Array.from({ length: 16 }, (_, i) => `<g class="rb-cell rb-cell-${i}">${rect(X(i), 25, W, 10, ROLE.soft, ROLE.accent)}${text(X(i) + W / 2, 31.5, `${i + 1}`, TYPE.small, ROLE.ink, 'text-anchor="middle"')}</g>`).join('')}
    <rect class="rb-selection" x="4.5" y="23.5" width="109.3" height="13" rx="1.7" fill="none" stroke="${ROLE.accent}" stroke-width="0.65"/>
    ${arrow(116, 30, 126, 30)}${rect(129, 22, 24, 16)}${text(141, 32, 'Test', TYPE.body, ROLE.ink, 'text-anchor="middle"')}
    <circle class="rb-packet" cx="116" cy="30" r="1.5" fill="${ROLE.accent}"/>
    <g class="rb-f">${text(140, 48, WORDS.failure, TYPE.small, ROLE.failure, 'text-anchor="middle"')}</g>
    <g class="rb-p">${text(140, 48, WORDS.pass, TYPE.small, ROLE.pass, 'text-anchor="middle"')}</g>
    <g class="rb-discarded">${text(6, 56, WORDS.discarded, TYPE.small, ROLE.muted)}</g>
    <g class="rb-counts">${[16, 8, 4, 2, 1].map((n, i) => `<g class="rb-count rb-count-${i}">${text(9 + i * 27, 72, `${n}`, TYPE.big, ROLE.accent)}${i < 4 ? arrow(21 + i * 27, 69, 30 + i * 27, 69) : ''}</g>`).join('')}</g>
    <g class="rb-final">${text(68, 59, WORDS.final, TYPE.body, ROLE.accent, 'text-anchor="middle"')}</g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.rb-f, .rb-p, .rb-packet, .rb-count, .rb-discarded, .rb-final'), { opacity: 0 })
  const verdict = (k: number, start = 0.16, result = '.rb-f') => {
    tl.to(q('.rb-f, .rb-p'), { opacity: 0, duration: 0.1 }, T(k, Math.max(0.01, start - 0.1)))
    tl.set(q('.rb-packet'), { x: 0, opacity: 1 }, T(k, start))
    tl.to(q('.rb-packet'), { x: 12, duration: 0.55, ease: 'power2.inOut' }, T(k, start))
    tl.to(q('.rb-packet'), { opacity: 0, duration: 0.08 }, T(k, start + 0.18))
    tl.to(q(result), { opacity: 1, duration: 0.24 }, T(k, start + 0.21))
  }
  const pick = (k: number, first: number, last: number, removed: number[]) => {
    tl.to(q('.rb-selection'), { attr: { x: X(first) - 1.5, width: X(last) - X(first) + W + 3 }, duration: 0.6, ease: 'power2.inOut' }, T(k, 0.04))
    verdict(k, 0.25)
    for (const i of removed) tl.to(q(`.rb-cell-${i}`), { y: 15, opacity: 0.18, duration: 0.6, ease: 'power2.inOut' }, T(k, 0.54))
    tl.to(q(`.rb-count-${k}`), { opacity: 1, duration: 0.3 }, T(k, 0.73))
  }
  verdict(0)
  tl.to(q('.rb-count-0'), { opacity: 1, duration: 0.3 }, T(0, 0.45))
  pick(1, 0, 7, [8, 9, 10, 11, 12, 13, 14, 15])
  tl.to(q('.rb-discarded'), { opacity: 1, duration: 0.3 }, T(1, 0.6))
  pick(2, 4, 7, [0, 1, 2, 3])
  pick(3, 4, 5, [6, 7])
  tl.to(q('.rb-f'), { opacity: 0, duration: 0.1 }, T(4, 0.01))
  tl.to(q('.rb-selection'), { attr: { x: X(4) - 1.5, width: W + 3 }, duration: 0.45, ease: 'power2.inOut' }, T(4, 0.03))
  verdict(4, 0.12, '.rb-p')
  tl.to(q('.rb-p'), { opacity: 0, duration: 0.12 }, T(4, 0.36))
  tl.to(q('.rb-selection'), { attr: { x: X(5) - 1.5 }, duration: 0.45, ease: 'power2.inOut' }, T(4, 0.38))
  verdict(4, 0.46)
  tl.to(q('.rb-cell-4'), { y: 15, opacity: 0.18, duration: 0.45, ease: 'power2.inOut' }, T(4, 0.69))
  tl.to(q('.rb-count-4, .rb-final'), { opacity: 1, duration: 0.3 }, T(4, 0.74))
  return tl
})
