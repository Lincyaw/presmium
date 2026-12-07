import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, box, edge, frame, text } from './kit.ts'

// A dedicated checker forks at the division as if it were a branch: two path constraints, one of which is the bug.
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const tags = ['buffer overflow', 'integer overflow', 'integer underflow']
  root.innerHTML = frame(`<style>
      .se-bug-checks .bc-bad{stroke:${ROLE.error};stroke-width:.45} .se-bug-checks .bc-good{stroke:${ROLE.line}}
      .se-bug-checks .bc-tag rect{fill:${ROLE.sunk};stroke:none}
    </style>
    <g class="bc-div">${box(52, 3, 56, 12)}${text(80, 11.4, 'y = x / z', 'se-mid se-code', TYPE.lead)}
      ${text(62, 20.5, 'x, z symbolic', 'se-mid se-muted', TYPE.small)}${text(98, 20.5, 'current PC = f', 'se-mid se-muted', TYPE.small)}</g>
    <g class="bc-fork">${edge('M74 22.5L44 30', 'bc-e0')}${edge('M86 22.5L116 30', 'bc-e1')}
      <g class="bc-c0">${box(16, 30, 54, 12, 'bc-bad')}${text(43, 38.4, 'z = 0 && f', 'se-mid se-code se-danger', TYPE.lead)}</g>
      <g class="bc-c1">${box(90, 30, 54, 12, 'bc-good')}${text(117, 38.4, 'z != 0 && f', 'se-mid se-code', TYPE.lead)}</g>
      <g class="bc-note">${text(80, 49, 'also fork at the division', 'se-mid se-muted', TYPE.small)}</g></g>
    <g class="bc-query">${edge('M43 42V52', 'bc-down')}<g class="bc-solve">${box(16, 52, 54, 11)}${text(19.5, 59.6, 'Solve', 'se-bold', TYPE.small)}${text(30, 59.6, 'z = 0 && f', 'se-code se-symbolic', TYPE.body)}</g>
      ${edge('M70 57.5H88', 'bc-right')}<path class="bc-head" d="M89.6 57.5l-1.8-1.1v2.2z" fill="var(--pm-color-muted)"/>
      <g class="bc-input">${box(90, 52, 54, 11, 'bc-bad')}${text(117, 59.6, 'divide-by-zero input', 'se-mid se-danger se-bold', TYPE.body)}</g></g>
    <g class="bc-report">${text(4, 72, 'one checker per bug:', 'se-muted', TYPE.small)}
      ${tags.map((s, i) => `<g class="bc-tag">${`<rect x="${42 + i * 38}" y="66.5" width="36" height="8" rx="1.2"/>`}${text(60 + i * 38, 72, s, 'se-mid', TYPE.small)}</g>`).join('')}</g>`, 'bug-checks')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.bc-div,.bc-c0,.bc-c1,.bc-note,.bc-solve,.bc-head,.bc-input,.bc-report,.bc-tag'), { opacity: 0 })
  gsap.set(q('.bc-e0,.bc-e1,.bc-down,.bc-right'), { drawSVG: '0%' })
  tl.fromTo(q('.bc-div'), { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .5, immediateRender: false }, T(0, .08))
  // fork: the division splits the current path into z = 0 and z != 0.
  tl.to(q('.bc-e0,.bc-e1'), { drawSVG: '100%', duration: .5 }, T(1, .12))
  tl.to(q('.bc-c0,.bc-c1'), { opacity: 1, duration: .4, stagger: .15 }, T(1, .32))
  tl.to(q('.bc-note'), { opacity: 1, duration: .4 }, T(1, .58))
  // query: solve the bug side; the answer is an input that divides by zero.
  tl.to(q('.bc-down'), { drawSVG: '100%', duration: .4 }, T(2, .1))
  tl.to(q('.bc-solve'), { opacity: 1, duration: .4 }, T(2, .22))
  tl.to(q('.bc-right'), { drawSVG: '100%', duration: .45 }, T(2, .44))
  tl.to(q('.bc-head'), { opacity: 1, duration: .1 }, T(2, .55))
  tl.to(q('.bc-input'), { opacity: 1, duration: .4 }, T(2, .6))
  // report: the same idea, one dedicated checker for each kind of bug.
  tl.to(q('.bc-report'), { opacity: 1, duration: .3 }, T(3, .1))
  tl.to(q('.bc-tag'), { opacity: 1, duration: .4, stagger: .15 }, T(3, .2))
  void color
  return tl
})
