import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, arrow, frame, rect, text } from './kit.ts'
import { BASELINE, HTML, INSERTION, INSERT_AT } from './data.ts'

const WORDS = { space: 'R: possible inputs', pass: 'rP · passes', fail: 'rF · same failure', change: 'δ: R → R', example: 'r1', result: 'δ′(r1)', insertion: 'δ′ = insert ME="priori at position 10', set: 'cF = {δ₁, δ₂, …, δₙ}' }
const mono = 'font-family="var(--pm-font-mono)" xml:space="preserve"'
const DX = 2.04, LEFT = 24
export default gsapScene(({ root, gsap, at, durations }) => {
  const baseChars = [...BASELINE].map((ch, i) => `<g class="cg-base cg-base-${i}">${text(LEFT + i * DX, 52, ch, TYPE.body, ROLE.ink, mono)}</g>`).join('')
  const inserted = [...INSERTION].map((ch, i) => `<g class="cg-insert cg-insert-${i}">${text(LEFT + (INSERT_AT + i) * DX, 62, ch, TYPE.body, ROLE.accent, mono)}</g>`).join('')
  root.innerHTML = frame(`
    ${text(7, 7, WORDS.space, TYPE.small, ROLE.muted)}
    ${rect(7, 12, 146, 18, ROLE.sunk)}
    <g class="cg-pass">${rect(12, 15.5, 42, 11)}${text(33, 22.6, WORDS.pass, TYPE.lead, ROLE.pass, 'text-anchor="middle"')}</g>
    <g class="cg-fail">${rect(106, 15.5, 42, 11)}${text(127, 22.6, WORDS.fail, TYPE.lead, ROLE.failure, 'text-anchor="middle"')}</g>
    <g class="cg-mapping">${arrow(56, 21, 104, 21, ROLE.accent)}${text(80, 17.5, WORDS.change, TYPE.body, ROLE.accent, 'text-anchor="middle"')}</g>
    <g class="cg-concrete">${text(7, 42, WORDS.example, TYPE.body, ROLE.muted)}${text(LEFT, 42, BASELINE, TYPE.body, ROLE.muted, mono)}${text(7, 52, WORDS.result, TYPE.body, ROLE.accent)}${baseChars}${inserted}
      <g class="cg-instruction">${text(7, 71, WORDS.insertion, TYPE.body, ROLE.accent)}</g>
    </g>
    <g class="cg-set">${text(80, 40, WORDS.set, TYPE.lead, ROLE.accent, 'text-anchor="middle"')}${arrow(80, 43, 80, 53, ROLE.accent)}${text(80, 61, 'rF = (δ₁ ∘ δ₂ ∘ … ∘ δₙ)(rP)', TYPE.lead, ROLE.ink, 'text-anchor="middle"')}${text(80, 71, 'each c ⊆ cF is a test case', TYPE.body, ROLE.muted, 'text-anchor="middle"')}</g>
  `)
  const q = (s: string) => root.querySelectorAll<SVGElement>(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f = 0.17) => Math.min(0.85, durations[k]! * f / 1000)
  const tl = gsap.timeline()
  gsap.set(q('.cg-pass,.cg-fail,.cg-mapping,.cg-concrete,.cg-insert,.cg-instruction,.cg-set'), { opacity: 0 })
  tl.to(q('.cg-pass'), { opacity: 1, duration: D(0) }, T(0, 0.1))
  tl.to(q('.cg-fail'), { opacity: 1, duration: D(0) }, T(0, 0.36))
  tl.to(q('.cg-mapping'), { opacity: 1, duration: D(1, 0.22) }, T(1, 0.14))
  tl.to(q('.cg-concrete'), { opacity: 1, duration: D(2, 0.1) }, T(2, 0.05))
  tl.to(q('.cg-instruction'), { opacity: 1, duration: D(2, 0.1) }, T(2, 0.12))
  for (let i = INSERT_AT; i < BASELINE.length; i++) tl.to(q(`.cg-base-${i}`), { x: INSERTION.length * DX, duration: D(2, 0.2), ease: 'power2.inOut' }, T(2, 0.18))
  tl.to(q('.cg-insert'), { opacity: 1, y: -10, duration: D(2, 0.23), ease: 'power2.inOut' }, T(2, 0.40))
  tl.to(q('.cg-concrete'), { opacity: 0, duration: D(3, 0.12) }, T(3, 0.04))
  tl.to(q('.cg-set'), { opacity: 1, duration: D(3, 0.18) }, T(3, 0.29))
  return tl
})
