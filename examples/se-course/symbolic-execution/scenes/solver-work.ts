import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE, edge, frame, text } from './kit.ts'

// Left: rewrite a query before it reaches the solver (each rule a before → after row). Right: a counter-example cache
// answers later queries from earlier answers; the cache entry that decides a query lights up before its answer.
const CW = TYPE.body * .6
type Row = { y: number, before: string, after: string, cls?: string }
const LEFT = { x: 5, arrow: 48, after: 55 }
const GROUPS: { label: string, y: number, rows: Row[], state: number }[] = [
  { label: 'expression rewriting', y: 9, state: 0, rows: [{ y: 15, before: 'x * 0', after: '0' }, { y: 21, before: 'x * 2ⁿ', after: 'x << n' }, { y: 27, before: '2 * x - x', after: 'x' }] },
  { label: 'constraint set simplification', y: 34, state: 0, rows: [{ y: 40, before: 'x < 10 && x = 5', after: 'x = 5' }] },
  { label: 'implied value concretization', y: 47, state: 0, rows: [{ y: 53, before: 'x + 1 = 10', after: 'x = 9' }] },
]
const R = { x: 86, end: 155 }
export default gsapScene(({ root, gsap, at, durations, color }) => {
  const row = (r: Row, k: string) => `<g class="sw-row sw-row-${k}">${text(LEFT.x, r.y, r.before, 'se-code', TYPE.body)}${edge(`M${LEFT.arrow} ${r.y - 1}H${LEFT.after - 2.4}`, 'sw-arrow')}<path class="sw-head" d="M${LEFT.after - 1.2} ${r.y - 1}l-1.6 -1v2z"/>${text(LEFT.after, r.y, r.after, 'se-code se-symbolic', TYPE.body)}</g>`
  const left = GROUPS.map((g, i) => `<g class="sw-group sw-group-${i}">${text(LEFT.x, g.y, g.label, 'se-muted', TYPE.small)}${g.rows.map((r, j) => row(r, `${i}-${j}`)).join('')}</g>`).join('')
  const right = (y: number, l: string, r: string, lc: string, rc: string) => `${text(R.x, y, l, `se-code ${lc}`, TYPE.body)}${text(R.end, y, r, `se-code se-end ${rc}`, TYPE.body)}`
  root.innerHTML = frame(`<style>
      .se-solver-work .sw-arrow{fill:none;stroke:${ROLE.muted};stroke-width:.35} .se-solver-work .sw-head{fill:${ROLE.muted}}
      .se-solver-work .sw-card{fill:${ROLE.sunk}} .se-solver-work .sw-hit{fill:none;stroke-width:.5}
      .se-solver-work .sw-rule{stroke:var(--pm-color-line);stroke-width:.25}
    </style>
    <path class="sw-rule" d="M80.5 4V73"/>
    ${left}
    <g class="sw-indep">${text(LEFT.x, 60, 'constraint independence', 'se-muted', TYPE.small)}
      ${text(LEFT.x, 66, 'i<j && i<20 && ', 'se-code', TYPE.body)}<g class="sw-k">${text(LEFT.x + 15 * CW, 66, 'k>0', 'se-code', TYPE.body)}</g>${text(LEFT.x + 18 * CW, 66, ' && i=20', 'se-code', TYPE.body)}
      <g class="sw-indep-out">${text(LEFT.after, 60, 'k = 1', 'se-code se-ok', TYPE.body)}
        ${edge(`M${LEFT.x + 1} 68V71.4H${LEFT.x + 3.6}`, 'sw-arrow')}${text(LEFT.x + 5, 73, 'i<j && i<20 && i=20', 'se-code se-symbolic', TYPE.body)}${text(LEFT.after, 73, 'UNSAT', 'se-danger se-bold', TYPE.body)}</g></g>
    <g class="sw-cache">${text(R.x - 2, 9, 'counter-example cache', 'se-muted', TYPE.small)}<rect class="sw-card" x="${R.x - 2}" y="11" width="${R.end - R.x + 4}" height="17" rx="1.4"/>
      <g class="sw-e1">${right(17.4, 'i < 10 && i = 10', 'no solution', '', 'se-danger')}<rect class="sw-hit sw-hit-1" x="${R.x - 1.2}" y="13.2" width="${R.end - R.x + 2.4}" height="5.8" rx=".8"/></g>
      <g class="sw-e2">${right(24.6, 'i < 10 && j = 8', 'i→5, j→8', '', 'se-concrete')}<rect class="sw-hit sw-hit-2" x="${R.x - 1.2}" y="20.4" width="${R.end - R.x + 2.4}" height="5.8" rx=".8"/></g></g>
    <g class="sw-q1">${text(R.x - 2, 36, 'superset of UNSAT', 'se-muted', TYPE.small)}${right(42, '{i<10, i=10, j=12}', '', '', '')}<g class="sw-a1">${text(R.end, 42, 'UNSAT', 'se-end se-danger se-bold', TYPE.body)}</g></g>
    <g class="sw-q2">${text(R.x - 2, 50, 'subset of SAT', 'se-muted', TYPE.small)}${right(56, 'i < 10', '', '', '')}<g class="sw-a2">${text(R.end, 56, 'i→5, j→8 ✓', 'se-end se-code se-ok', TYPE.body)}</g></g>
    <g class="sw-q3">${text(R.x - 2, 64, 'superset of SAT', 'se-muted', TYPE.small)}<g class="sw-a3">${text(R.x, 70, 'try i→5, j→8', 'se-code se-muted', TYPE.body)}</g></g>`, 'solver-work')
  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const tl = gsap.timeline()
  gsap.set(q('.sw-group,.sw-indep,.sw-indep-out,.sw-cache,.sw-e1,.sw-e2,.sw-q1,.sw-q2,.sw-q3,.sw-a1,.sw-a2,.sw-a3'), { opacity: 0 })
  gsap.set(q('.sw-hit'), { opacity: 0 })
  gsap.set(q('.sw-row .sw-arrow'), { drawSVG: '0%' })
  gsap.set(q('.sw-row .sw-head, .sw-row text:last-of-type'), { opacity: 0 })
  // rewrite: each rule shows its input, then the arrow draws and the simpler form appears.
  let beat = .04
  GROUPS.forEach((g, i) => {
    tl.to(q(`.sw-group-${i}`), { opacity: 1, duration: .3 }, T(0, beat))
    g.rows.forEach((_, j) => {
      const r = `.sw-row-${i}-${j}`
      tl.to(q(`${r} .sw-arrow`), { drawSVG: '100%', duration: .35 }, T(0, beat + .03))
      tl.to(q(`${r} .sw-head, ${r} text:last-of-type`), { opacity: 1, duration: .3 }, T(0, beat + .1))
      beat += .14
    })
    beat += .02
  })
  // k = 1 satisfies the independent part; the remaining constraints contradict each other.
  tl.to(q('.sw-indep'), { opacity: 1, duration: .35 }, T(1, .06))
  tl.to(q('.sw-k text'), { fill: color('muted'), duration: .4 }, T(1, .3))
  tl.to(q('.sw-k'), { opacity: .45, duration: .4 }, T(1, .3))
  tl.to(q('.sw-indep-out'), { opacity: 1, duration: .45 }, T(1, .5))
  // unsat-cache: an UNSAT answer is cached; a superset of it is UNSAT without asking the solver.
  tl.to(q('.sw-cache'), { opacity: 1, duration: .3 }, T(2, .04))
  tl.fromTo(q('.sw-e1'), { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(2, .1))
  tl.to(q('.sw-q1'), { opacity: 1, duration: .4 }, T(2, .32))
  tl.to(q('.sw-hit-1'), { opacity: 1, stroke: color('danger'), duration: .35 }, T(2, .5))
  tl.to(q('.sw-a1'), { opacity: 1, duration: .35 }, T(2, .62))
  // sat-cache: a SAT answer is cached with its assignment; a subset is satisfied by it, a superset may be.
  tl.to(q('.sw-hit-1'), { opacity: 0, duration: .3 }, T(3, .02))
  tl.fromTo(q('.sw-e2'), { opacity: 0, y: 2 }, { opacity: 1, y: 0, duration: .4, immediateRender: false }, T(3, .08))
  tl.to(q('.sw-q2'), { opacity: 1, duration: .4 }, T(3, .26))
  tl.to(q('.sw-hit-2'), { opacity: 1, stroke: color('ok'), duration: .35 }, T(3, .4))
  tl.to(q('.sw-a2'), { opacity: 1, duration: .35 }, T(3, .5))
  tl.to(q('.sw-q3'), { opacity: 1, duration: .4 }, T(3, .66))
  tl.to(q('.sw-a3'), { opacity: 1, duration: .35 }, T(3, .76))
  return tl
})
