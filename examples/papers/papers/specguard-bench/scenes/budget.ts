import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C } from './paper.ts'

// The step-budget page (s8, one state): more steps do not close the gap. A step budget is the most model calls
// one task may take; the three budgets (30, 50, 80 steps) leave faithfulness almost unchanged (the pattern of
// Fig. 4), and the budget rarely binds: most runs end early, and runs allowed past 80 steps gain little.
//
// One state, read as setup -> operation -> result -> hold:
//   0.02–0.33  the definition chip and the three budget bars build on the right; the flat faithfulness line and
//              "almost unchanged" land after the last bar;
//   0.34–0.68  the run strip on the left draws its axis and the 80-step budget, runs land mostly early, then the
//              bracket and its label mark the cluster;
//   0.72–0.82  the strip extends past the budget in dashes, with the few longer runs and "longer runs gain little";
//   0.82–1.00  hold.
// Every beat is a fraction of the state (T(0, f)), so the 500 ms slide state plays every move.

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'
const LINE = 'var(--c-line-strong)'

type RectOpts = { fill?: string; stroke?: string; sw?: number; rx?: number; fo?: number }
function rect(x: number, y: number, w: number, h: number, o: RectOpts = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 0.6}" fill="${o.fill ?? 'none'}"` +
    `${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 0.35}"` : ''}/>`
}

type TextOpts = { size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; cls?: string }
function text(s: string, x: number, y: number, o: TextOpts = {}) {
  return `<text${o.cls ? ` class="${o.cls}"` : ''} x="${x}" y="${y}" font-size="${o.size ?? 2.0}" font-weight="${o.weight ?? 600}"` +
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

  // ---- The definition chip: step budget = maximum model calls per task ---------------------------------------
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

  // ---- The three budget bars and the flat faithfulness line ----------------------------------------------------
  const trendD = BUDGETS.map((b, i) => `${i === 0 ? 'M' : 'L'}${b.cx},${top(b.h)}`).join(' ')
  const bars = `<g class="chart">
    <line x1="90" y1="${BASE}" x2="152" y2="${BASE}" stroke="${LINE}" stroke-width="0.35"/>
    ${BUDGETS.map((b, i) => `
      <rect class="bar bar${i}" x="${b.cx - BAR_W / 2}" y="${top(b.h)}" width="${BAR_W}" height="${b.h}" rx="0.6" fill="${C.faithful}" fill-opacity="0.20"/>
      <line class="bcap bcap${i}" x1="${b.cx - BAR_W / 2}" x2="${b.cx + BAR_W / 2}" y1="${top(b.h)}" y2="${top(b.h)}" stroke="${C.faithful}" stroke-width="1.15" stroke-linecap="round"/>
    `).join('')}
    <path class="trend" d="${trendD}" fill="none" stroke="${C.faithful}" stroke-width="0.62" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 1" stroke-dashoffset="1"/>
    ${BUDGETS.map((b, i) => `<circle class="dot dot${i}" cx="${b.cx}" cy="${top(b.h)}" r="1.3" fill="${C.faithful}"/>`).join('')}
  </g>`
  const xlab = `<g class="xlab">
    ${BUDGETS.map(b => text(String(b.steps), b.cx, 77.7, { size: 2.2, weight: 750, anchor: 'middle' })).join('')}
    ${text('steps', 123, 81.6, { size: 1.55, fill: MUTED, anchor: 'middle', weight: 500 })}
  </g>`
  const headR = `<g class="headR">
    ${text('faithfulness', 90, 32, { size: 2.0, weight: 650 })}
    ${text('illustrative · Fig. 4', 152, 32, { size: 1.35, fill: MUTED, anchor: 'end', weight: 500 })}
  </g>`
  const noteR = text('almost unchanged', 123, 39, { size: 2.0, weight: 700, fill: C.faithful, anchor: 'middle', cls: 'noteR' })

  // ---- The run strip: axis, budget cap, run ticks, bracket and dashed extension ------------------------------
  const axisTicks = [0, 30, 50, 80].map(s =>
    `<line class="atk" x1="${sx(s)}" y1="${AXIS_Y}" x2="${sx(s)}" y2="${AXIS_Y + 2.4}" stroke="${LINE}" stroke-width="0.32"/>`).join('')
  const axisLabels = `<g class="labL">
    ${text('0', sx(0), 70.3, { size: 1.75, fill: MUTED, anchor: 'middle', weight: 600 })}
    ${text('30', sx(30), 70.3, { size: 1.75, fill: MUTED, anchor: 'middle', weight: 600 })}
    ${text('50', sx(50), 70.3, { size: 1.75, fill: MUTED, anchor: 'middle', weight: 600 })}
  </g>`
  const tick = (s: number, h: number, cls: string) =>
    `<line class="tk ${cls}" x1="${sx(s)}" y1="${AXIS_Y - h}" x2="${sx(s)}" y2="${AXIS_Y}" stroke="${C.detection}" stroke-width="0.6" stroke-linecap="round"/>`
  const early = EARLY.map(([s, h], i) => tick(s, h, `rk-${i}`)).join('')
  const late = LATE.map(([s, h], i) => tick(s, h, `lk-${i}`)).join('')
  const beyond = BEYOND.map(([s, h], i) => tick(s, h, `bk-${i}`)).join('')
  const bL = sx(EARLY[0]![0]) - 0.8
  const bR = sx(EARLY[EARLY.length - 1]![0]) + 0.6
  const bracket = `<g class="brk">
    <line class="brk-l" x1="${bL}" y1="74.4" x2="${bR}" y2="74.4" stroke="${LINE}" stroke-width="0.34" stroke-linecap="round"/>
    <line class="brk-e" x1="${bL}" x2="${bL}" y1="72.8" y2="74.4" stroke="${LINE}" stroke-width="0.34" stroke-linecap="round"/>
    <line class="brk-e" x1="${bR}" x2="${bR}" y1="72.8" y2="74.4" stroke="${LINE}" stroke-width="0.34" stroke-linecap="round"/>
  </g>`
  const brkLbl = text('most runs end early', (bL + bR) / 2 + 0.3, 80.4, { size: 2.0, weight: 700, anchor: 'middle', cls: 'brk-lbl' })

  const ext = `<g class="ext">
    <line x1="${CAP_X}" y1="${AXIS_Y}" x2="81.6" y2="${AXIS_Y}" stroke="${LINE}" stroke-width="0.38" stroke-dasharray="1.3 1.3"/>
    <path d="M78.4,62.4 L81.9,64 L78.4,65.6" fill="none" stroke="${LINE}" stroke-width="0.38" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`
  const extLbl = text('longer runs gain little', 73, 80.4, { size: 2.0, weight: 700, anchor: 'middle', cls: 'extLbl' })

  const strip = `<g class="strip">
    <line class="axisL" x1="${AX0}" y1="${AXIS_Y}" x2="${CAP_X}" y2="${AXIS_Y}" stroke="${LINE}" stroke-width="0.38" stroke-linecap="round"/>
    ${axisTicks}
    <line class="capL" x1="${CAP_X}" x2="${CAP_X}" y1="${AXIS_Y}" y2="${AXIS_Y}" stroke="${INK}" stroke-width="0.55" stroke-linecap="round"/>
    <g class="capTxt">${text('80-step budget', CAP_X, 45.6, { size: 1.7, weight: 650, anchor: 'middle' })}</g>
    ${early}${late}${beyond}
    ${bracket}
    ${ext}
  </g>`
  const headL = `<g class="headL">
    ${text('where runs end', 8, 32, { size: 2.0, weight: 650 })}
    ${text('illustrative · §4.4.2', 86, 32, { size: 1.35, fill: MUTED, anchor: 'end', weight: 500 })}
  </g>`

  frame(root, `
    .h { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
  `, `
    <div class="h">More steps do not close the gap</div>
    <svg class="layer" ${LAYER}>${strip}${axisLabels}${headL}${brkLbl}${extLbl}${bars}${xlab}${headR}${noteR}${def}</svg>`)

  const tl = gsap.timeline()

  // Initial states (so every seek reconstructs the same picture).
  gsap.set('.def', { autoAlpha: 0 })
  gsap.set(['.headR', '.xlab', '.noteR', '.headL', '.labL', '.brk-l', '.brk-e', '.brk-lbl', '.extLbl', '.capTxt', '.axisL'], { autoAlpha: 0 })
  gsap.set(['.bar', '.bcap'], { autoAlpha: 0 })
  gsap.set('.bar', { attr: { y: BASE, height: 0 } })
  gsap.set('.bcap', { attr: { y1: BASE, y2: BASE } })
  gsap.set(['.trend', '.dot'], { autoAlpha: 0 })
  gsap.set('.axisL', { attr: { x2: AX0 } })
  gsap.set('.atk', { autoAlpha: 0 })
  gsap.set('.capL', { autoAlpha: 0, attr: { y1: AXIS_Y, y2: AXIS_Y } })
  gsap.set('.tk', { autoAlpha: 0, attr: { y1: AXIS_Y, y2: AXIS_Y } })
  gsap.set('.brk-l', { attr: { x2: bL } })
  gsap.set('.ext', { svgOrigin: `${CAP_X} ${AXIS_Y}`, scaleX: 0, autoAlpha: 0 })

  // ---- Beat 1: more steps do not close the gap (definition chip, three budgets, flat result) -----------------
  tl.fromTo('.def', { autoAlpha: 0, x: 5 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.02))
  tl.to('.headR', { autoAlpha: 1, duration: 0.3 }, T(0, 0.045))
  tl.to('.xlab', { autoAlpha: 1, duration: 0.3 }, T(0, 0.055))
  BUDGETS.forEach((b, i) => {
    const f = 0.065 + i * 0.035
    tl.to(`.bar${i}`, { autoAlpha: 1, attr: { y: top(b.h), height: b.h }, duration: 0.55, ease: 'power2.out' }, T(0, f))
    tl.to(`.bcap${i}`, { autoAlpha: 1, attr: { y1: top(b.h), y2: top(b.h) }, duration: 0.55, ease: 'power2.out' }, T(0, f))
  })
  tl.to('.trend', { autoAlpha: 1, attr: { 'stroke-dashoffset': 0 }, duration: 0.5, ease: 'power2.inOut' }, T(0, 0.19))
  BUDGETS.forEach((_, i) => {
    tl.fromTo(`.dot${i}`, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(2.2)', immediateRender: false }, T(0, 0.215 + i * 0.02))
  })
  tl.fromTo('.noteR', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.29))

  // ---- Beat 2: the budget rarely binds — the strip draws, runs end early, the bracket marks them ---------------
  tl.to('.headL', { autoAlpha: 1, duration: 0.3 }, T(0, 0.34))
  tl.to('.axisL', { autoAlpha: 1, attr: { x2: CAP_X }, duration: 0.4, ease: 'power2.inOut' }, T(0, 0.34))
  tl.to(['.atk', '.labL'], { autoAlpha: 1, duration: 0.25 }, T(0, 0.37))
  tl.to('.capL', { autoAlpha: 1, attr: { y1: 49, y2: 70 }, duration: 0.35, ease: 'power2.out' }, T(0, 0.40))
  tl.to('.capTxt', { autoAlpha: 1, duration: 0.25 }, T(0, 0.44))
  EARLY.forEach((_, i) => {
    tl.to(`.rk-${i}`, { autoAlpha: 1, attr: { y1: AXIS_Y - EARLY[i]![1] }, duration: 0.28, ease: 'power2.out' }, T(0, 0.45 + i * 0.0065))
  })
  LATE.forEach((_, i) => {
    tl.to(`.lk-${i}`, { autoAlpha: 1, attr: { y1: AXIS_Y - LATE[i]![1] }, duration: 0.28, ease: 'power2.out' }, T(0, 0.58 + i * 0.01))
  })
  tl.to('.brk-l', { autoAlpha: 1, attr: { x2: bR }, duration: 0.4, ease: 'power2.inOut' }, T(0, 0.60))
  tl.to('.brk-e', { autoAlpha: 1, duration: 0.2 }, T(0, 0.635))
  tl.fromTo('.brk-lbl', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.645))

  // ---- Beat 3: runs allowed past the budget gain little --------------------------------------------------------
  tl.to('.ext', { autoAlpha: 1, scaleX: 1, duration: 0.42, ease: 'power2.inOut' }, T(0, 0.72))
  BEYOND.forEach((_, i) => {
    tl.to(`.bk-${i}`, { autoAlpha: 1, attr: { y1: AXIS_Y - BEYOND[i]![1] }, duration: 0.28, ease: 'power2.out' }, T(0, 0.745 + i * 0.015))
  })
  tl.fromTo('.extLbl', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.78))

  tl.set({}, {}, T(1))
  return tl
})
