import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, frame, text, box, edge } from './kit.ts'

const WORDS = { prefix: 'PC = C₁ ∧ ⋯ ∧ Cₙ', yes: 'PC ∧ K', no: 'PC ∧ ¬K', sat: 'if SAT', unsat: 'if UNSAT', test: 'Satisfying assignment → test input' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`${box(43, 3, 74, 12)}${text(80, 11, WORDS.prefix, 'se-mid se-code se-symbolic', TYPE.lead)}
    ${edge('M80 15V23', 'qu-stem')}<path d="M80 22l10 9-10 9-10-9z" fill="var(--pm-color-sunk)" stroke="var(--pm-color-line-strong)" stroke-width=".35"/>${text(80, 33, 'K?', 'se-mid se-code', TYPE.lead)}
    <g class="qu-true">${edge('M70 31L38 47', 'qu-line-true')}${text(34, 42, WORDS.yes, 'se-mid se-code', TYPE.lead)}${box(6, 48, 56, 12)}${text(34, 56, `${WORDS.sat} · feasible`, 'se-mid se-ok', TYPE.lead)}</g>
    <g class="qu-false">${edge('M90 31L124 47', 'qu-line-false')}${text(126, 42, WORDS.no, 'se-mid se-code', TYPE.lead)}${box(96, 48, 58, 12)}${text(125, 56, `${WORDS.unsat} · prune`, 'se-mid se-danger', TYPE.lead)}<path class="qu-prune" d="M119 63l12 8m0-8-12 8" stroke="var(--pm-color-danger)" stroke-width=".8"/></g>
    <g class="qu-input">${edge('M34 60V69H54')}${text(59, 71, WORDS.test, 'se-ok', TYPE.body)}</g>`, 'queries')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.qu-true,.qu-false,.qu-input'), { opacity: 0 })
  gsap.set(q('.qu-stem,.qu-line-true,.qu-line-false,.qu-prune'), { drawSVG: '0%' })
  tl.to(q('.qu-stem'), { drawSVG: '100%', duration: .6 }, T(0, .23))
  tl.to(q('.qu-true'), { opacity: 1, duration: .25 }, T(1, .12))
  tl.to(q('.qu-line-true'), { drawSVG: '100%', duration: .65 }, T(1, .15))
  tl.to(q('.qu-true rect'), { stroke: color('ok'), duration: .4 }, T(1, .46))
  tl.to(q('.qu-false'), { opacity: 1, duration: .25 }, T(2, .12))
  tl.to(q('.qu-line-false'), { drawSVG: '100%', duration: .65 }, T(2, .15))
  tl.to(q('.qu-false rect'), { stroke: color('danger'), duration: .4 }, T(2, .43))
  tl.to(q('.qu-prune'), { drawSVG: '100%', duration: .4 }, T(2, .56))
  tl.fromTo(q('.qu-input'), { y: -3 }, { y: 0, opacity: 1, duration: .6, immediateRender: false }, T(3, .25))
  return tl
})
