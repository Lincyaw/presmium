import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, edge, frame, text, TYPE } from './kit.ts'

const ROWS = [
  { name: ['Symbolic', 'execution'], source: 'Symbolic inputs', output: 'Feasible path', risk: ['Path', 'growth'] },
  { name: ['Concolic', 'testing'], source: 'Concrete run', output: 'New branch', risk: ['Concrete', 'replacements'] },
  { name: ['Hybrid', 'testing'], source: 'Saved state', output: 'Local search', risk: ['Search', 'budget'] },
]
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    ${text(43, 5, 'Start with', 'se-muted', TYPE.small)}${text(104, 5, 'Next test', 'se-muted', TYPE.small)}
    ${ROWS.map((r, i) => { const y = 16 + i * 22; return `<g class="tr-row tr-row-${i}">${text(2, y, r.name[0], 'se-bold')}${text(2, y + 5, r.name[1], 'se-bold')}${box(40, y - 7, 43, 16)}${text(61.5, y + 2, r.source, 'se-mid', TYPE.small)}${edge(`M84 ${y + 1}H99`, `tr-arrow tr-arrow-${i}`)}<path class="tr-head tr-head-${i}" d="M100 ${y + 1}l-2-1.3v2.6z" fill="var(--pm-color-accent)"/><g class="tr-output tr-output-${i}">${box(102, y - 7, 36, 16)}${text(120, y + 2, r.output, 'se-mid se-accent', TYPE.small)}</g><circle class="tr-token tr-token-${i}" cx="61.5" cy="${y + 1}" r="1.7" fill="var(--pm-color-accent)"/></g><g class="tr-risk tr-risk-${i}">${text(141, y, r.risk[0], 'se-warn', TYPE.small)}${text(141, y + 5, r.risk[1], 'se-warn', TYPE.small)}</g>` }).join('')}
  `, 'tradeoffs')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.tr-row,.tr-output,.tr-head,.tr-token,.tr-risk'), { opacity: 0 })
  gsap.set(q('.tr-arrow'), { drawSVG: '0%' })
  for (let k = 0; k < 3; k++) {
    tl.to(q(`.tr-row-${k}`), { opacity: 1, duration: .35 }, T(k, .06))
    tl.to(q(`.tr-token-${k}`), { opacity: 1, duration: .1 }, T(k, .18))
    tl.to(q(`.tr-arrow-${k}`), { drawSVG: '100%', stroke: color('accent'), duration: .5 }, T(k, .21))
    tl.to(q(`.tr-head-${k}`), { opacity: 1, duration: .1 }, T(k, .36))
    tl.to(q(`.tr-token-${k}`), { attr: { cx: 120 }, duration: .7, ease: 'power2.inOut' }, T(k, .28))
    tl.to(q(`.tr-token-${k}`), { opacity: 0, duration: .1 }, T(k, .49))
    tl.to(q(`.tr-output-${k}`), { opacity: 1, duration: .3 }, T(k, .52))
  }
  tl.to(q('.tr-risk'), { opacity: 1, duration: .4, stagger: .12 }, T(3, .20))
  return tl
})
