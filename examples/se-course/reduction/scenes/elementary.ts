import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, arrow, frame, rect, text } from './kit.ts'
import { BASELINE, INSERTION, INSERT_AT } from './data.ts'

const WORDS = { source: 'Reduction.pdf · pp.32–33', before: 'r1', after: 'δ′(r1)', gap: 'Position 10', first: 'δ₁: insert M at 10', second: 'δ₂: insert E at 11', all: 'δ₁, δ₂, …, δ₁₀', composed: '10 elementary changes → one edit δ′', pending: 'Characters to insert' }
const DX = 2.04, LEFT = 7
const trayX = (index: number) => 16 + index * 12
const mono = 'font-family="var(--pm-font-mono)" xml:space="preserve"'
export default gsapScene(({ root, gsap, at, durations }) => {
  const base = [...BASELINE].map((ch, i) => `<g class="el-base el-base-${i}">${text(LEFT + i * DX, 27, ch, TYPE.body, ROLE.ink, mono)}</g>`).join('')
  const chars = [...INSERTION].map((ch, i) => `<g class="el-char el-char-${i}">${rect(12 + i * 12, 52, 10, 10, ROLE.soft, ROLE.accent)}${text(trayX(i), 58.8, ch === ' ' ? '␠' : ch, TYPE.body, ROLE.accent, mono)}</g>`).join('')
  root.innerHTML = frame(`
    <g class="el-before">${text(7, 8, WORDS.before, TYPE.small, ROLE.muted)}</g>
    <g class="el-after">${text(7, 8, WORDS.after, TYPE.small, ROLE.muted)}</g>
    ${base}
    <g class="el-gap"><path d="M${LEFT + INSERT_AT * DX - 0.8} 17V33" stroke="${ROLE.accent}" stroke-width="0.55"/>${text(LEFT + INSERT_AT * DX, 15, WORDS.gap, TYPE.small, ROLE.accent)}</g>
    <g class="el-pending">${text(7, 46, WORDS.pending, TYPE.small, ROLE.muted)}</g>${chars}
    <g class="el-step1">${text(98, 18, WORDS.first, TYPE.body, ROLE.accent)}</g>
    <g class="el-step2">${text(98, 18, WORDS.second, TYPE.body, ROLE.accent)}</g>
    <g class="el-composed">${text(80, 46, WORDS.all, TYPE.lead, ROLE.accent, 'text-anchor="middle"')}${text(80, 59, WORDS.composed, TYPE.body, ROLE.ink, 'text-anchor="middle"')}</g>
    ${text(7, 74, WORDS.source, TYPE.small, ROLE.muted)}
  `)
  const q = (s: string) => root.querySelectorAll<SVGElement>(s)
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f = 0.16) => Math.min(0.8, durations[k]! * f / 1000)
  const tl = gsap.timeline()
  gsap.set(q('.el-after,.el-step1,.el-step2,.el-composed'), { opacity: 0 })
  // Each inserted glyph is the same object that began in the pending tray. Its card is removed on arrival.
  const insert = (index: number, k: number, f: number) => {
    const finalX = LEFT + (INSERT_AT + index) * DX
    const originalX = trayX(index)
    tl.to(q(`.el-char-${index}`), { x: finalX - originalX, y: -31.8, duration: D(k, 0.23), ease: 'power2.inOut' }, T(k, f))
    tl.to(q(`.el-char-${index} rect`), { opacity: 0, duration: D(k, 0.08) }, T(k, f + 0.04))
  }
  for (let i = INSERT_AT; i < BASELINE.length; i++) tl.to(q(`.el-base-${i}`), { x: DX, duration: D(1, 0.2), ease: 'power2.inOut' }, T(1, 0.12))
  tl.to(q('.el-gap'), { opacity: 0, duration: D(1, 0.08) }, T(1, 0.04))
  tl.to(q('.el-step1'), { opacity: 1, duration: D(1, 0.1) }, T(1, 0.10))
  insert(0, 1, 0.33)
  tl.to(q('.el-step1'), { opacity: 0, duration: D(2, 0.08) }, T(2, 0.03))
  tl.to(q('.el-step2'), { opacity: 1, duration: D(2, 0.1) }, T(2, 0.12))
  for (let i = INSERT_AT; i < BASELINE.length; i++) tl.to(q(`.el-base-${i}`), { x: DX * 2, duration: D(2, 0.2), ease: 'power2.inOut' }, T(2, 0.15))
  insert(1, 2, 0.35)
  tl.to(q('.el-step2,.el-pending'), { opacity: 0, duration: D(3, 0.08) }, T(3, 0.03))
  for (let i = INSERT_AT; i < BASELINE.length; i++) tl.to(q(`.el-base-${i}`), { x: DX * 10, duration: D(3, 0.18), ease: 'power2.inOut' }, T(3, 0.10))
  // Compact the remaining glyphs below the code, then insert the row vertically.
  // Keeping the horizontal and vertical legs separate avoids crossing the suffix.
  for (let i = 2; i < 10; i++) {
    const selector = `.el-char-${i}`
    tl.to(q(`${selector} rect`), { opacity: 0, duration: 0.18 }, T(3, 0.02))
    tl.to(q(selector), { x: LEFT + (INSERT_AT + i) * DX - trayX(i), duration: 0.65, ease: 'power2.inOut' }, T(3, 0.12))
    tl.to(q(selector), { y: -31.8, duration: 0.8, ease: 'power2.inOut' }, T(3, 0.35))
  }
  tl.to(q('.el-before'), { opacity: 0, duration: D(3, 0.06) }, T(3, 0.59))
  tl.to(q('.el-after,.el-composed'), { opacity: 1, duration: D(3, 0.12) }, T(3, 0.62))
  return tl
})
