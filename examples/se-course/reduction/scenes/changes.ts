import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, arrow, frame, rect, text } from './kit.ts'
import { BASELINE, HTML, INSERTION, INSERT_AT } from './data.ts'

const WORDS = { source: 'Reduction.pdf · pp.28,30–31,34', space: 'R: possible inputs', pass: 'rP · passes', fail: 'rF · same failure', change: 'δ: R → R', example: 'Concrete edit δ′ · source example r1', insertion: 'insert 10 characters at position 10', set: 'cF = {δ₁, δ₂, …, δₙ}' }
const mono = 'font-family="var(--pm-font-mono)" xml:space="preserve"'
const DX = 2.04, LEFT = 7
export default gsapScene(({ root, gsap, at, durations }) => {
  const baseChars = [...BASELINE].map((ch, i) => `<g class="cg-base cg-base-${i}">${text(LEFT + i * DX, 44, ch, TYPE.body, ROLE.ink, mono)}</g>`).join('')
  const inserted = [...INSERTION].map((ch, i) => `<g class="cg-insert cg-insert-${i}">${text(LEFT + (INSERT_AT + i) * DX, 63, ch, TYPE.body, ROLE.accent, mono)}</g>`).join('')
  root.innerHTML = frame(`
    ${text(7, 7, WORDS.space, TYPE.small, ROLE.muted)}
    ${rect(7, 12, 146, 18, ROLE.sunk)}
    <g class="cg-pass">${rect(14, 16, 37, 10)}${text(32.5, 22.5, WORDS.pass, TYPE.body, ROLE.pass, 'text-anchor="middle"')}</g>
    <g class="cg-fail">${rect(110, 16, 37, 10)}${text(128.5, 22.5, WORDS.fail, TYPE.body, ROLE.failure, 'text-anchor="middle"')}</g>
    <g class="cg-mapping">${arrow(54, 21, 106, 21, ROLE.accent)}${text(80, 17, WORDS.change, TYPE.body, ROLE.accent, 'text-anchor="middle"')}</g>
    <g class="cg-concrete">${text(7, 37, WORDS.example, TYPE.small, ROLE.muted)}${baseChars}${inserted}
      <g class="cg-instruction">${text(7, 55, WORDS.insertion, TYPE.small, ROLE.muted)}</g>
    </g>
    <g class="cg-set">${text(80, 40, WORDS.set, TYPE.lead, ROLE.accent, 'text-anchor="middle"')}${arrow(80, 43, 80, 53, ROLE.accent)}${text(80, 62, 'apply cF to rP → rF', TYPE.lead, ROLE.ink, 'text-anchor="middle"')}</g>
    ${text(7, 74, WORDS.source, TYPE.small, ROLE.muted)}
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
  tl.to(q('.cg-insert'), { opacity: 1, y: -19, duration: D(2, 0.23), ease: 'power2.inOut' }, T(2, 0.40))
  tl.to(q('.cg-concrete'), { opacity: 0, duration: D(3, 0.12) }, T(3, 0.04))
  tl.to(q('.cg-set'), { opacity: 1, duration: D(3, 0.18) }, T(3, 0.29))
  return tl
})
