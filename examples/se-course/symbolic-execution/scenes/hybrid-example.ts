import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, box, edge, esc, frame, text } from './kit.ts'

// The program on the left; on the right, what each phase does to it. Random testing reaches state 2 quickly but
// saturates without COVER_ME; from the checkpoint in state 2, concolic testing solves the four characters.
const CODE = [
  '1: state = 0;', '2: while(1) {', '3:   s = input();', '4:   c = input();',
  "5:   if(c==':' && state==0)", '       state=1;', "6:   else if(c=='\\n' && state==1)", '       state=2;',
  "7:   else if(s[0]=='I' && s[1]=='C' &&", "       s[2]=='S' && s[3]=='E' &&", '       state==2) {', '         COVER_ME:;', '}}',
]
const LH = 5.15
const ly = (i: number) => 9 + i * LH
const R = 84
const RANDOM = ['$', '&', '-', '6', ':', '%', '^', '\\n']
const SM = [99, 124, 149]
const SOLVE = ["s[0]='I'", "s[1]='C'", "s[2]='S'", "s[3]='E'"]
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = frame(`<style>
      .se-hybrid-example .hx-panel{fill:var(--pm-color-sunk)}
      .se-hybrid-example .hx-bar{fill:var(--pm-color-category-1-soft)}
      .se-hybrid-example .hx-chip rect{fill:${ROLE.surface};stroke:${ROLE.concrete};stroke-width:.3}
      .se-hybrid-example .hx-node{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.4}
    </style>
    <rect class="hx-panel" x="2" y="3" width="78" height="70" rx="1.6"/>
    <rect class="hx-bar" x="3" y="${ly(4) - 3.8}" width="76" height="${LH * 4}" rx=".8"/>
    ${CODE.map((s, i) => text(5, ly(i), s, `se-code hx-line-${i}${i === 11 ? ' se-danger se-bold' : ''}`, TYPE.body)).join('')}
    <g class="hx-rnd">${text(R, 6, 'random phase', 'se-muted', TYPE.small)}
      ${RANDOM.map((c, i) => `<g class="hx-chip">${`<rect x="${R + i * 9.2}" y="8.5" width="8" height="7" rx="1"/>`}${text(R + 4 + i * 9.2, 13.4, `'${c}'`, 'se-mid se-code se-concrete', TYPE.small)}</g>`).join('')}</g>
    <g class="hx-sm">${edge(`M${SM[0] + 4.5} 26H${SM[1] - 4.5}`, 'hx-e hx-e-0')}${edge(`M${SM[1] + 4.5} 26H${SM[2] - 4.5}`, 'hx-e hx-e-1')}
      ${text(111.5, 23.5, "':'", 'se-mid se-code', TYPE.small)}${text(136.5, 23.5, "'\\n'", 'se-mid se-code', TYPE.small)}
      ${SM.map((x, i) => `<circle class="hx-node hx-node-${i}" cx="${x}" cy="26" r="4.5"/>${text(x, 27.6, `${i}`, 'se-mid se-bold', TYPE.body)}`).join('')}
      ${text(R, 26.9, 'state', 'se-muted', TYPE.small)}</g>
    <g class="hx-sat">${text(R, 39, 'saturates after ~10000 iterations', '', TYPE.body)}${text(R, 44.5, 'in less than 1 second', '', TYPE.body)}
      <g class="hx-miss">${text(R, 50.5, 'COVER_ME not reached', 'se-danger se-bold', TYPE.body)}</g></g>
    <g class="hx-cp"><circle cx="${SM[2]}" cy="26" r="6.6" fill="none" stroke="${ROLE.current}" stroke-width=".6"/>${text(SM[2], 35, 'checkpoint', 'se-mid se-accent', TYPE.small)}</g>
    <g class="hx-con">${text(R, 57, 'concolic phase', 'se-muted', TYPE.small)}
      ${SOLVE.map((s, i) => `<g class="hx-solve">${box(R + i * 18.6, 59, 17.4, 7.5)}${text(R + 8.7 + i * 18.6, 64, s, 'se-mid se-code se-symbolic', TYPE.small)}</g>`).join('')}</g>
    <g class="hx-cover">${text(R, 72.5, 'reaches COVER_ME', 'se-ok se-bold', TYPE.body)}</g>`, 'hybrid-example')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.hx-chip,.hx-sat,.hx-miss,.hx-cp,.hx-con,.hx-solve,.hx-cover'), { opacity: 0 })
  gsap.set(q('.hx-e'), { drawSVG: '0%' })
  gsap.set(q('.hx-bar'), { opacity: 0 })
  // random: random characters pour in; ':' then '\n' move the state from 0 to 1 to 2.
  q('.hx-chip').forEach((c, i) => tl.fromTo(c, { opacity: 0, y: -2 }, { opacity: 1, y: 0, duration: .3, immediateRender: false }, T(0, .06 + i * .05)))
  tl.to(q('.hx-node-0'), { fill: color('category-1-soft'), stroke: color('category-1'), duration: .3 }, T(0, .1))
  tl.to(q('.hx-bar'), { opacity: 1, duration: .3 }, T(0, .3))
  tl.to(q('.hx-e-0'), { drawSVG: '100%', stroke: color('category-1'), duration: .45 }, T(0, .34))
  tl.to(q('.hx-node-1'), { fill: color('category-1-soft'), stroke: color('category-1'), duration: .3 }, T(0, .44))
  tl.to(q('.hx-e-1'), { drawSVG: '100%', stroke: color('category-1'), duration: .45 }, T(0, .54))
  tl.to(q('.hx-node-2'), { fill: color('category-1-soft'), stroke: color('category-1'), duration: .3 }, T(0, .64))
  // checkpoint: random testing saturates without COVER_ME; save the state-2 checkpoint.
  tl.to(q('.hx-sat'), { opacity: 1, duration: .4 }, T(1, .06))
  tl.to(q('.hx-bar'), { attr: { y: ly(8) - 3.8, height: LH * 4 }, fill: color('danger-soft'), duration: .5 }, T(1, .22))
  tl.to(q('.hx-miss'), { opacity: 1, duration: .4 }, T(1, .3))
  tl.fromTo(q('.hx-cp'), { opacity: 0, scale: 1.4, svgOrigin: `${SM[2]} 26` }, { opacity: 1, scale: 1, duration: .5, immediateRender: false }, T(1, .52))
  // solve: from the checkpoint, concolic testing solves the guard character by character.
  tl.to(q('.hx-con'), { opacity: 1, duration: .3 }, T(2, .06))
  tl.to(q('.hx-bar'), { fill: color('category-2-soft'), duration: .4 }, T(2, .1))
  q('.hx-solve').forEach((c, i) => tl.fromTo(c, { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .35, immediateRender: false }, T(2, .18 + i * .12)))
  // cover: the guard holds, and COVER_ME is reached.
  tl.to(q('.hx-bar'), { attr: { y: ly(11) - 3.8, height: LH }, fill: color('ok-soft'), duration: .5 }, T(3, .1))
  tl.to(q('.hx-line-11'), { fill: color('ok'), duration: .4 }, T(3, .3))
  tl.to(q('.hx-cover'), { opacity: 1, duration: .4 }, T(3, .42))
  void esc
  return tl
})
