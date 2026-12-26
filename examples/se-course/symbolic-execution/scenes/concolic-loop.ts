import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, box, edge, frame, text } from './kit.ts'

// Concolic execution in one loop: a random seed i runs the program; the run collects a ∧ b ∧ c; the last conjunct is
// negated; the solver's answer becomes the next input and returns to the start.
// The program is drawn as its branch points: the run takes a, b, c (blue); each branch has an untaken side (grey).
const P = { entry: [51, 17], A: [51, 26], B: [41, 38], C: [51, 50], L1: [41, 62], L2: [61, 62], A2: [61, 38], B2: [31, 50] } as const
const pt = (k: keyof typeof P) => `${P[k][0]} ${P[k][1]}`
const CHIP = { y: 24, x: [88, 104, 120] }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const node = (k: keyof typeof P, cls = '') => `<circle class="cl-node ${cls}" cx="${P[k][0]}" cy="${P[k][1]}" r="1.7"/>`
  const chip = (i: number, s: string, cls: string) => `<g class="cl-chip ${cls}">${box(CHIP.x[i]! - 5, CHIP.y - 5, 10, 9)}${text(CHIP.x[i]!, CHIP.y + 1.6, s, 'se-mid se-code se-symbolic', TYPE.lead)}</g>`
  root.innerHTML = frame(`<style>
      .se-concolic-loop .cl-node{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.45}
      .se-concolic-loop .cl-stub{stroke-dasharray:1.2 1}
      .se-concolic-loop .cl-run{stroke:${ROLE.concrete};stroke-width:.8}
      .se-concolic-loop .cl-new{stroke:${ROLE.current};stroke-width:.8}
      .se-concolic-loop .cl-ret{stroke:${ROLE.current}}
      .se-concolic-loop .cl-card{fill:${ROLE.sunk};stroke:none}
    </style>
    <text x="80" y="6.5" class="se-mid se-bold" font-size="${TYPE.lead}"><tspan class="se-concrete">Conc</tspan><tspan class="se-symbolic">olic</tspan> = <tspan class="se-concrete">Conc</tspan>rete + Symb<tspan class="se-symbolic">olic</tspan></text>
    <g class="cl-seed">${box(4, 15, 22, 21)}${text(15, 21, 'seed', 'se-mid se-muted', TYPE.small)}${text(15, 32, 'i', 'cl-i se-mid se-concrete se-bold', TYPE.big)}</g>
    ${edge('M26 25.5H31', 'cl-into')}
    <rect class="se-box" x="31" y="12" width="40" height="61" rx="1.6"/>${text(51, 70.5, 'program', 'se-mid se-muted', TYPE.small)}
    ${edge(`M${pt('A')}L${pt('A2')}`, 'cl-stub')}${edge(`M${pt('B')}L${pt('B2')}`, 'cl-stub')}${edge(`M${pt('C')}L${pt('L2')}`, 'cl-stub cl-stub-c')}
    ${edge(`M${pt('entry')}L${pt('A')}L${pt('B')}L${pt('C')}L${pt('L1')}`, 'cl-run')}
    ${edge(`M${pt('C')}L${pt('L2')}`, 'cl-new')}
    ${node('A')}${node('B')}${node('C')}${node('L1')}${node('L2')}${node('A2')}${node('B2')}
    ${text(43.5, 30, 'a', 'se-code se-symbolic se-end', TYPE.body)}${text(48.5, 45, 'b', 'se-code se-symbolic', TYPE.body)}${text(43.5, 55, 'c', 'se-code se-symbolic se-end', TYPE.body)}
    <g class="cl-newlabel">${text(60, 55, '¬c', 'se-code se-accent', TYPE.body)}</g>
    <rect class="cl-card" x="78" y="12" width="52" height="19" rx="1.4"/>${text(80, 16.6, 'path constraint', 'se-muted', TYPE.small)}
    ${chip(0, 'a', 'cl-a')}${chip(1, 'b', 'cl-b')}${chip(2, 'c', 'cl-c')}${chip(2, '¬c', 'cl-notc')}
    <g class="cl-and">${text(96, 25.6, '∧', 'se-mid', TYPE.lead)}${text(112, 25.6, '∧', 'se-mid', TYPE.lead)}</g>
    <g class="cl-keep">${edge('M84 31.6V33H108V31.6')}${text(96, 38, 'same decisions', 'se-mid se-muted', TYPE.small)}</g>
    <g class="cl-alternative">${text(104, 47, 'Flip the first instead: ¬a', 'se-mid se-bold', TYPE.body)}${text(104, 53, 'This path skips b and c', 'se-mid se-muted', TYPE.body)}</g>
    <g class="cl-solver">${edge('M130 21.5H136', 'cl-to-solver')}${box(136, 12, 21, 19)}${text(146.5, 20, 'SMT', 'se-mid se-bold', TYPE.body)}${text(146.5, 26, 'solver', 'se-mid', TYPE.body)}</g>
    <g class="cl-out">${edge('M146.5 31V40', 'cl-to-new')}${text(143, 37, 'SAT', 'se-end se-ok se-bold', TYPE.small)}${box(136, 41, 21, 17)}${text(146.5, 46.5, 'new input', 'se-mid se-muted', TYPE.small)}${text(146.5, 55.5, 'i′', 'se-mid se-concrete se-bold', TYPE.lead)}</g>
    ${edge('M146.5 58V74H15V36', 'cl-ret')}
    <g class="cl-carrier" data-behind=""><circle r="2.4" cx="146.5" cy="61" fill="var(--pm-color-category-1)"/></g>
    <g class="cl-next">${text(15, 32, 'i′', 'se-mid se-concrete se-bold', TYPE.big)}</g>`, 'concolic-loop')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.cl-a,.cl-b,.cl-c,.cl-notc,.cl-and,.cl-keep,.cl-alternative,.cl-solver,.cl-out,.cl-carrier,.cl-next,.cl-newlabel'), { opacity: 0 })
  gsap.set(q('.cl-run,.cl-new,.cl-ret,.cl-into'), { drawSVG: '0%' })
  // seed: the random input enters and the concrete run takes a, b, c.
  tl.fromTo(q('.cl-seed'), { opacity: 0, x: -3 }, { opacity: 1, x: 0, duration: .5, immediateRender: false }, T(0, .06))
  tl.to(q('.cl-into'), { drawSVG: '100%', duration: .4 }, T(0, .22))
  tl.to(q('.cl-run'), { drawSVG: '100%', duration: .9, ease: 'none' }, T(0, .34))
  // collect: each branch decision becomes a conjunct, in the order the run met it.
  ;(['A', 'B', 'C'] as const).forEach((k, i) => {
    const n = q('.cl-node')[i]!
    tl.to(n, { attr: { r: 2.6 }, stroke: color('category-2'), duration: .25 }, T(1, .1 + i * .2))
    tl.to(n, { attr: { r: 1.7 }, duration: .25 }, T(1, .1 + i * .2) + .25)
    tl.fromTo(q(`.cl-${'abc'[i]}`), { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(1, .16 + i * .2))
    if (i) tl.to(q('.cl-and text')[i - 1]!, { opacity: 1, duration: .3 }, T(1, .14 + i * .2))
    void k
  })
  tl.set(q('.cl-and'), { opacity: 1 }, T(1, .1))
  gsap.set(q('.cl-and text'), { opacity: 0 })
  // flip: keep a ∧ b, negate c; the untaken side of c is the new path.
  tl.to(q('.cl-keep'), { opacity: 1, duration: .35 }, T(2, .1))
  tl.to(q('.cl-c'), { opacity: 0, y: -2, duration: .3 }, T(2, .3))
  tl.fromTo(q('.cl-notc'), { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(2, .36))
  tl.to(q('.cl-notc rect'), { stroke: color('accent'), duration: .3 }, T(2, .36))
  tl.to(q('.cl-new'), { drawSVG: '100%', duration: .6 }, T(2, .5))
  tl.to(q('.cl-newlabel'), { opacity: 1, duration: .3 }, T(2, .6))
  tl.to(q('.cl-alternative'), { opacity: 1, duration: .4 }, T(2, .6))
  // solve: the query goes to the solver; its answer returns to the start as the next input.
  tl.to(q('.cl-alternative'), { opacity: 0, duration: .3 }, T(3, .02))
  tl.to(q('.cl-solver'), { opacity: 1, duration: .4 }, T(3, .08))
  tl.to(q('.cl-out'), { opacity: 1, duration: .4 }, T(3, .24))
  tl.to(q('.cl-ret'), { drawSVG: '100%', duration: .8, ease: 'none' }, T(3, .4))
  tl.set(q('.cl-carrier'), { opacity: 1 }, T(3, .4))
  tl.to(q('.cl-carrier'), { motionPath: { path: q('.cl-ret')[0]!, align: q('.cl-ret')[0]!, alignOrigin: [.5, .5] }, duration: .8, ease: 'none' }, T(3, .4))
  tl.to(q('.cl-carrier'), { opacity: 0, duration: .2 }, T(3, .4) + .8)
  tl.to(q('.cl-i'), { opacity: 0, duration: .25 }, T(3, .4) + .7)
  tl.to(q('.cl-next'), { opacity: 1, duration: .35 }, T(3, .4) + .8)
  return tl
})
