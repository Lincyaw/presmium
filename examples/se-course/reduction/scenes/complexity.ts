import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, rect, ROLE, text, TYPE } from './kit.ts'

// Three columns, one per step, kept side by side so the last frame compares them.
// One necessary and sufficient trigger: the kept part halves each round. Worst case: one element removed per pass.
// Global minimum: every subset of four changes.
const COL = [4, 57, 110]
const ROW = (i: number) => 15 + i * 8.6
export default gsapScene(({ root, gsap, at }) => {
  const halving = [16, 8, 4, 2, 1].map((n, i) => `<g class="cx-bar cx-bar-${i}">${text(COL[0]! + 4, ROW(i) + 4.3, String(n), TYPE.small, ROLE.muted, 'text-anchor="end"')}
    <rect x="${COL[0]! + 6}" y="${ROW(i)}" width="${40 / 2 ** i}" height="5.4" rx="0.8" fill="${ROLE.accent}"/></g>`).join('')
  const stairs = Array.from({ length: 5 }, (_, i) => `<g class="cx-step cx-step-${i}">${Array.from({ length: 5 - i }, (_, j) => `<rect x="${COL[1]! + j * 6.6}" y="${ROW(i)}" width="5.6" height="5.4" rx="0.8" fill="${ROLE.accent}"/>`).join('')}
    ${text(COL[1]! + 35, ROW(i) + 4.3, i === 4 ? '…' : i === 0 ? 'N' : `N − ${i}`, TYPE.small, ROLE.ink)}</g>`).join('')
  const subsets = Array.from({ length: 16 }, (_, i) => `<g class="cx-sub cx-sub-${i}">${rect(COL[2]! + (i % 4) * 11.6, ROW(Math.floor(i / 4)), 10.6, 6.4, ROLE.soft, ROLE.accent)}
    ${text(COL[2]! + (i % 4) * 11.6 + 5.3, ROW(Math.floor(i / 4)) + 4.4, i.toString(2).padStart(4, '0'), TYPE.small, ROLE.ink, 'text-anchor="middle"')}</g>`).join('')
  const column = (k: number, head: string, body: string, note: string, big: string) => `<g class="cx-col cx-col-${k}">${text(COL[k]!, 7, head, TYPE.body, ROLE.ink, 'font-weight="600"')}${body}
    ${text(COL[k]!, 62, note, TYPE.small, ROLE.muted)}<g class="cx-big cx-big-${k}">${text(COL[k]!, 72, big, TYPE.lead, ROLE.accent, 'font-weight="600"')}</g></g>`
  root.innerHTML = frame(`
    ${column(0, 'One trigger b', halving, 'F exactly when b is present', 'O(log N)')}
    ${column(1, 'Worst case', stairs, 'N + (N − 1) + (N − 2) + …', 'O(N²)')}
    ${column(2, 'Global minimum', subsets, '2⁴ = 16 subsets', 'exponential')}
    <path class="cx-rule-1" d="M${COL[1]! - 3} 3V74" stroke="${ROLE.line}" stroke-width="0.25"/><path class="cx-rule-2" d="M${COL[2]! - 3} 3V74" stroke="${ROLE.line}" stroke-width="0.25"/>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, s: number) => at(k) / 1000 + s
  const tl = gsap.timeline()
  gsap.set(q('.cx-col-1, .cx-col-2, .cx-rule-1, .cx-rule-2, .cx-big, .cx-bar, .cx-step, .cx-sub'), { opacity: 0 })
  gsap.set(q('.cx-bar-0'), { opacity: 1 })
  for (let i = 1; i < 5; i++) {
    gsap.set(q(`.cx-bar-${i}`), { y: -8.6 })
    tl.to(q(`.cx-bar-${i}`), { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out' }, T(0, 0.3 + (i - 1) * 0.5))
  }
  tl.to(q('.cx-big-0'), { opacity: 1, duration: 0.4 }, T(0, 2.4))
  tl.to(q('.cx-rule-1'), { opacity: 1, duration: 0.3 }, T(1, 0.1))
  tl.to(q('.cx-col-1'), { opacity: 1, duration: 0.3 }, T(1, 0.1))
  for (let i = 0; i < 5; i++) tl.to(q(`.cx-step-${i}`), { opacity: 1, duration: 0.35 }, T(1, 0.4 + i * 0.4))
  tl.to(q('.cx-big-1'), { opacity: 1, duration: 0.4 }, T(1, 2.6))
  tl.to(q('.cx-rule-2'), { opacity: 1, duration: 0.3 }, T(2, 0.1))
  tl.to(q('.cx-col-2'), { opacity: 1, duration: 0.3 }, T(2, 0.1))
  for (let i = 0; i < 16; i++) tl.to(q(`.cx-sub-${i}`), { opacity: 1, duration: 0.25 }, T(2, 0.4 + i * 0.1))
  tl.to(q('.cx-big-2'), { opacity: 1, duration: 0.4 }, T(2, 2.4))
  return tl
})
