import { gsapScene } from '@lincyaw/addon-motion/scene'
import { HTML } from './data.ts'
import { arrow, frame, MONO, rect, ROLE, text, TYPE } from './kit.ts'

const WORDS = { date: 'July 1999', bugs: 'open Mozilla bugs', call: 'Mozilla BugAThon', cut: 'Simplify bug reports', lines: 'lines', tests: '57 tests', crash: 'Segfault' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    <g class="rz-report">${text(8, 11, WORDS.date, TYPE.lead, ROLE.muted)}${text(8, 37, '370+', 20, ROLE.accent)}${text(9, 47, WORDS.bugs, TYPE.lead)}${text(91, 30, WORDS.call, TYPE.lead)}${text(91, 40, WORDS.cut, TYPE.body, ROLE.muted)}${text(91, 50, 'Cut away HTML, CSS, JavaScript', TYPE.small, ROLE.muted)}${text(91, 56, 'until the bug disappears', TYPE.small, ROLE.muted)}</g>
    <g class="rz-case">
      <g class="rz-title">${text(8, 9, 'Failure-inducing HTML', TYPE.body)}</g>
      <rect class="rz-paper" x="8" y="14" width="61" height="38" rx="1.5" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width="0.35"/>
      <g class="rz-lines">${Array.from({ length: 9 }, (_, i) => `<rect class="rz-line rz-line-${i}" x="13" y="${19 + 3.3 * i}" width="${i % 3 === 0 ? 48 : i % 3 === 1 ? 39 : 44}" height="1" rx="0.3" fill="${i === 4 ? ROLE.accent : ROLE.line}"/>`).join('')}</g>
      <g class="rz-process">${arrow(84, 33, 95, 33)}${rect(97, 26, 17, 14)}${text(105.5, 34.5, 'File', TYPE.body, ROLE.ink, 'text-anchor="middle"')}${arrow(116, 33, 124, 33)}${rect(127, 26, 20, 14)}${text(137, 34.5, 'Print', TYPE.body, ROLE.ink, 'text-anchor="middle"')}</g>
      <circle class="rz-packet" cx="84" cy="33" r="1.5" fill="${ROLE.accent}"/>
      <g class="rz-crash">${text(137, 53, WORDS.crash, TYPE.lead, ROLE.failure, 'text-anchor="middle"')}${arrow(137, 41, 137, 46, ROLE.failure)}</g>
      <g class="rz-line-text">${text(10.5, 23.6, HTML, TYPE.small, ROLE.accent, MONO)}</g>
      <g class="rz-count-big">${text(8, 65, '896', TYPE.big, ROLE.accent)}${text(26, 65, WORDS.lines, TYPE.body, ROLE.muted)}</g>
      <g class="rz-count-small">${text(8, 65, '1', TYPE.big, ROLE.accent)}${text(15, 65, 'line', TYPE.body, ROLE.muted)}${text(48, 65, WORDS.tests, TYPE.lead)}</g>
      <g class="rz-same">${text(137, 60, 'same crash', TYPE.small, ROLE.failure, 'text-anchor="middle"')}</g>
    </g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + durations[k]! * f) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.rz-report, .rz-case, .rz-count-small, .rz-packet, .rz-crash, .rz-line-text, .rz-same'), { opacity: 0 })
  tl.fromTo(q('.rz-report'), { opacity: 0 }, { opacity: 1, duration: 0.55, immediateRender: false }, T(0, 0.05))
  tl.to(q('.rz-report'), { opacity: 0, duration: 0.25 }, T(1, 0.02))
  tl.to(q('.rz-case'), { opacity: 1, duration: 0.4 }, T(1, 0.14))
  tl.to(q('.rz-packet'), { opacity: 1, duration: 0.08 }, T(1, 0.28))
  tl.to(q('.rz-packet'), { x: 13, duration: 0.4, ease: 'power2.inOut' }, T(1, 0.29))
  tl.to(q('.rz-packet'), { x: 43, duration: 0.55, ease: 'power2.inOut' }, T(1, 0.44))
  tl.to(q('.rz-packet'), { opacity: 0, duration: 0.1 }, T(1, 0.62))
  tl.to(q('.rz-crash'), { opacity: 1, duration: 0.3 }, T(1, 0.65))
  q('.rz-line').forEach((el, i) => {
    if (i === 4) tl.to(el, { attr: { y: 22 }, duration: 0.7, ease: 'power2.inOut' }, T(2, 0.18))
    else tl.to(el, { y: 29, opacity: 0, duration: 0.65, ease: 'power2.in' }, T(2, 0.08))
  })
  tl.to(q('.rz-paper'), { attr: { height: 16 }, duration: 0.7, ease: 'power2.inOut' }, T(2, 0.18))
  tl.to(q('.rz-count-big'), { opacity: 0, duration: 0.2 }, T(2, 0.29))
  tl.to(q('.rz-count-small'), { opacity: 1, duration: 0.4 }, T(2, 0.4))
  // Result: the one line is the real SELECT line, and it still crashes the same way.
  tl.to(q('.rz-paper'), { attr: { width: 72 }, duration: 0.6, ease: 'power2.inOut' }, T(3, 0.05))
  tl.to(q('.rz-line-4'), { opacity: 0, duration: 0.3 }, T(3, 0.18))
  tl.to(q('.rz-line-text'), { opacity: 1, duration: 0.4 }, T(3, 0.25))
  tl.to(q('.rz-crash'), { opacity: 0.25, duration: 0.25 }, T(3, 0.34))
  tl.set(q('.rz-packet'), { x: 0, opacity: 1 }, T(3, 0.45))
  tl.to(q('.rz-packet'), { x: 13, duration: 0.4, ease: 'power2.inOut' }, T(3, 0.46))
  tl.to(q('.rz-packet'), { x: 43, duration: 0.5, ease: 'power2.inOut' }, T(3, 0.58))
  tl.to(q('.rz-packet'), { opacity: 0, duration: 0.1 }, T(3, 0.72))
  tl.to(q('.rz-crash'), { opacity: 1, duration: 0.25 }, T(3, 0.74))
  tl.to(q('.rz-same'), { opacity: 1, duration: 0.3 }, T(3, 0.8))
  return tl
})
