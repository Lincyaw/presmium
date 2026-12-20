import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C } from './paper.ts'

// The step-budget page (s8): more steps do not close the gap. A step budget is the most model calls one task
// may take; the three budgets (30, 50, 80 steps) leave faithfulness almost unchanged (the pattern of Fig. 4),
// and the budget rarely binds: most runs end early, and runs allowed past 80 steps gain little.
//
// Three states, one reveal each (800 ms each): the new elements fade in together at the state start (T(k, 0))
// with a small move, and the rest of the state holds:
//   budget  the definition chip and the right chart: the bars at 30 / 50 / 80 steps, the trend line and the note;
//   early   the left strip: the step axis with the 80-step budget cap, the runs that end before it, the bracket
//           and its caption;
//   gain    the extension: the dashed arrow past the budget, the few longer runs and "longer runs gain little".

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'
const LINE = 'var(--c-line-strong)'

type RectOpts = { fill?: string; stroke?: string; sw?: number; rx?: number; fo?: number }
function rect(x: number, y: number, w: number, h: number, o: RectOpts = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 0.6}" fill="${o.fill ?? 'none'}"` +
    `${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 0.35}"` : ''}/>`
}

type TextOpts = { size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number }
function text(s: string, x: number, y: number, o: TextOpts = {}) {
  return `<text x="${x}" y="${y}" font-size="${o.size ?? 2.0}" font-weight="${o.weight ?? 600}"` +
    ` text-anchor="${o.anchor ?? 'start'}" style="fill:${o.fill ?? INK}">${escape(s)}</text>`
}

// ---- Right: faithfulness at three step budgets (illustrative pattern of Fig. 4) ------------------------------
const BASE = 72
const BAR_W = 12
const BUDGETS = [
  { steps: 30, cx: 106, h: 26.0 },
  { steps: 50, cx: 123, h: 26.8 },
  { steps: 80, cx: 140, h: 27.6 },
]
const top = (h: number) => BASE - h

// ---- Left: where runs end along the step axis (illustrative pattern of §4.4.2) -------------------------------
const AX0 = 10
const STEP_K = 0.7 // layer units per step: 0..80 steps spans x 10..66
const AXIS_Y = 64
const CAP_X = AX0 + 80 * STEP_K
const EXT_X = 87 // the extension arrow ends past the 100-step tick (x 80), clear of its arrowhead
const sx = (s: number) => AX0 + s * STEP_K
// [steps, tick height]: most runs stop early, a few near the budget, a couple past it
const EARLY: Array<[number, number]> = [
  [4, 9], [7, 10.5], [10, 8.5], [12, 11], [14, 9.5], [16, 10], [18, 8.2], [21, 10.8],
  [23, 9.2], [26, 11], [28, 8.8], [30, 10.2], [32, 9.6], [34, 10.6], [37, 8.6], [39, 10],
  [42, 9], [45, 11], [47, 9.4], [51, 10.4], [55, 8.8], [59, 9.8],
]
const LATE: Array<[number, number]> = [[64, 9.5], [70, 10.8], [76, 9.2]]
const BEYOND: Array<[number, number]> = [[89, 9], [100, 10]]

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- State 0: the definition chip, the three budget bars and the flat faithfulness line ---------------------
  const defIcon = `<g transform="translate(105 12.4) scale(1.2)">
    ${rect(0.7, 4.2, 1.9, 3.4, { stroke: INK, sw: 0.42, rx: 0.35 })}
    ${rect(3.55, 2.4, 1.9, 5.2, { stroke: INK, sw: 0.42, rx: 0.35 })}
    ${rect(6.4, 0.4, 1.9, 7.2, { stroke: INK, sw: 0.42, rx: 0.35 })}
    <line x1="0" y1="7.6" x2="9" y2="7.6" stroke="${INK}" stroke-width="0.42" stroke-linecap="round"/>
  </g>`
  const def = `<g class="def">
    ${defIcon}
    ${text('step budget', 119.4, 16.6, { size: 2.5, weight: 750 })}
    ${text('maximum model calls per task', 119.4, 20.6, { size: 1.85, fill: MUTED, weight: 500 })}
  </g>`

  const trendD = BUDGETS.map((b, i) => `${i === 0 ? 'M' : 'L'}${b.cx},${top(b.h)}`).join(' ')
  const chartR = `<g class="chartR">
    <g class="chart">
      <line x1="90" y1="${BASE}" x2="152" y2="${BASE}" stroke="${LINE}" stroke-width="0.35"/>
      ${BUDGETS.map(b => `
        <rect x="${b.cx - BAR_W / 2}" y="${top(b.h)}" width="${BAR_W}" height="${b.h}" rx="0.6" fill="${C.faithful}" fill-opacity="0.20"/>
        <line x1="${b.cx - BAR_W / 2}" x2="${b.cx + BAR_W / 2}" y1="${top(b.h)}" y2="${top(b.h)}" stroke="${C.faithful}" stroke-width="1.15" stroke-linecap="round"/>
      `).join('')}
      <path d="${trendD}" fill="none" stroke="${C.faithful}" stroke-width="0.62" stroke-linecap="round" stroke-linejoin="round"/>
      ${BUDGETS.map(b => `<circle cx="${b.cx}" cy="${top(b.h)}" r="1.3" fill="${C.faithful}"/>`).join('')}
    </g>
    <g class="xlab">
      ${BUDGETS.map(b => text(String(b.steps), b.cx, 77.7, { size: 2.2, weight: 750, anchor: 'middle' })).join('')}
      ${text('steps', 123, 80.4, { size: 1.55, fill: MUTED, anchor: 'middle', weight: 500 })}
    </g>
    <g class="headR">
      ${text('faithfulness', 90, 32, { size: 2.0, weight: 650 })}
      ${text('illustrative · Fig. 4', 152, 32, { size: 1.6, fill: MUTED, anchor: 'end', weight: 500 })}
    </g>
    ${text('almost unchanged', 123, 39, { size: 2.0, weight: 700, fill: C.faithful, anchor: 'middle' })}
  </g>`

  // ---- State 1: the left strip — axis, 80-step budget cap, runs before it, bracket and caption ----------------
  const axisTicks = [0, 30, 50, 80].map(s =>
    `<line x1="${sx(s)}" y1="${AXIS_Y}" x2="${sx(s)}" y2="${AXIS_Y + 2.4}" stroke="${LINE}" stroke-width="0.32"/>`).join('')
  const tick = (s: number, h: number) =>
    `<line x1="${sx(s)}" y1="${AXIS_Y - h}" x2="${sx(s)}" y2="${AXIS_Y}" stroke="${C.detection}" stroke-width="0.6" stroke-linecap="round"/>`
  const early = EARLY.map(([s, h]) => tick(s, h)).join('')
  const late = LATE.map(([s, h]) => tick(s, h)).join('')
  const beyond = BEYOND.map(([s, h]) => tick(s, h)).join('')
  const bL = sx(EARLY[0]![0]) - 0.8
  const bR = sx(EARLY[EARLY.length - 1]![0]) + 0.6

  const stripL = `<g class="stripL">
    <g class="headL">
      ${text('where runs end', 8, 32, { size: 2.0, weight: 650 })}
      ${text('illustrative · §4.4.2', 86, 32, { size: 1.6, fill: MUTED, anchor: 'end', weight: 500 })}
    </g>
    <g class="strip">
      <line x1="${AX0}" y1="${AXIS_Y}" x2="${CAP_X}" y2="${AXIS_Y}" stroke="${LINE}" stroke-width="0.38" stroke-linecap="round"/>
      ${axisTicks}
      <line x1="${CAP_X}" x2="${CAP_X}" y1="49" y2="70" stroke="${INK}" stroke-width="0.55" stroke-linecap="round"/>
      ${text('80-step budget', CAP_X, 45.6, { size: 1.7, weight: 650, anchor: 'middle' })}
      ${early}${late}
      <g class="brk">
        <line x1="${bL}" y1="74.4" x2="${bR}" y2="74.4" stroke="${LINE}" stroke-width="0.34" stroke-linecap="round"/>
        <line x1="${bL}" x2="${bL}" y1="72.8" y2="74.4" stroke="${LINE}" stroke-width="0.34" stroke-linecap="round"/>
        <line x1="${bR}" x2="${bR}" y1="72.8" y2="74.4" stroke="${LINE}" stroke-width="0.34" stroke-linecap="round"/>
      </g>
    </g>
    <g class="labL">
      ${text('0', sx(0), 70.3, { size: 1.75, fill: MUTED, anchor: 'middle', weight: 600 })}
      ${text('30', sx(30), 70.3, { size: 1.75, fill: MUTED, anchor: 'middle', weight: 600 })}
      ${text('50', sx(50), 70.3, { size: 1.75, fill: MUTED, anchor: 'middle', weight: 600 })}
    </g>
    ${text('most runs end early', (bL + bR) / 2 + 0.3, 80.4, { size: 2.0, weight: 700, anchor: 'middle' })}
  </g>`

  // ---- State 2: the dashed extension past the budget, the longer runs and their caption ----------------------
  const extL = `<g class="extL">
    <g class="ext">
      <line x1="${CAP_X}" y1="${AXIS_Y}" x2="${EXT_X}" y2="${AXIS_Y}" stroke="${LINE}" stroke-width="0.38" stroke-dasharray="1.3 1.3"/>
      <path d="M${EXT_X - 3.6},${AXIS_Y - 1.6} L${EXT_X},${AXIS_Y} L${EXT_X - 3.6},${AXIS_Y + 1.6}" fill="none" stroke="${LINE}" stroke-width="0.38" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${beyond}
    ${text('longer runs gain little', 76.5, 80.4, { size: 2.0, weight: 700, anchor: 'middle' })}
  </g>`

  frame(root, `
    .h { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
  `, `
    <div class="h">More steps do not close the gap</div>
    <svg class="layer" ${LAYER}>${stripL}${extL}${chartR}${def}</svg>`)

  const tl = gsap.timeline()
  gsap.set(['.h', '.chartR', '.def', '.stripL', '.extL'], { autoAlpha: 0 })

  // State 0 — budget: the definition chip and the right chart fade in together.
  tl.fromTo('.h', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0))
  tl.fromTo('.chartR', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0))
  tl.fromTo('.def', { autoAlpha: 0, x: 6 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0))

  // State 1 — early: the left strip slides in.
  tl.fromTo('.stripL', { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(1, 0))

  // State 2 — gain: the extension past the budget fades in.
  tl.fromTo('.extL', { autoAlpha: 0, x: -5 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(2, 0))

  tl.set({}, {}, T(3))
  return tl
})
