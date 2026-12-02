import { gsapScene } from '@lincyaw/addon-motion/scene'
import { box, codePanel, edge, frame, text, TYPE } from './kit.ts'

const LINES = ['state = 0;', 'while (1) {', ' s = input(); c = input();', " if (state==0 && c!='\\n') state=1;", " else if (state==1 && c=='\\n')", '   state=2;', ' else if (state==2 &&', '          s[0..3]=="!CSE") COVER_ME;', '}']
const WORDS = { first: 'c ≠ \\n', second: 'c = \\n', prefix: 's[0..3] = !CSE', cover: 'COVER_ME' }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`
    ${codePanel(LINES, 2, 4, 88)}
    ${[0, 1, 2].map((n, i) => `<g class="sf-state sf-state-${n}"><circle cx="116" cy="${11 + i * 20}" r="6" fill="var(--pm-color-surface)" stroke="var(--pm-color-line-strong)" stroke-width=".4"/>${text(116, 12.3 + i * 20, String(n), 'se-mid se-bold', TYPE.lead)}</g>`).join('')}
    ${edge('M116 17V25', 'sf-edge sf-edge-1')}<path class="sf-head sf-head-1" d="M116 25.5l-1.3-2h2.6z" fill="var(--pm-color-accent)"/>
    ${edge('M116 37V45', 'sf-edge sf-edge-2')}<path class="sf-head sf-head-2" d="M116 45.5l-1.3-2h2.6z" fill="var(--pm-color-accent)"/>
    ${edge('M116 57V64', 'sf-edge sf-edge-3')}<path class="sf-head sf-head-3" d="M116 64.5l-1.3-2h2.6z" fill="var(--pm-color-ok)"/>
    <g class="sf-label-1">${text(126, 24, WORDS.first, '', TYPE.small)}</g>
    <g class="sf-label-2">${text(126, 44, WORDS.second, '', TYPE.small)}</g>
    <g class="sf-label-3">${text(125, 60, WORDS.prefix, 'se-code', TYPE.small)}</g>
    <g class="sf-cover">${box(99, 65, 34, 9)}${text(116, 71, WORDS.cover, 'se-mid se-ok se-bold')}</g>
    <circle class="sf-cursor" cx="116" cy="11" r="7.8" fill="none" stroke="var(--pm-color-accent)" stroke-width=".7"/>
  `, 'stateful')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.sf-edge'), { drawSVG: '0%' })
  gsap.set(q('.sf-head,.sf-label-1,.sf-label-2,.sf-label-3,.sf-cover'), { opacity: 0 })
  tl.to(q('.sf-state-0 circle'), { stroke: color('accent'), fill: color('accent-soft'), duration: .4 }, T(0, .12))
  for (let k = 1; k <= 2; k++) {
    tl.to(q(`.sf-edge-${k}`), { drawSVG: '100%', stroke: color('accent'), duration: .5 }, T(k, .12))
    tl.to(q(`.sf-head-${k}`), { opacity: 1, duration: .1 }, T(k, .27))
    tl.to(q('.sf-cursor'), { attr: { cy: 11 + k * 20 }, duration: .65, ease: 'power2.inOut' }, T(k, .20))
    tl.to(q(`.sf-state-${k} circle`), { fill: color('accent-soft'), stroke: color('accent'), duration: .3 }, T(k, .40))
    tl.to(q(`.sf-label-${k}`), { opacity: 1, duration: .3 }, T(k, .48))
  }
  tl.to(q('.sf-label-3'), { opacity: 1, duration: .35 }, T(3, .10))
  tl.to(q('.sf-edge-3'), { drawSVG: '100%', stroke: color('ok'), duration: .5 }, T(3, .30))
  tl.to(q('.sf-head-3'), { opacity: 1, duration: .1 }, T(3, .45))
  tl.to(q('.sf-cover'), { opacity: 1, duration: .35 }, T(3, .52))
  tl.to(q('.sf-cover rect'), { fill: color('ok-soft'), stroke: color('ok'), duration: .35 }, T(3, .52))
  return tl
})
