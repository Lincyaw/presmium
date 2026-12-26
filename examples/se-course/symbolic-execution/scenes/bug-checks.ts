import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, box, edge, frame, text } from './kit.ts'

// A dedicated checker forks at the division as if it were a branch: two path constraints, one of which is the bug.
export default gsapScene(({ root, gsap, at }) => {
  const tags = ['buffer overflow', 'integer overflow', 'integer underflow']
  root.innerHTML = frame(`<style>
      .se-bug-checks .bc-bad{stroke:${ROLE.error};stroke-width:.45} .se-bug-checks .bc-good{stroke:${ROLE.line}}
      .se-bug-checks .bc-tag rect{fill:${ROLE.sunk};stroke:none}
    </style>
    <g class="bc-div">${box(52, 3, 56, 12)}${text(80, 11.4, 'y = x / z', 'se-mid se-code', TYPE.lead)}
      ${text(62, 20.5, 'x, z symbolic', 'se-mid se-muted', TYPE.small)}${text(98, 20.5, 'current PC = f', 'se-mid se-muted', TYPE.small)}</g>
    <g class="bc-fork">${edge('M74 22.5L44 30', 'bc-e0')}${edge('M86 22.5L116 30', 'bc-e1')}
      <g class="bc-c0">${box(16, 30, 54, 12, 'bc-bad')}${text(43, 38.4, 'z = 0 ∧ f', 'se-mid se-code se-danger', TYPE.lead)}</g>
      <g class="bc-c1">${box(90, 30, 54, 12, 'bc-good')}${text(117, 38.4, 'z ≠ 0 ∧ f', 'se-mid se-code', TYPE.lead)}</g>
      <g class="bc-note">${text(37, 27, 'divide by zero', 'se-mid se-danger', TYPE.small)}${text(123, 27, 'nonzero divisor', 'se-mid se-muted', TYPE.small)}</g></g>
    <g class="bc-query">${edge('M43 42V48', 'bc-down')}<g class="bc-solve">${box(16, 48, 54, 15)}
      ${text(43, 54, 'f: z ≥ 0', 'se-mid se-code', TYPE.body)}${text(43, 60, 'f: z > 0', 'se-mid se-code', TYPE.body)}</g>
      ${edge('M70 53H88M70 59H88', 'bc-right')}<path class="bc-head" d="M89.6 53l-1.8-1.1v2.2zM89.6 59l-1.8-1.1v2.2z" fill="var(--pm-color-muted)"/>
      <g class="bc-input">${box(90, 48, 54, 15)}${text(94, 54, 'SAT', 'se-bold', TYPE.body)}${text(110, 54, 'x = 1, z = 0', 'se-code se-danger', TYPE.body)}
        ${text(94, 60, 'UNSAT', 'se-bold', TYPE.body)}${text(110, 60, 'zero excluded', 'se-muted', TYPE.body)}</g></g>
    <g class="bc-report">${text(4, 72, 'other fault checks:', 'se-muted', TYPE.small)}
      ${tags.map((s, i) => `<g class="bc-tag">${`<rect x="${42 + i * 38}" y="66.5" width="36" height="8" rx="1.2"/>`}${text(60 + i * 38, 72, s, 'se-mid', TYPE.small)}</g>`).join('')}</g>`, 'bug-checks')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number) => at(k) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.bc-div,.bc-c0,.bc-c1,.bc-note,.bc-solve,.bc-head,.bc-input,.bc-report,.bc-tag'), { opacity: 0 })
  gsap.set(q('.bc-e0,.bc-e1,.bc-down,.bc-right'), { drawSVG: '0%' })
  tl.fromTo(q('.bc-div'), { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .44, immediateRender: false }, T(0))
  // fork: the division splits the current path into z = 0 and z != 0.
  tl.to(q('.bc-e0,.bc-e1'), { drawSVG: '100%', duration: .44 }, T(1))
  tl.to(q('.bc-c0,.bc-c1,.bc-note'), { opacity: 1, duration: .44 }, T(1))
  // Compare two prefixes for the same error query.
  tl.to(q('.bc-down,.bc-right'), { drawSVG: '100%', duration: .44 }, T(2))
  tl.to(q('.bc-solve,.bc-head,.bc-input'), { opacity: 1, duration: .44 }, T(2))
  // report: the same idea, one dedicated checker for each kind of bug.
  tl.to(q('.bc-report,.bc-tag'), { opacity: 1, duration: .44 }, T(3))
  return tl
})
