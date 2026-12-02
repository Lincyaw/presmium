import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, frame, text, box, edge } from './kit.ts'

const WORDS = { clauses: ['b ∨ c', '¬a ∨ ¬d', '¬b ∨ d'], values: ['a = false', 'b = true', 'c = false', 'd = true'], results: ['true ∨ false', 'true ∨ false', 'false ∨ true'] }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`${text(12, 9, 'CNF formula', 'se-muted', TYPE.lead)}${text(119, 9, 'Assignment', 'sa-assignment se-muted se-mid', TYPE.lead)}
    ${WORDS.clauses.map((s, i) => `<g class="sa-clause sa-clause-${i}">${box(10, 15 + 15 * i, 66, 12)}${text(43, 23 + 15 * i, s, 'se-mid se-symbolic se-code', TYPE.lead)}</g><g class="sa-eval sa-eval-${i}">${text(43, 23 + 15 * i, WORDS.results[i]!, 'se-mid se-code', TYPE.body)}${text(82, 23 + 15 * i, 'true', 'se-ok se-code', TYPE.lead)}</g>`).join('')}
    <g class="sa-assignment">${WORDS.values.map((s, i) => text(105, 22 + i * 9, s, 'se-concrete se-code', TYPE.body)).join('')}</g>
    <g class="sa-conjunction">${edge('M43 57V63H108')}${text(114, 65, 'SAT', 'se-ok se-bold', TYPE.big)}${text(43, 72, 'true ∧ true ∧ true', 'se-mid se-code', TYPE.body)}</g>`, 'sat')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.sa-clause,.sa-assignment,.sa-eval,.sa-conjunction'), { opacity: 0 })
  tl.fromTo(q('.sa-clause'), { opacity: 0, y: 3 }, { opacity: 1, y: 0, duration: .45, stagger: .12, immediateRender: false }, T(0, .08))
  tl.to(q('.sa-assignment'), { opacity: 1, duration: .5 }, T(1, .18))
  WORDS.clauses.forEach((_, i) => {
    tl.to(q(`.sa-clause-${i} text`), { opacity: 0, duration: .2 }, T(2, .08 + i * .17))
    tl.to(q(`.sa-eval-${i}`), { opacity: 1, duration: .35 }, T(2, .16 + i * .17))
    tl.to(q(`.sa-clause-${i} rect`), { stroke: color('ok'), duration: .35 }, T(2, .20 + i * .17))
  })
  tl.to(q('.sa-conjunction'), { opacity: 1, duration: .5 }, T(3, .28))
  return tl
})
