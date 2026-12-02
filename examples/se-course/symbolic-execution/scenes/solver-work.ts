import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, frame, text, box, edge } from './kit.ts'

const WORDS = { rewrite: 'Simplify before solving', independent: 'Keep relevant constraints', unsat: 'An UNSAT subset rejects its supersets', sat: 'A SAT assignment satisfies every subset' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const row = (y: number, before: string, after: string, k: number) => `<g class="sw-rewrite-${k}">${text(8, y, before, 'se-code', TYPE.lead)}${edge(`M78 ${y - 1.5}H91`, `sw-rewrite-arrow-${k}`)}${text(97, y, after, 'se-code se-symbolic', TYPE.lead)}</g>`
  root.innerHTML = frame(`<g class="sw-panel sw-panel-0">${text(8, 10, WORDS.rewrite, 'se-muted', TYPE.lead)}${row(31, 'x * 0', '0', 0)}${row(51, 'x < 10 ∧ x = 5', 'x = 5', 1)}</g>
    <g class="sw-panel sw-panel-1">${text(8, 10, WORDS.independent, 'se-muted', TYPE.lead)}${text(8, 29, 'i < j ∧ i < 20 ∧ k > 0 ∧ i = 20', 'se-code', TYPE.lead)}${edge('M80 34V44', 'sw-independent-arrow')}${text(8, 57, 'i < j ∧ i < 20 ∧ i = 20', 'se-code se-symbolic', TYPE.lead)}${text(126, 57, 'k > 0', 'sw-unrelated se-code se-muted', TYPE.lead)}</g>
    <g class="sw-panel sw-panel-2">${text(8, 10, 'UNSAT cache', 'se-danger', TYPE.lead)}${box(8, 18, 60, 16)}${text(38, 28, 'i < 10 ∧ i = 10', 'se-mid se-code', TYPE.lead)}${text(116, 28, 'UNSAT', 'se-mid se-danger se-bold', TYPE.big)}${edge('M38 35V45H88', 'sw-unsat-arrow')}${text(8, 56, 'i < 10 ∧ i = 10 ∧ j = 12', 'se-code', TYPE.lead)}${text(119, 56, 'UNSAT', 'sw-unsat-result se-danger se-bold', TYPE.lead)}${text(80, 71, WORDS.unsat, 'se-mid se-muted', TYPE.body)}</g>
    <g class="sw-panel sw-panel-3">${text(8, 10, 'SAT cache', 'se-ok', TYPE.lead)}${box(8, 18, 69, 16)}${text(42, 28, 'i < 10 ∧ j = 8', 'se-mid se-code', TYPE.lead)}${text(117, 28, 'i = 5, j = 8', 'se-mid se-concrete se-code', TYPE.lead)}${edge('M42 35V44H102', 'sw-sat-arrow')}${text(8, 56, 'i < 10', 'se-code se-symbolic', TYPE.lead)}${text(104, 56, 'i = 5 → true', 'sw-sat-result se-code se-ok', TYPE.lead)}${text(80, 71, WORDS.sat, 'se-mid se-muted', TYPE.body)}</g>`, 'solver-work')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.sw-panel'), { opacity: 0 })
  gsap.set(q('.sw-rewrite-arrow-0,.sw-rewrite-arrow-1,.sw-independent-arrow,.sw-unsat-arrow,.sw-sat-arrow'), { drawSVG: '0%' })
  gsap.set(q('.sw-unsat-result,.sw-sat-result'), { opacity: 0 })
  for (let k = 0; k < 4; k++) {
    if (k) tl.to(q(`.sw-panel-${k - 1}`), { opacity: 0, duration: .25 }, T(k, .02))
    tl.to(q(`.sw-panel-${k}`), { opacity: 1, duration: .35 }, T(k, .12))
  }
  tl.to(q('.sw-rewrite-arrow-0'), { drawSVG: '100%', duration: .6 }, T(0, .26))
  tl.to(q('.sw-rewrite-arrow-1'), { drawSVG: '100%', duration: .6 }, T(0, .48))
  tl.to(q('.sw-independent-arrow'), { drawSVG: '100%', duration: .6 }, T(1, .30))
  tl.to(q('.sw-unrelated'), { x: 0, opacity: .5, duration: .4 }, T(1, .52))
  tl.to(q('.sw-unsat-arrow'), { drawSVG: '100%', duration: .6 }, T(2, .29))
  tl.to(q('.sw-unsat-result'), { opacity: 1, duration: .35 }, T(2, .55))
  tl.to(q('.sw-panel-2 rect'), { stroke: color('danger'), duration: .4 }, T(2, .55))
  tl.to(q('.sw-sat-arrow'), { drawSVG: '100%', duration: .6 }, T(3, .29))
  tl.to(q('.sw-sat-result'), { opacity: 1, duration: .35 }, T(3, .55))
  tl.to(q('.sw-panel-3 rect'), { stroke: color('ok'), duration: .4 }, T(3, .55))
  return tl
})
