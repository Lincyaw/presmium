import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, frame, text, edge } from './kit.ts'

const WORDS = { proposition: 'Propositions', literal: 'Literal', not: 'NOT', clause: 'Clause · OR of literals', cnf: 'CNF · AND of clauses' }
export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame(`${text(80, 8, WORDS.proposition, 'fm-prop-label se-mid se-muted', TYPE.lead)}
    ${['A', 'B', 'C'].map((s, i) => `<g class="fm-token fm-${s}"><circle cx="${32 + i * 48}" cy="23" r="7" fill="var(--pm-color-sunk)"/>${text(32 + i * 48, 25, s, 'se-mid se-symbolic', TYPE.big)}</g>`).join('')}
    <g class="fm-literal">${text(80, 44, WORDS.literal, 'se-mid', TYPE.lead)}${text(63, 57, 'A', 'se-symbolic', TYPE.big)}${text(85, 57, '¬A', 'se-symbolic', TYPE.big)}${edge('M67 53H80')}${text(75, 65, WORDS.not, 'se-mid se-muted', TYPE.small)}</g>
    <g class="fm-first-punctuation">${text(21, 42, '(', '', TYPE.big)}${text(38, 42, '∨', '', TYPE.lead)}${text(43, 42, '¬', '', TYPE.lead)}${text(58, 42, '∨', '', TYPE.lead)}${text(65, 42, '¬', '', TYPE.lead)}${text(77, 42, ')', '', TYPE.big)}</g>
    <g class="fm-clause-label">${text(52, 58, WORDS.clause, 'se-mid se-muted', TYPE.body)}</g>
    <g class="fm-second">${text(86, 42, '∧', 'se-accent', TYPE.big)}${text(97, 42, '(¬D ∨ E ∨ F)', 'se-symbolic', TYPE.lead)}</g>
    <g class="fm-cnf-label">${edge('M21 49V52H155V49')}${text(87, 65, WORDS.cnf, 'se-mid se-bold', TYPE.lead)}</g>`, 'formulas')
  const q = (s: string) => root.querySelectorAll(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.fm-token,.fm-literal,.fm-first-punctuation,.fm-clause-label,.fm-second,.fm-cnf-label'), { opacity: 0 })
  tl.fromTo(q('.fm-token'), { opacity: 0, y: -4 }, { opacity: 1, y: 0, duration: .6, stagger: .12, immediateRender: false }, T(0, .08))
  tl.to(q('.fm-literal'), { opacity: 1, duration: .5 }, T(1, .17))
  tl.to(q('.fm-literal,.fm-prop-label'), { opacity: 0, duration: .3 }, T(2, .02))
  ;[['A', -4], ['B', -30], ['C', -56]].forEach(([s, x]) => tl.to(q(`.fm-${s}`), { x, y: 16, duration: .75, ease: 'power2.inOut' }, T(2, .18)))
  tl.to(q('.fm-token circle'), { opacity: 0, duration: .4 }, T(2, .18))
  tl.to(q('.fm-first-punctuation'), { opacity: 1, duration: .35 }, T(2, .43))
  tl.to(q('.fm-clause-label'), { opacity: 1, duration: .35 }, T(2, .58))
  tl.to(q('.fm-clause-label'), { opacity: 0, duration: .3 }, T(3, .04))
  tl.fromTo(q('.fm-second'), { x: 6 }, { x: 0, opacity: 1, duration: .65, immediateRender: false }, T(3, .20))
  tl.to(q('.fm-cnf-label'), { opacity: 1, duration: .4 }, T(3, .54))
  return tl
})
