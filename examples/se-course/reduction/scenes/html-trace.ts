import { gsapScene } from '@lincyaw/addon-motion/scene'
import { HTML, MINIMIZED } from './data.ts'
import { charRow, frame, ROLE, text, TYPE } from './kit.ts'

// The delta-debugging trace of the SELECT line, one row per test, in the original order.
// Kept characters are accent, removed ones muted. Each row slides in, then its verdict appears.
const ROWS: { removed: [number, number][], v: 'F' | 'P', note?: string }[] = [
  { removed: [], v: 'F' },
  { removed: [[20, 40]], v: 'P' },
  { removed: [[0, 20]], v: 'P' },
  { removed: [[0, 10]], v: 'P' },
  { removed: [[10, 20]], v: 'F', note: 'smaller input' },
  { removed: [[10, 30]], v: 'F', note: 'smaller input' },
  { removed: [[10, 40]], v: 'P' },
]
const X = 6, SIZE = TYPE.lead, Y = (r: number) => 12.5 + r * 7.1
const VX = 117, NX = 123
const keptAt = (r: number) => (i: number) => !ROWS[r]!.removed.some(([a, b]) => i >= a && i < b)

export default gsapScene(({ root, gsap, at }) => {
  const rows = ROWS.map((row, r) => `<g class="ht-row ht-row-${r}">${charRow(`ht-c${r}`, X, Y(r), HTML, SIZE, keptAt(r))}</g>
    <g class="ht-v ht-v-${r}">${text(VX, Y(r) + 0.3, row.v, TYPE.lead, row.v === 'F' ? ROLE.failure : ROLE.pass, 'text-anchor="middle" font-weight="600"')}</g>
    ${row.note ? `<g class="ht-note ht-note-${r}">${text(NX, Y(r) - 0.2, row.note, TYPE.small, ROLE.accent)}</g>` : ''}`).join('')
  root.innerHTML = frame(`
    <g class="ht-legend">${text(X, 5, 'kept', TYPE.small, ROLE.accent, 'font-weight="600"')}${text(X + 10, 5, 'removed', TYPE.small, ROLE.muted, 'opacity="0.6"')}</g>
    ${rows}
    <path class="ht-rule" d="M${X} 59.5H154" stroke="${ROLE.line}" stroke-width="0.25"/>
    <g class="ht-result">${text(X, 71, MINIMIZED, TYPE.big, ROLE.accent, 'font-family="var(--pm-font-mono)" font-weight="600"')}
      ${text(VX, 70, 'F', TYPE.lead, ROLE.failure, 'text-anchor="middle" font-weight="600"')}
      ${text(56, 66, '40 → 8 characters', TYPE.body, ROLE.ink)}${text(56, 72, '48 tests', TYPE.body, ROLE.ink)}</g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, s: number) => at(k) / 1000 + s
  const tl = gsap.timeline()
  gsap.set(q('.ht-row, .ht-v, .ht-note, .ht-rule, .ht-result'), { opacity: 0 })
  gsap.set(q('.ht-row'), { y: -2 })
  const test = (r: number, k: number, s: number) => {
    tl.to(q(`.ht-row-${r}`), { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' }, T(k, s))
    tl.to(q(`.ht-v-${r}`), { opacity: 1, duration: 0.3 }, T(k, s + 0.75))
    if (ROWS[r]!.note) tl.to(q(`.ht-note-${r}`), { opacity: 1, duration: 0.3 }, T(k, s + 1.1))
  }
  // Recap: the whole line and its two halves, as on the page before.
  tl.to(q('.ht-legend'), { opacity: 1, duration: 0.3 }, T(0, 0.1))
  test(0, 0, 0.2)
  test(1, 0, 1.2)
  test(2, 0, 2.2)
  test(3, 1, 0.3)
  test(4, 2, 0.3)
  test(5, 3, 0.3)
  test(6, 3, 2.0)
  tl.to(q('.ht-row, .ht-v, .ht-note'), { opacity: 0.35, duration: 0.5 }, T(4, 0.2))
  tl.to(q('.ht-rule'), { opacity: 1, duration: 0.3 }, T(4, 0.6))
  tl.to(q('.ht-result'), { opacity: 1, duration: 0.5 }, T(4, 0.9))
  return tl
})
