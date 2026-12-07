import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, ROLE, text, TYPE } from './kit.ts'

// Binary search over one input bar of sixteen parts. Every test is a new row: the kept half drops from the row it
// came from (cause), then the removed parts show as empty slots and the verdict appears (effect).
// The sequence of tests and verdicts is the original one: F, F, F, P (go back) F, P, P.
const ROWS = [
  { keep: [0, 16], from: -1, v: 'F', name: 'whole' },
  { keep: [0, 8], from: 0, v: 'F', name: 'first half' },
  { keep: [0, 4], from: 1, v: 'F', name: 'first quarter' },
  { keep: [0, 2], from: 2, v: 'P', name: 'first eighth' },
  { keep: [2, 4], from: 2, v: 'F', name: 'second eighth' },
  { keep: [2, 3], from: 4, v: 'P', name: 'its first half' },
  { keep: [3, 4], from: 4, v: 'P', name: 'its second half' },
] as const
const Y = (r: number) => 5 + r * 9.4
const X = (i: number) => 4 + i * 7.1
const W = 6.3, H = 7
const VX = 123, KX = 129

const cell = (i: number, y: number, kept: boolean) => `<rect x="${X(i)}" y="${y}" width="${W}" height="${H}" rx="1" fill="${kept ? ROLE.accent : ROLE.sunk}" stroke="${kept ? ROLE.accent : ROLE.line}" stroke-width="0.3"/>`

export default gsapScene(({ root, gsap, at }) => {
  const rows = ROWS.map((row, r) => {
    const [a, b] = row.keep
    const kept = Array.from({ length: b - a }, (_, j) => cell(a + j, Y(r), true)).join('')
    const ghost = Array.from({ length: 16 }, (_, i) => i).filter(i => i < a || i >= b).map(i => cell(i, Y(r), false)).join('')
    const tone = row.v === 'F' ? ROLE.failure : ROLE.pass
    return `<g class="bn-row bn-row-${r}">
      <g class="bn-ghost bn-ghost-${r}">${ghost}</g><g class="bn-kept bn-kept-${r}">${kept}</g>
      <g class="bn-name bn-name-${r}">${text(KX, Y(r) + 5.3, row.name, TYPE.small, ROLE.muted)}</g>
      <g class="bn-v bn-v-${r}">${text(VX, Y(r) + 5.8, row.v, TYPE.lead, tone, 'text-anchor="middle" font-weight="600"')}</g></g>`
  }).join('')
  root.innerHTML = frame(`${rows}
    <rect class="bn-mark" x="${X(2) - 1}" y="${Y(4) - 1}" width="${X(3) + W - X(2) + 2}" height="${H + 2}" rx="1.6" fill="none" stroke="${ROLE.accent}" stroke-width="0.6"/>
    <g class="bn-result">${text(KX, Y(4) + 5.3, 'Simplified input', TYPE.small, ROLE.accent, 'font-weight="600"')}</g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, s: number) => at(k) / 1000 + s
  const tl = gsap.timeline()
  gsap.set(q('.bn-ghost, .bn-name, .bn-v, .bn-mark, .bn-result'), { opacity: 0 })
  for (let r = 1; r < ROWS.length; r++) gsap.set(q(`.bn-kept-${r}`), { opacity: 0, y: Y(ROWS[r]!.from) - Y(r) })
  gsap.set(q('.bn-name-0'), { opacity: 1 })
  // One test: the kept part leaves the row it came from, the removed slots appear, then the verdict.
  const test = (r: number, k: number, s: number) => {
    tl.to(q(`.bn-name-${r}`), { opacity: 1, duration: 0.3 }, T(k, s))
    tl.set(q(`.bn-kept-${r}`), { opacity: 1 }, T(k, s))
    tl.to(q(`.bn-kept-${r}`), { y: 0, duration: 0.7, ease: 'power2.inOut' }, T(k, s))
    tl.to(q(`.bn-ghost-${r}`), { opacity: 1, duration: 0.35 }, T(k, s + 0.75))
    tl.to(q(`.bn-v-${r}`), { opacity: 1, duration: 0.3 }, T(k, s + 1.1))
  }
  tl.to(q('.bn-v-0'), { opacity: 1, duration: 0.3 }, T(0, 0.6))
  test(1, 1, 0.3)
  test(2, 2, 0.3)
  test(3, 3, 0.3)
  test(4, 3, 2.9)
  test(5, 4, 0.3)
  test(6, 4, 2.9)
  tl.to(q('.bn-row-0, .bn-row-1, .bn-row-2, .bn-row-3'), { opacity: 0.32, duration: 0.5 }, T(5, 0.2))
  tl.to(q('.bn-name-4'), { opacity: 0, duration: 0.25 }, T(5, 0.6))
  tl.to(q('.bn-mark'), { opacity: 1, duration: 0.4 }, T(5, 0.8))
  tl.to(q('.bn-result'), { opacity: 1, duration: 0.35 }, T(5, 1.0))
  return tl
})
