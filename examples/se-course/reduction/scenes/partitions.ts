import { gsapScene } from '@lincyaw/addon-motion/scene'
import { block, frame, ROLE, text, TYPE } from './kit.ts'

// Two ways to cut the change set: few large changes (two halves) or more, smaller changes (eight parts).
// A solid block is applied, a grey block is left out. Each row is one test.
const L = 30, SPAN = 94, H = 7, NX = 128
const large = (y: number, on: number) => [0, 1].map(i => block(L + i * (SPAN / 2 + 1), y, SPAN / 2 - 1, H, `Δ${'₁₂'[i]}`, i === on, TYPE.body)).join('')
const small = (y: number, on: (i: number) => boolean) => Array.from({ length: 8 }, (_, i) => block(L + i * (SPAN / 8 + 0.2), y, SPAN / 8 - 1.4, H, `Δ${'₁₂₃₄₅₆₇₈'[i]}`, on(i), TYPE.small)).join('')
const ROW = { a: 12, b: 21, c: 46, d: 55 }

export default gsapScene(({ root, gsap, at }) => {
  root.innerHTML = frame(`
    <g class="pt-large">${text(6, 7, 'Few, large changes', TYPE.body)}${text(6, ROW.a + 5.3, 'n = 2', TYPE.body, ROLE.accent)}
      <g class="pt-a">${large(ROW.a, 0)}${text(NX, ROW.a + 5, 'subset Δ₁', TYPE.small, ROLE.ink)}</g>
      <g class="pt-b">${large(ROW.b, 1)}${text(NX, ROW.b + 5, 'subset Δ₂', TYPE.small, ROLE.ink)}</g></g>
    <g class="pt-large-tag">${text(52, 7, 'start with these two', TYPE.body, ROLE.accent)}</g>
    <path class="pt-rule" d="M6 33.5H154" stroke="${ROLE.line}" stroke-width="0.25"/>
    <g class="pt-small">${text(6, 41, 'More, smaller changes', TYPE.body)}${text(6, ROW.c + 5.3, 'n = 8', TYPE.body, ROLE.accent)}</g>
    <g class="pt-c">${small(ROW.c, i => i === 0)}${text(NX, ROW.c + 5, 'subset Δ₁', TYPE.small, ROLE.ink)}</g>
    <g class="pt-d">${small(ROW.d, i => i !== 0)}${text(NX, ROW.d + 5, 'complement ∇₁', TYPE.small, ROLE.ink)}</g>
    <g class="pt-formula">${text(L, 70, '∇ᵢ = c − Δᵢ', TYPE.body, ROLE.ink)}${text(NX, 70, '… many more', TYPE.small, ROLE.muted)}</g>
    <g class="pt-small-tag">${text(57, 41, 'No F in each round: n = 2 → 4 → 8', TYPE.body, ROLE.accent)}</g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, s: number) => at(k) / 1000 + s
  const tl = gsap.timeline()
  gsap.set(q('.pt-a, .pt-b, .pt-small, .pt-c, .pt-d, .pt-formula, .pt-large-tag, .pt-small-tag, .pt-rule'), { opacity: 0 })
  gsap.set(q('.pt-a, .pt-b, .pt-c, .pt-d'), { y: -3 })
  const show = (cls: string, k: number, s: number) => tl.to(q(cls), { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, T(k, s))
  show('.pt-a', 0, 0.4)
  show('.pt-b', 0, 1.6)
  tl.to(q('.pt-rule'), { opacity: 1, duration: 0.3 }, T(1, 0.1))
  tl.to(q('.pt-small'), { opacity: 1, duration: 0.4 }, T(1, 0.3))
  show('.pt-c', 1, 0.9)
  show('.pt-d', 2, 0.3)
  tl.to(q('.pt-formula'), { opacity: 1, duration: 0.4 }, T(2, 1.3))
  tl.to(q('.pt-large-tag'), { opacity: 1, duration: 0.4 }, T(3, 0.3))
  tl.to(q('.pt-small-tag'), { opacity: 1, duration: 0.4 }, T(3, 1.4))
  return tl
})
