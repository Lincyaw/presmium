import { gsapScene } from '@lincyaw/addon-motion/scene'
import { HTML } from './data.ts'
import { charRow, frame, ROLE, text, TYPE } from './kit.ts'

// The binary search of the SELECT line: the whole line, then each half on its own row.
// A new row is made by the kept half dropping from the whole line (a copy that leaves the original, so it is marked
// data-behind); the removed half then shows in muted grey.
const WORDS = { whole: 'whole', first: 'first half', second: 'second half', kept: 'kept', removed: 'removed', both: 'F needs both halves' }
const X = 6, SIZE = TYPE.lead
const Y = [22, 36, 50]
const VX = 121, KX = 128
const HALF = HTML.length / 2
const row = (r: number, kept: (i: number) => boolean) => `<g class="hv-row-${r}"><g class="hv-k hv-k-${r}"${r ? " data-behind" : ""}>${charRow(`hv-c${r}`, X, Y[r]!, HTML, SIZE, kept, 'k')}</g><g class="hv-r hv-r-${r}">${charRow(`hv-c${r}`, X, Y[r]!, HTML, SIZE, kept, 'r')}</g></g>`

export default gsapScene(({ root, gsap, at, durations }) => {
  root.innerHTML = frame(`
    <g class="hv-legend">${text(X, 8, WORDS.kept, TYPE.small, ROLE.accent, 'font-weight="600"')}${text(X + 10, 8, WORDS.removed, TYPE.small, ROLE.muted, 'opacity="0.6"')}</g>
    ${row(0, () => true)}${row(1, i => i < HALF)}${row(2, i => i >= HALF)}
    ${[WORDS.whole, WORDS.first, WORDS.second].map((w, r) => `<g class="hv-name hv-name-${r}">${text(KX, Y[r]! - 0.6, w, TYPE.small, ROLE.muted)}</g>`).join('')}
    <g class="hv-v hv-f0">${text(VX, Y[0]!, 'F', TYPE.lead, ROLE.failure, 'text-anchor="middle" font-weight="600"')}</g>
    ${[1, 2].map(r => `<g class="hv-v hv-q${r}">${text(VX, Y[r]!, '?', TYPE.lead, ROLE.muted, 'text-anchor="middle" font-weight="600"')}</g><g class="hv-v hv-p${r}">${text(VX, Y[r]!, 'P', TYPE.lead, ROLE.pass, 'text-anchor="middle" font-weight="600"')}</g>`).join('')}
    <g class="hv-both">${text(X, 66, WORDS.both, TYPE.lead, ROLE.accent, 'font-weight="600"')}</g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, s: number) => at(k) / 1000 + s
  const tl = gsap.timeline()
  gsap.set(q('.hv-legend, .hv-r, .hv-name-1, .hv-name-2, .hv-v, .hv-both'), { opacity: 0 })
  for (const r of [1, 2]) gsap.set(q(`.hv-k-${r}`), { opacity: 0, y: Y[0]! - Y[r]! })
  tl.to(q('.hv-f0'), { opacity: 1, duration: 0.3 }, T(0, 0.6))
  // Question: each half drops from the whole line; the half it lacks appears muted; its verdict is still open.
  const half = (r: number, s: number) => {
    tl.to(q(`.hv-name-${r}`), { opacity: 1, duration: 0.3 }, T(1, s))
    tl.set(q(`.hv-k-${r}`), { opacity: 1 }, T(1, s))
    tl.to(q(`.hv-k-${r}`), { y: 0, duration: 0.8, ease: 'power2.inOut' }, T(1, s))
    tl.to(q(`.hv-r-${r}`), { opacity: 1, duration: 0.35 }, T(1, s + 0.85))
    tl.to(q(`.hv-q${r}`), { opacity: 1, duration: 0.3 }, T(1, s + 1.2))
  }
  tl.to(q('.hv-legend'), { opacity: 1, duration: 0.3 }, T(1, 0.2))
  half(1, 0.4)
  half(2, 2.2)
  for (const [r, s] of [[1, 0.3], [2, 1.0]] as const) {
    tl.to(q(`.hv-q${r}`), { opacity: 0, duration: 0.2 }, T(2, s))
    tl.to(q(`.hv-p${r}`), { opacity: 1, duration: 0.3 }, T(2, s + 0.2))
  }
  tl.to(q('.hv-both'), { opacity: 1, duration: 0.4 }, T(2, 1.9))
  return tl
})
