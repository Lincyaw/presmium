import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, block, frame, ROLE, text, TYPE } from './kit.ts'

// The three outcomes of one round with n = 4, one row each. Left: the test that decides (solid = applied).
// Right: the next round's test set, cut into its new number of parts. The part that fails moves over (cause),
// then its new cut and the rule appear (effect).
const WORDS = {
  head: 'Split failing Δ into n parts. Test parts first, then complements.',
  a: 'Some Δᵢ fails', b: 'Some ∇ᵢ fails', c: 'No smaller F found',
  ra: 'Δ ← Δᵢ, n ← 2', rb: 'Δ ← ∇ᵢ, n ← max(2, n − 1)', rc: 'n ← min(2n, |Δ|)',
  done: 'At n = |Δ|, every single deletion was tested. None reproduced F → 1-minimal',
}
const Y = [12, 31, 50], H = 7
const LX = 50, BW = 7.4, GAP = 0.8, RX = 106
const lx = (i: number) => LX + i * (BW + GAP)
// The next test set: `count` parts filling the same width as the kept blocks.
const parts = (x: number, y: number, width: number, count: number) => {
  const w = (width - (count - 1) * GAP) / count
  return Array.from({ length: count }, (_, i) => block(x + i * (w + GAP), y, w, H, '', true)).join('')
}
const row = (r: number, on: (i: number) => boolean, verdict: string, tone: string) => `<g class="ct-row ct-row-${r}">
  ${text(6, Y[r]! + 5.4, 'abc'[r]!, TYPE.lead, ROLE.accent, 'font-weight="600"')}${text(12, Y[r]! + 5.2, [WORDS.a, WORDS.b, WORDS.c][r]!, TYPE.body)}
  ${Array.from({ length: 4 }, (_, i) => block(lx(i), Y[r]!, BW, H, `Δ${'₁₂₃₄'[i]}`, on(i), TYPE.small)).join('')}
  ${text(lx(4) + 1.5, Y[r]! + 5.4, verdict, TYPE.lead, tone, 'font-weight="600"')}</g>`

export default gsapScene(({ root, gsap, at }) => {
  const kept = { a: [1], b: [0, 2, 3] }
  root.innerHTML = frame(`
    ${text(6, 5.5, WORDS.head, TYPE.body, ROLE.muted)}
    ${row(0, i => kept.a.includes(i), 'F', ROLE.failure)}
    ${row(1, i => kept.b.includes(i), 'F', ROLE.failure)}
    ${row(2, () => true, 'Δ', ROLE.muted)}
    ${[0, 1, 2].map(r => `<g class="ct-arrow-${r}">${arrow(lx(4) + (r === 2 ? 12 : 6), Y[r]! + 3.5, RX - 2, Y[r]! + 3.5)}</g>`).join('')}
    <g class="ct-move-a" data-behind>${block(lx(1), Y[0]!, BW, H, 'Δ₂', true)}</g>
    <g class="ct-next-a">${parts(RX, Y[0]!, BW * 2, 2)}${text(RX, Y[0]! + 13, WORDS.ra, TYPE.body, ROLE.accent)}</g>
    <g class="ct-move-b" data-behind>${[0, 2, 3].map(i => block(lx(i), Y[1]!, BW, H, `Δ${'₁₂₃₄'[i]}`, true)).join('')}</g>
    <g class="ct-next-b">${parts(RX, Y[1]!, BW * 4, 3)}${text(RX, Y[1]! + 13, WORDS.rb, TYPE.body, ROLE.accent)}</g>
    <g class="ct-next-c">${parts(RX, Y[2]!, BW * 4 + GAP * 3, 8)}${text(RX, Y[2]! + 13, WORDS.rc, TYPE.body, ROLE.accent)}</g>
    <g class="ct-done">${text(12, 72, WORDS.done, TYPE.body, ROLE.accent, 'font-weight="600"')}</g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, s: number) => at(k) / 1000 + s
  const tl = gsap.timeline()
  gsap.set(q('.ct-row, [class^="ct-arrow"], [class^="ct-move"], [class^="ct-next"], .ct-done'), { opacity: 0 })
  for (const r of [0, 1, 2]) {
    tl.to(q(`.ct-row-${r}`), { opacity: 1, duration: 0.45 }, T(r, 0.2))
    tl.to(q(`.ct-arrow-${r}`), { opacity: 1, duration: 0.3 }, T(r, 1.0))
  }
  // a: the failing subset moves over and becomes the whole test set, cut in two.
  tl.set(q('.ct-move-a'), { opacity: 1 }, T(0, 1.2))
  tl.to(q('.ct-move-a'), { x: RX - lx(1), duration: 0.8, ease: 'power2.inOut' }, T(0, 1.2))
  tl.to(q('.ct-move-a'), { opacity: 0, duration: 0.2 }, T(0, 2.0))
  tl.to(q('.ct-next-a'), { opacity: 1, duration: 0.35 }, T(0, 2.0))
  // b: the failing complement moves over and is cut into one part fewer.
  tl.set(q('.ct-move-b'), { opacity: 1 }, T(1, 1.2))
  tl.to(q('.ct-move-b'), { x: RX - LX, duration: 0.8, ease: 'power2.inOut' }, T(1, 1.2))
  tl.to(q('.ct-move-b'), { opacity: 0, duration: 0.2 }, T(1, 2.0))
  tl.to(q('.ct-next-b'), { opacity: 1, duration: 0.35 }, T(1, 2.0))
  // c: nothing fails, so the same set is cut twice as fine.
  tl.to(q('.ct-next-c'), { opacity: 1, duration: 0.45 }, T(2, 1.3))
  tl.to(q('.ct-done'), { opacity: 1, duration: 0.45 }, T(3, 0.3))
  return tl
})
