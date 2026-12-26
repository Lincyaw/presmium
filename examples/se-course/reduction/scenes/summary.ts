import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, rect, ROLE, text, TYPE } from './kit.ts'

// Top: the reduction loop and where it stops. Bottom: what to take away, then the other tools.
// Every block has its own place; nothing is replaced in place, so no two texts ever share a spot.
const WORDS = {
  candidate: 'Candidate c', test: 'test(c)', keep: 'keep smaller c', refine: 'refine if possible', stop: 'No single deletion preserves F → 1-minimal',
  learned: 'Adapting delta debugging', lessons: ['Unit: line, character or edit', 'Action: File → Print', 'Target: the same browser crash'],
  tools: 'Other techniques and tools', toolList: ['Hierarchical Delta Debugging (HDD)', 'C-Reduce · C/C++', 'Perses · grammar-based', 'SMT formulas · SQL queries'],
}
const C = { x: 6, y: 10, w: 34, h: 12 }, TB = { x: 54, y: 10, w: 28, h: 12 }
export default gsapScene(({ root, gsap, at }) => {
  root.innerHTML = frame(`
    <g class="sm-loop">
      ${rect(C.x, C.y, C.w, C.h, ROLE.soft, ROLE.accent)}${text(C.x + C.w / 2, C.y + 7.6, WORDS.candidate, TYPE.body, ROLE.ink, 'text-anchor="middle"')}
      ${arrow(C.x + C.w + 1, 16, TB.x - 1, 16)}
      ${rect(TB.x, TB.y, TB.w, TB.h)}${text(TB.x + TB.w / 2, TB.y + 7.6, WORDS.test, TYPE.body, ROLE.ink, 'text-anchor="middle"')}
      <circle class="sm-chip" cx="${C.x + C.w + 1}" cy="16" r="1.4" fill="${ROLE.accent}"/>
      <g class="sm-f">${arrow(TB.x + TB.w + 1, 16, 92, 16, ROLE.failure)}${text(96, 17.6, 'F', TYPE.lead, ROLE.failure, 'text-anchor="middle" font-weight="600"')}
      ${text(102, 17.2, WORDS.keep, TYPE.body, ROLE.accent)}
      <path d="M120 12V5H23V${C.y - 1.4}" fill="none" stroke="${ROLE.accent}" stroke-width="0.45"/><path d="M-1.2 -2L0 0L1.2 -2" transform="translate(23 ${C.y - 0.6})" fill="none" stroke="${ROLE.accent}" stroke-width="0.45"/></g>
      <g class="sm-n">${arrow(68, TB.y + TB.h + 1, 68, 30)}${text(72, 29, 'No F this round', TYPE.small, ROLE.muted)}${text(72, 34, WORDS.refine, TYPE.small, ROLE.ink)}
      <path d="M66 31.5H23V${C.y + C.h + 1.4}" fill="none" stroke="${ROLE.muted}" stroke-width="0.45"/><path d="M-1.2 2L0 0L1.2 2" transform="translate(23 ${C.y + C.h + 0.6})" fill="none" stroke="${ROLE.muted}" stroke-width="0.45"/></g>
    </g>
    <g class="sm-stop">${rect(96, 25.5, 62, 10, ROLE.surface, ROLE.accent)}${text(127, 32, WORDS.stop, TYPE.small, ROLE.accent, 'text-anchor="middle" font-weight="600"')}</g>
    <path class="sm-rule" d="M6 41H154" stroke="${ROLE.line}" stroke-width="0.25"/>
    <g class="sm-learned">${text(6, 49, WORDS.learned, TYPE.lead, ROLE.ink, 'font-weight="600"')}${WORDS.lessons.map((s, i) => text(6, 57 + i * 6.4, s, TYPE.body, ROLE.ink)).join('')}</g>
    <g class="sm-tools">${text(82, 49, WORDS.tools, TYPE.lead, ROLE.ink, 'font-weight="600"')}${WORDS.toolList.map((s, i) => text(82, 57 + i * 5.6, s, TYPE.body, ROLE.ink)).join('')}</g>`)
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, s: number) => at(k) / 1000 + s
  const tl = gsap.timeline()
  gsap.set(q('.sm-stop, .sm-rule, .sm-learned, .sm-tools'), { opacity: 0 })
  gsap.set(q('.sm-chip, .sm-f, .sm-n'), { opacity: 0 })
  tl.set(q('.sm-chip'), { opacity: 1 }, T(0, 0.3))
  tl.to(q('.sm-chip'), { x: TB.x - C.x - C.w - 2, duration: 0.6, ease: 'power2.inOut' }, T(0, 0.3))
  tl.to(q('.sm-chip'), { opacity: 0, duration: 0.15 }, T(0, 0.9))
  tl.to(q('.sm-f'), { opacity: 1, duration: 0.45 }, T(0, 1.1))
  tl.to(q('.sm-n'), { opacity: 1, duration: 0.45 }, T(0, 2.1))
  tl.to(q('.sm-stop'), { opacity: 1, duration: 0.5 }, T(1, 0.4))
  tl.to(q('.sm-rule'), { opacity: 1, duration: 0.3 }, T(2, 0.2))
  tl.to(q('.sm-learned'), { opacity: 1, duration: 0.5 }, T(2, 0.4))
  tl.to(q('.sm-tools'), { opacity: 1, duration: 0.5 }, T(3, 0.3))
  return tl
})
