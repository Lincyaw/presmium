import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, arrow, frame, rect, text } from './kit.ts'

const WORDS = { baseline: 'rP', changes: 'c ⊆ cF', apply: 'apply c', candidate: '(δ₁ ∘ … ∘ δₙ)(rP)', test: 'test(c)', pass: 'P · passes', fail: 'F · same failure as rF', unresolved: '? · unresolved', target: 'test(c) = F iff (δ₁ ∘ … ∘ δₙ)(rP) is a failing input', signature: 'test: Powerset(cF) → {P, F, ?}' }
export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame(`
    ${text(7, 8, WORDS.changes, TYPE.small, ROLE.muted)}
    <g class="or-delta or-delta-0">${rect(7, 13, 12, 9, ROLE.soft, ROLE.accent)}${text(13, 19, 'δ₁', TYPE.body, ROLE.accent, 'text-anchor="middle"')}</g>
    <g class="or-delta or-delta-1">${rect(22, 13, 12, 9, ROLE.soft, ROLE.accent)}${text(28, 19, 'δ₂', TYPE.body, ROLE.accent, 'text-anchor="middle"')}</g>
    <g class="or-delta or-delta-2">${rect(37, 13, 12, 9, ROLE.soft, ROLE.accent)}${text(43, 19, 'δₙ', TYPE.body, ROLE.accent, 'text-anchor="middle"')}</g>
    ${rect(7, 32, 27, 13)}${text(20.5, 40.5, WORDS.baseline, TYPE.lead, ROLE.pass, 'text-anchor="middle"')}
    <g class="or-apply">${arrow(37, 38.5, 56, 38.5, ROLE.accent)}${text(46, 31, WORDS.apply, TYPE.small, ROLE.accent, 'text-anchor="middle"')}</g>
    <g class="or-candidate">${rect(59, 29, 42, 19, ROLE.soft, ROLE.accent)}${text(80, 40.5, WORDS.candidate, TYPE.body, ROLE.ink, 'text-anchor="middle"')}</g>
    <g class="or-test">${text(104, 26, WORDS.signature, TYPE.small, ROLE.muted)}${arrow(104, 38.5, 120, 38.5)}${rect(123, 31, 30, 15)}<g class="or-test-label">${text(138, 40.5, WORDS.test, TYPE.lead, ROLE.ink, 'text-anchor="middle"')}</g></g>
    <g class="or-results">
      <g class="or-res-p">${text(7, 60, WORDS.pass, TYPE.body, ROLE.pass)}</g>
      <g class="or-res-f">${text(56, 60, WORDS.fail, TYPE.body, ROLE.failure, 'font-weight="600"')}</g>
      <g class="or-res-q">${text(118, 60, WORDS.unresolved, TYPE.body, ROLE.muted)}</g>
    </g>
    <circle class="or-token" cx="104" cy="38.5" r="1.5" fill="${ROLE.accent}"/>
    <g class="or-verdict">${rect(123, 31, 30, 15, ROLE.surface, ROLE.failure)}${text(138, 41, 'F', TYPE.big, ROLE.failure, 'text-anchor="middle"')}</g>
    <g class="or-target">${text(80, 71, WORDS.target, TYPE.body, ROLE.ink, 'text-anchor="middle"')}</g>
  `)
  const q = (s: string) => root.querySelectorAll<SVGElement>(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f = 0.18) => Math.min(0.85, durations[k]! * f / 1000)
  const tl = gsap.timeline()
  gsap.set(q('.or-apply,.or-candidate,.or-test,.or-results,.or-token,.or-verdict,.or-target'), { opacity: 0 })
  tl.to(q('.or-apply'), { opacity: 1, duration: D(0, 0.1) }, T(0, 0.07))
  tl.to(q('.or-delta-0'), { x: 62, y: 15, opacity: 0, duration: D(0, 0.23), ease: 'power2.inOut' }, T(0, 0.15))
  tl.to(q('.or-delta-1'), { x: 47, y: 15, opacity: 0, duration: D(0, 0.23), ease: 'power2.inOut' }, T(0, 0.24))
  tl.to(q('.or-delta-2'), { x: 32, y: 15, opacity: 0, duration: D(0, 0.23), ease: 'power2.inOut' }, T(0, 0.33))
  tl.to(q('.or-candidate'), { opacity: 1, duration: D(0, 0.13) }, T(0, 0.56))
  tl.to(q('.or-test'), { opacity: 1, duration: D(1, 0.2) }, T(1, 0.12))
  tl.to(q('.or-results'), { opacity: 1, duration: D(1, 0.18) }, T(1, 0.39))
  tl.to(q('.or-res-p, .or-res-q'), { opacity: 0.3, duration: D(2, 0.08) }, T(2, 0.04))
  tl.to(q('.or-token'), { opacity: 1, duration: 0.1 }, T(2, 0.16))
  tl.to(q('.or-token'), { x: 16, duration: 0.6, ease: 'power2.inOut' }, T(2, 0.17))
  tl.to(q('.or-token'), { opacity: 0, duration: 0.1 }, T(2, 0.34))
  tl.to(q('.or-test-label'), { opacity: 0, duration: 0.15 }, T(2, 0.36))
  tl.to(q('.or-verdict'), { opacity: 1, duration: D(2, 0.12) }, T(2, 0.42))
  tl.to(q('.or-target'), { opacity: 1, duration: D(2, 0.1) }, T(2, 0.6))
  return tl
})
