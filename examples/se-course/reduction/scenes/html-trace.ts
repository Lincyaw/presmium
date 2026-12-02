import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, arrow, frame, rect, text } from './kit.ts'
import { BASELINE, HTML, MINIMIZED } from './data.ts'

const WORDS = {
  source: 'Reduction.pdf · pp.23–27', input: 'Original failing input', candidate: 'Candidate', test: 'test',
  halves: 'Two halves: neither preserves the failure', quarters: 'Four partitions: try a smaller deletion',
  middle: 'Delete positions 10…19', done: 'Continue testing →', discarded: 'Removed characters',
}
const X = 7, DX = 2.04
const mono = 'font-family="var(--pm-font-mono)" xml:space="preserve"'
const chars = [...HTML].map((ch, i) => `<g class="ht-char ht-char-${i}">${text(X + DX * i, 31, ch, TYPE.body, ROLE.accent, mono)}</g>`).join('')
const candidateRow = (key: string, value: string, y: number, result: string) => `<g class="ht-${key}">${text(X, y, value, TYPE.body, ROLE.ink, mono)}${arrow(99, y - 1, 119, y - 1)}${text(127, y, result, TYPE.lead, result === 'F' ? ROLE.failure : ROLE.pass)}</g>`

export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame(`
    ${text(7, 6, WORDS.input, TYPE.small, ROLE.muted)}
    ${text(7, 13, HTML, TYPE.body, ROLE.ink, mono)}${text(127, 13, 'F', TYPE.lead, ROLE.failure)}
    <path d="M7 18H151" stroke="${ROLE.line}" stroke-width="0.25"/>
    <g class="ht-work">${chars}</g>
    <g class="ht-test">${arrow(99, 30, 119, 30)}${rect(120, 24, 25, 11)}${text(132.5, 31, WORDS.test, TYPE.small, ROLE.ink, 'text-anchor="middle"')}</g>
    <g class="ht-first-f">${text(150, 31, 'F', TYPE.lead, ROLE.failure, 'text-anchor="middle"')}</g>
    <g class="ht-half-p1">${text(150, 31, 'P', TYPE.lead, ROLE.pass, 'text-anchor="middle"')}</g>
    <g class="ht-half-p2">${arrow(99, 45, 119, 45)}${text(132.5, 46, 'P', TYPE.lead, ROLE.pass, 'text-anchor="middle"')}</g>
    <g class="ht-note-halves">${text(7, 59, WORDS.halves, TYPE.body)}</g>
    <g class="ht-partitions">${[10, 20, 30].map(i => `<path d="M${X + i * DX - 0.6} 24V35" stroke="${ROLE.muted}" stroke-width="0.3" stroke-dasharray="1 1"/>`).join('')}</g>
    <g class="ht-note-quarter">${text(7, 43, WORDS.quarters, TYPE.body)}</g>
    ${candidateRow('quarter-row', HTML.slice(0, 30), 57, 'P')}
    <g class="ht-note-middle">${text(7, 43, WORDS.middle, TYPE.body)}${text(7, 64, WORDS.discarded, TYPE.small, ROLE.muted)}</g>
    <g class="ht-middle-f">${text(150, 31, 'F', TYPE.lead, ROLE.failure, 'text-anchor="middle"')}</g>
    <g class="ht-final">${text(7, 49, WORDS.done, TYPE.body, ROLE.muted)}${text(66, 51, MINIMIZED, TYPE.big, ROLE.accent, mono)}${text(127, 51, 'F', TYPE.lead, ROLE.failure)}</g>
    ${text(7, 74, WORDS.source, TYPE.small, ROLE.muted)}
  `)
  const q = (s: string) => root.querySelectorAll<SVGElement>(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f = 0.18) => Math.min(0.85, durations[k]! * f / 1000)
  const tl = gsap.timeline()
  gsap.set(q('.ht-work,.ht-test,.ht-first-f,.ht-half-p1,.ht-half-p2,.ht-note-halves,.ht-partitions,.ht-note-quarter,.ht-quarter-row,.ht-note-middle,.ht-middle-f,.ht-final'), { opacity: 0 })
  tl.to(q('.ht-work'), { opacity: 1, duration: D(0) }, T(0, 0.08))
  tl.to(q('.ht-test'), { opacity: 1, duration: D(0, 0.12) }, T(0, 0.32))
  tl.to(q('.ht-first-f'), { opacity: 1, duration: D(0, 0.1) }, T(0, 0.53))
  // The original characters split into the two candidate halves, preserving their order.
  tl.to(q('.ht-first-f'), { opacity: 0, duration: D(1, 0.06) }, T(1, 0.02))
  for (let i = 20; i < 40; i++) {
    tl.to(q(`.ht-char-${i}`), { y: 15, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.08))
    tl.to(q(`.ht-char-${i}`), { x: -20 * DX, duration: 0.6, ease: 'power2.inOut' }, T(1, 0.24))
  }
  tl.to(q('.ht-half-p1'), { opacity: 1, duration: D(1, 0.08) }, T(1, 0.40))
  tl.to(q('.ht-half-p2'), { opacity: 1, duration: D(1, 0.08) }, T(1, 0.53))
  tl.to(q('.ht-note-halves'), { opacity: 1, duration: D(1, 0.08) }, T(1, 0.65))
  tl.to(q('.ht-half-p1,.ht-half-p2,.ht-note-halves'), { opacity: 0, duration: D(2, 0.06) }, T(2, 0.02))
  for (let i = 20; i < 40; i++) {
    tl.to(q(`.ht-char-${i}`), { x: 0, duration: 0.55, ease: 'power2.inOut' }, T(2, 0.06))
    tl.to(q(`.ht-char-${i}`), { y: 0, duration: 0.55, ease: 'power2.inOut' }, T(2, 0.24))
  }
  tl.to(q('.ht-partitions'), { opacity: 1, duration: D(2, 0.1) }, T(2, 0.43))
  tl.to(q('.ht-note-quarter'), { opacity: 1, duration: D(2, 0.08) }, T(2, 0.54))
  tl.to(q('.ht-quarter-row'), { opacity: 1, duration: D(2, 0.16) }, T(2, 0.66))
  tl.to(q('.ht-partitions,.ht-note-quarter,.ht-quarter-row'), { opacity: 0, duration: D(3, 0.07) }, T(3, 0.02))
  tl.to(q('.ht-note-middle'), { opacity: 1, duration: D(3, 0.1) }, T(3, 0.54))
  for (let i = 10; i < 20; i++) tl.to(q(`.ht-char-${i}`), { y: 23, opacity: 0.65, duration: D(3, 0.23), ease: 'power2.inOut' }, T(3, 0.18))
  for (let i = 20; i < 40; i++) tl.to(q(`.ht-char-${i}`), { x: -10 * DX, duration: D(3, 0.18), ease: 'power2.inOut' }, T(3, 0.35))
  tl.to(q('.ht-middle-f'), { opacity: 1, duration: D(3, 0.1) }, T(3, 0.59))
  // Final result is a sourced later result, not an untested one-step deletion claim.
  tl.to(q('.ht-work,.ht-test,.ht-middle-f,.ht-note-middle'), { opacity: 0, duration: D(4, 0.12) }, T(4, 0.08))
  tl.to(q('.ht-final'), { opacity: 1, duration: D(4, 0.2) }, T(4, 0.31))
  return tl
})
