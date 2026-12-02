import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, rect, arrow, ROLE, TYPE } from './kit.ts'
import { CELLS } from './data.ts'
const WORDS = { example: 'Illustrative input: failure requires b and g', removed: 'Removed for this test', half: 'Both halves pass', refine: 'Refine the partition', reject: 'Remove {a, b}: P', complement: 'Remove {c, d}: F', retain: 'Keep {a, b, e, f, g, h}', source: 'Reduction · pp. 39–41' }
const X = (i: number) => 6 + i * 14
export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame(`${text(5, 7, WORDS.example, TYPE.small, ROLE.muted)}
    ${CELLS.map((s, i) => `<g class="dm-cell dm-${s}">${rect(X(i), 25, 11, 12, ROLE.soft, ROLE.accent)}${text(X(i) + 5.5, 33, s, TYPE.lead, ROLE.ink, 'text-anchor="middle"')}</g>`).join('')}
    ${[0, 1].map(i => `<path class="dm-half" d="M${X(i*4)} 22v-3h53v3" fill="none" stroke="${ROLE.ink}" stroke-width="0.5"/>`).join('')}
    ${[0, 1, 2, 3].map(i => `<path class="dm-quarter" d="M${X(i*2)} 22v-3h25v3" fill="none" stroke="${ROLE.ink}" stroke-width="0.5"/>`).join('')}
    ${arrow(118, 31, 129, 31)}${rect(132, 23, 23, 16)}${text(143.5, 28, 'test(c)', TYPE.small, ROLE.ink, 'text-anchor="middle"')}
    <g class="dm-p">${text(143.5, 36, 'P', TYPE.lead, ROLE.pass, 'text-anchor="middle"')}</g><g class="dm-fail">${text(143.5, 36, 'F', TYPE.lead, ROLE.failure, 'text-anchor="middle"')}</g>
    ${text(6, 57, WORDS.removed, TYPE.small, ROLE.muted)}
    ${[2, 4, 3].map(n => `<g class="dm-n${n}">${text(132, 16, `n = ${n}`, TYPE.body, ROLE.accent)}</g>`).join('')}
    ${['half', 'refine', 'reject', 'complement', 'retain'].map(s => `<g class="dm-note dm-note-${s}">${text(6, 68, WORDS[s as keyof typeof WORDS], TYPE.body, s === 'reject' ? ROLE.pass : ROLE.ink)}</g>`).join('')}
    ${text(6, 75, WORDS.source, TYPE.small, ROLE.muted)}`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.dm-quarter, .dm-p, .dm-fail, .dm-note, .dm-n4, .dm-n3'), { opacity: 0 })
  tl.to(q('.dm-e, .dm-f.dm-cell, .dm-g, .dm-h'), { y: 18, opacity: 0.35, duration: 0.55 }, T(0, 0.06))
  tl.to(q('.dm-p'), { opacity: 1, duration: 0.18 }, T(0, 0.25))
  tl.to(q('.dm-p'), { opacity: 0, duration: 0.15 }, T(0, 0.36))
  tl.to(q('.dm-e, .dm-f.dm-cell, .dm-g, .dm-h'), { y: 0, opacity: 1, duration: 0.45 }, T(0, 0.4))
  tl.to(q('.dm-a, .dm-b, .dm-c, .dm-d'), { y: 18, opacity: 0.35, duration: 0.45 }, T(0, 0.56))
  tl.to(q('.dm-p'), { opacity: 1, duration: 0.18 }, T(0, 0.73))
  tl.to(q('.dm-note-half'), { opacity: 1, duration: 0.2 }, T(0, 0.81))
  tl.to(q('.dm-a, .dm-b, .dm-c, .dm-d'), { y: 0, opacity: 1, duration: 0.5 }, T(1, 0.03))
  tl.to(q('.dm-half, .dm-p, .dm-note-half, .dm-n2'), { opacity: 0, duration: 0.2 }, T(1, 0.03))
  tl.to(q('.dm-quarter'), { opacity: 1, duration: 0.55, stagger: 0.08 }, T(1, 0.25))
  tl.to(q('.dm-n4, .dm-note-refine'), { opacity: 1, duration: 0.25 }, T(1, 0.58))
  tl.to(q('.dm-note-refine'), { opacity: 0, duration: 0.2 }, T(2, 0))
  tl.to(q('.dm-a, .dm-b'), { y: 18, opacity: 0.35, duration: 0.65 }, T(2, 0.1))
  tl.to(q('.dm-p'), { opacity: 1, duration: 0.2 }, T(2, 0.4))
  tl.to(q('.dm-note-reject'), { opacity: 1, duration: 0.25 }, T(2, 0.52))
  tl.to(q('.dm-a, .dm-b'), { y: 0, opacity: 1, duration: 0.6 }, T(3, 0.03))
  tl.to(q('.dm-p, .dm-note-reject'), { opacity: 0, duration: 0.2 }, T(3, 0.03))
  tl.to(q('.dm-c, .dm-d'), { y: 18, opacity: 0.35, duration: 0.65 }, T(3, 0.3))
  tl.to(q('.dm-fail'), { opacity: 1, duration: 0.2 }, T(3, 0.6))
  tl.to(q('.dm-note-complement'), { opacity: 1, duration: 0.25 }, T(3, 0.7))
  tl.to(q('.dm-note-complement, .dm-quarter, .dm-n4'), { opacity: 0, duration: 0.25 }, T(4, 0))
  tl.to(q('.dm-c, .dm-d'), { y: 29, opacity: 0.35, duration: 0.6 }, T(4, 0.12))
  tl.to(q('.dm-n3, .dm-note-retain'), { opacity: 1, duration: 0.25 }, T(4, 0.43))
  return tl
})
