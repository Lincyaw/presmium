import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, edge, frame, text, TYPE } from './kit.ts'

const WORDS = { file: 'Input file', binary: 'Instrumented binary', trace: 'Execution trace', pc: 'Path constraints', next: 'Generated file', crash: 'Media parser crash', source: 'Historical course example · PDF 75–76' }

export default gsapScene(({ root, gsap, at, durations, color }) => {
  const bytes = Array.from({ length: 6 }, (_, i) => `<rect class="sg-byte sg-byte-${i}" x="${9 + i % 3 * 8}" y="${23 + Math.floor(i / 3) * 9}" width="6" height="6" rx=".8" fill="var(--pm-color-category-1-soft)" stroke="var(--pm-color-category-1)" stroke-width=".3"/>`).join('')
  root.innerHTML = frame(`
    <g class="sg-file">${box(2, 12, 40, 36)}${text(22, 19, WORDS.file, 'se-mid se-bold')}${bytes}</g>
    <g class="sg-binary">${box(55, 18, 47, 24)}${text(78.5, 27, 'Instrumented', 'se-mid')}${text(78.5, 33, 'binary', 'se-mid se-bold')}</g>
    ${edge('M42 30H53', 'sg-input-edge')}<path class="sg-input-head" d="M54 30l-2-1.4v2.8z" fill="var(--pm-color-line-strong)"/>
    ${edge('M102 30H113', 'sg-trace-edge')}<path class="sg-trace-head" d="M114 30l-2-1.4v2.8z" fill="var(--pm-color-line-strong)"/>
    <g class="sg-trace">${box(116, 12, 42, 36)}${text(137, 19, WORDS.trace, 'se-mid se-bold')}${text(120, 29, 'branch → taken', 'se-code', TYPE.small)}${text(120, 36, WORDS.pc, 'se-symbolic', TYPE.small)}${text(120, 43, 'PC ∧ ¬K', 'se-code se-symbolic')}</g>
    ${edge('M137 48V60H22V48', 'sg-return')}<path class="sg-return-head" d="M22 47l-1.4 2h2.8z" fill="var(--pm-color-accent)"/>
    <g class="sg-next">${box(114, 54, 36, 12)}${text(132, 61.8, WORDS.next, 'se-mid se-concrete', TYPE.small)}</g>
    <g class="sg-crash">${box(53, 19, 51, 22)}${text(78.5, 28, 'Media parser', 'se-mid se-bold')}${text(78.5, 35, 'crash', 'se-mid se-danger se-bold', TYPE.lead)}</g>
    <circle class="sg-token" cx="22" cy="30" r="1.8" fill="var(--pm-color-accent)"/>
    ${text(80, 73, WORDS.source, 'se-mid se-muted', TYPE.small)}
  `, 'sage')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.sg-file,.sg-binary,.sg-trace,.sg-next,.sg-crash,.sg-token,.sg-input-head,.sg-trace-head,.sg-return-head'), { opacity: 0 })
  gsap.set(q('.sg-input-edge,.sg-trace-edge,.sg-return'), { drawSVG: '0%' })
  tl.to(q('.sg-file,.sg-binary'), { opacity: 1, duration: .4 }, T(0, .04))
  tl.to(q('.sg-input-edge'), { drawSVG: '100%', duration: .45 }, T(0, .20))
  tl.to(q('.sg-input-head'), { opacity: 1, duration: .1 }, T(0, .34))
  tl.to(q('.sg-token'), { opacity: 1, duration: .1 }, T(0, .22))
  tl.to(q('.sg-token'), { attr: { cx: 78.5, cy: 38 }, duration: .65, ease: 'power2.inOut' }, T(0, .28))
  tl.to(q('.sg-trace-edge'), { drawSVG: '100%', duration: .45 }, T(1, .10))
  tl.to(q('.sg-trace-head'), { opacity: 1, duration: .1 }, T(1, .24))
  tl.to(q('.sg-token'), { attr: { cx: 137, cy: 46 }, duration: .55, ease: 'power2.inOut' }, T(1, .24))
  tl.to(q('.sg-trace'), { opacity: 1, duration: .35 }, T(1, .45))
  tl.to(q('.sg-token'), { opacity: 0, duration: .12 }, T(2, .18))
  tl.to(q('.sg-return'), { drawSVG: '100%', stroke: color('accent'), duration: .75 }, T(2, .10))
  tl.to(q('.sg-next'), { opacity: 1, duration: .2 }, T(2, .22))
  tl.to(q('.sg-next'), { x: -110, duration: .8, ease: 'power2.inOut' }, T(2, .30))
  tl.to(q('.sg-token'), { attr: { cx: 137, cy: 60 }, duration: .22, ease: 'none' }, T(2, .20))
  tl.to(q('.sg-token'), { attr: { cx: 22, cy: 60 }, duration: .6, ease: 'none' }, T(2, .27))
  tl.to(q('.sg-token'), { attr: { cx: 22, cy: 46 }, duration: .22, ease: 'none' }, T(2, .46))
  tl.to(q('.sg-return-head'), { opacity: 1, duration: .1 }, T(2, .53))
  tl.to(q('.sg-byte-2'), { fill: color('accent-soft'), stroke: color('accent'), duration: .35 }, T(2, .59))
  tl.to(q('.sg-token'), { opacity: 1, duration: .12 }, T(3, .04))
  tl.to(q('.sg-token'), { attr: { cx: 78.5, cy: 38 }, duration: .65, ease: 'power2.inOut' }, T(3, .13))
  tl.to(q('.sg-token'), { opacity: 0, duration: .15 }, T(3, .34))
  tl.to(q('.sg-binary'), { opacity: 0, duration: .2 }, T(3, .36))
  tl.to(q('.sg-crash'), { opacity: 1, duration: .4 }, T(3, .43))
  tl.to(q('.sg-crash rect'), { stroke: color('danger'), fill: color('danger-soft'), duration: .3 }, T(3, .43))
  return tl
})
