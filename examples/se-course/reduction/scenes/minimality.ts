import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, arrow, frame, rect, text } from './kit.ts'

const WORDS = { oracle: 'F iff {a,b} ⊆ c or {c,d,e} ⊆ c', global: 'Goal: smallest failing subset', neighbors: 'test(c − {δᵢ}) for each δᵢ ∈ c', local: '1-minimal: every test(c − {δᵢ}) ≠ F', comparison: 'Smaller failing subset', three: '3 changes', two: '2 changes', globalMin: 'Global minimum', oneMin: '1-minimal' }
const names = ['a', 'b', 'c', 'd', 'e']
const X = [16, 41, 66, 91, 116]
const cell = (name: string, x: number, y: number, cls = '', fill = ROLE.soft) => `<g class="${cls}">${rect(x, y, 17, 12, fill, ROLE.accent)}${text(x + 8.5, y + 8, name, TYPE.lead, ROLE.accent, 'text-anchor="middle"')}</g>`
export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame(`
    <g class="mn-oracle">${text(80, 7, WORDS.oracle, TYPE.body, ROLE.muted, 'text-anchor="middle"')}</g>
    <g class="mn-goal">${text(80, 19, WORDS.global, TYPE.lead, ROLE.ink, 'text-anchor="middle"')}</g>
    <g class="mn-goal-def">${text(80, 53, 'global minimum c: |c′| < |c| ⇒ test(c′) ≠ F', TYPE.body, ROLE.ink, 'text-anchor="middle"')}${text(80, 61, 'may need an exponential number of tests', TYPE.body, ROLE.muted, 'text-anchor="middle"')}</g>
    <g class="mn-main">${names.map((n, i) => cell(n, X[i]!, 27, `mn-cell mn-cell-${n}`)).join('')}<g class="mn-reference-f">${text(146, 35, 'F', TYPE.lead, ROLE.failure)}</g></g>
    <g class="mn-neighbor-title">${text(80, 18, WORDS.neighbors, TYPE.body, ROLE.ink, 'text-anchor="middle"')}</g>
    <g class="mn-neighbors">${[['d', 'e'], ['c', 'e'], ['c', 'd']].map((pair, r) => `<g class="mn-neighbor-${r}">${text(8, 51 + r * 7, `−${['c', 'd', 'e'][r]}`, TYPE.small, ROLE.muted)}${text(34, 51 + r * 7, `{${pair.join(',')}}`, TYPE.body, ROLE.accent)}${arrow(57, 50 + r * 7, 72, 50 + r * 7)}<g class="mn-result mn-result-${r}">${text(80, 51 + r * 7, 'P', TYPE.body, ROLE.pass)}</g></g>`).join('')}</g>
    <g class="mn-local">${text(80, 18, WORDS.local, TYPE.body, ROLE.ink, 'text-anchor="middle"')}</g>
    <g class="mn-compare">${text(80, 18, WORDS.comparison, TYPE.body, ROLE.ink, 'text-anchor="middle"')}${cell('a', 22, 49)}${cell('b', 44, 49)}${text(73, 57, 'F', TYPE.lead, ROLE.failure)}${text(43, 66, WORDS.two, TYPE.body, ROLE.ink, 'text-anchor="middle"')}${text(111, 66, WORDS.three, TYPE.body, ROLE.ink, 'text-anchor="middle"')}</g>
    <g class="mn-smaller-note">${text(43, 43, WORDS.globalMin, TYPE.small, ROLE.accent, 'text-anchor="middle"')}${text(111, 43, WORDS.oneMin, TYPE.small, ROLE.accent, 'text-anchor="middle"')}</g>
  `)
  const q = (s: string) => root.querySelectorAll<SVGElement>(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f = 0.17) => Math.min(0.8, durations[k]! * f / 1000)
  const tl = gsap.timeline()
  gsap.set(q('.mn-main,.mn-goal-def,.mn-oracle,.mn-neighbor-title,.mn-neighbors,.mn-result,.mn-local,.mn-compare,.mn-smaller-note'), { opacity: 0 })
  tl.to(q('.mn-oracle'), { opacity: 1, duration: D(0, 0.1) }, T(0, 0.04))
  tl.to(q('.mn-main'), { opacity: 1, duration: D(0, 0.23) }, T(0, 0.18))
  tl.to(q('.mn-goal-def'), { opacity: 1, duration: D(0, 0.15) }, T(0, 0.5))
  tl.to(q('.mn-goal, .mn-goal-def'), { opacity: 0, duration: D(1, 0.08) }, T(1, 0.03))
  tl.to(q('.mn-neighbor-title'), { opacity: 1, duration: D(1, 0.1) }, T(1, 0.12))
  tl.to(q('.mn-cell-a,.mn-cell-b'), { y: 18, opacity: 0, duration: D(1, 0.23), ease: 'power2.inOut' }, T(1, 0.20))
  tl.to(q('.mn-neighbors'), { opacity: 1, duration: D(1, 0.13) }, T(1, 0.53))
  // Three one-deletion tests: the retained set remains the reference above its neighborhood.
  for (let i = 0; i < 3; i++) {
    tl.to(q('.mn-reference-f'), { opacity: 0, duration: D(2, 0.04) }, T(2, 0.06 + i * 0.19))
    tl.to(q(`.mn-cell-${['c', 'd', 'e'][i]}`), { y: 6, opacity: 0.3, duration: D(2, 0.10), ease: 'power1.inOut' }, T(2, 0.08 + i * 0.19))
    tl.to(q(`.mn-result-${i}`), { opacity: 1, duration: D(2, 0.06) }, T(2, 0.18 + i * 0.19))
    tl.to(q(`.mn-cell-${['c', 'd', 'e'][i]}`), { y: 0, opacity: 1, duration: D(2, 0.07), ease: 'power1.inOut' }, T(2, 0.24 + i * 0.19))
    tl.to(q('.mn-reference-f'), { opacity: 1, duration: D(2, 0.04) }, T(2, 0.31 + i * 0.19))
  }
  tl.to(q('.mn-neighbor-title'), { opacity: 0, duration: D(2, 0.06) }, T(2, 0.72))
  tl.to(q('.mn-local'), { opacity: 1, duration: D(2, 0.08) }, T(2, 0.78))
  tl.to(q('.mn-neighbors,.mn-local'), { opacity: 0, duration: D(3, 0.12) }, T(3, 0.03))
  // Carry c,d,e into the right comparison. Their identity and order are unchanged.
  for (const [i, name] of ['c', 'd', 'e'].entries()) tl.to(q(`.mn-cell-${name}`), { x: 88 + i * 17 - X[i + 2]!, y: 22, duration: D(3, 0.22), ease: 'power2.inOut' }, T(3, 0.18))
  tl.to(q('.mn-reference-f'), { x: -3, y: 22, duration: D(3, 0.22), ease: 'power2.inOut' }, T(3, 0.18))
  tl.to(q('.mn-compare'), { opacity: 1, duration: D(3, 0.15) }, T(3, 0.44))
  tl.to(q('.mn-smaller-note'), { opacity: 1, duration: D(3, 0.1) }, T(3, 0.66))
  return tl
})
