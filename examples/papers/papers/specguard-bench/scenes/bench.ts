import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C } from './paper.ts'

// The dataset page: what SpecGuardBench contains. The left column holds the headline counts (291 tasks from 13
// repositories, 8 types of verification logic) and the three specification categories as one stacked bar. The right
// column lists the eight types of verification logic as labelled tracks, then grows their bars together; a dashed line
// at 50% shows the leading type stops just short of half. The Lite Set (100 cells) closes the page.
//
// Six states, one simple reveal each: tasks (headline and 291), repos (13), types (8 and the eight type rows),
// classes (the stacked category bar and its legend), bars (the eight bars, their counts and the 50% line), lite (the
// 100-cell grid and its labels). Everything revealed stays on screen.

const TASKS = 291
const REPOS = 13
const KINDS = 8

// The three specification categories (§3.3): the whole 291 tasks, split.
const CATS = [
  { name: 'behavioral specifications', n: 228, pct: '78%', fo: 1 },
  { name: 'structural', n: 41, pct: '14%', fo: 0.62 },
  { name: 'implementation constraints', n: 22, pct: '8%', fo: 0.36 },
]

// The eight types of verification logic (Appendix Table 5).
const TYPES = [
  { name: 'functional postcondition', n: 143, pct: '49.1%' },
  { name: 'input validation', n: 52, pct: '17.9%' },
  { name: 'interaction protocol', n: 32, pct: '11.0%' },
  { name: 'interface signature', n: 23, pct: '7.9%' },
  { name: 'state postcondition', n: 18, pct: '6.2%' },
  { name: 'frame condition', n: 14, pct: '4.8%' },
  { name: 'relational property', n: 5, pct: '1.7%' },
  { name: 'call order', n: 2, pct: '0.7%' },
]

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'
const LINE = 'var(--c-line)'

type RectOpts = { cls?: string; fill?: string; stroke?: string; sw?: number; rx?: number; dash?: string; fo?: number }
function rect(x: number, y: number, w: number, h: number, o: RectOpts = {}) {
  return `<rect${o.cls ? ` class="${o.cls}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 1.2}" fill="${o.fill ?? 'none'}"` +
    `${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 0.35}"` : ''}` +
    `${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`
}

type TextOpts = { cls?: string; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; tabular?: boolean }
function text(s: string, x: number, y: number, o: TextOpts = {}) {
  return `<text${o.cls ? ` class="${o.cls}"` : ''} x="${x}" y="${y}" font-size="${o.size ?? 2.2}" font-weight="${o.weight ?? 600}"` +
    ` text-anchor="${o.anchor ?? 'start'}" style="fill:${o.fill ?? INK}${o.tabular ? ';font-variant-numeric:tabular-nums' : ''}">${escape(s)}</text>`
}

// Left column: x 4..56. The stacked bar of the three specification categories.
const BX = 4
const BW = 52
const BG = 0.4
const BAR_Y = 55.0
const BAR_H = 5.4
const inner = BW - BG * (CATS.length - 1)
const cw = CATS.map(c => (inner * c.n) / TASKS)
const cx = CATS.map((_, i) => BX + cw.slice(0, i).reduce((a, b) => a + b, 0) + BG * i)
const LG_Y = [66.6, 73.3, 80.0]

// Right column: x 62..156. Eight rows, one per verification logic type.
const ROW0 = 28.5
const STEP = 5.55
const X0 = 90
const K = 0.3 // layer units per task
const TRACK = 45
const cy = (i: number) => ROW0 + i * STEP
const HALF_X = X0 + (TASKS / 2) * K // 50% of 291 tasks

// Lite Set: a 10 × 10 grid of 100 tasks.
const GX = 62
const GY = 71.5
const PITCH = 0.96

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- Left column: the counts and the specification categories ------------------------------------------------
  const left = `<g class="left">
    <g class="n291">
      ${text(String(TASKS), 4, 23.5, { size: 13.5, weight: 800, tabular: true })}
      ${text('tasks', 30.5, 23.5, { size: 3.6, weight: 650, fill: MUTED })}
    </g>
    <g class="n13">
      ${text(String(REPOS), 4, 37.0, { size: 6.5, weight: 800, tabular: true })}
      ${text('real-world repositories', 4, 41.4, { size: 1.85, fill: MUTED })}
    </g>
    <g class="n8">
      ${text(String(KINDS), 28, 37.0, { size: 6.5, weight: 800, tabular: true })}
      ${text('types of verification logic', 28, 41.4, { size: 1.85, fill: MUTED })}
    </g>
    <g class="cats">
      ${text('specification categories', 4, 52.0, { cls: 'catslab', size: 1.75, fill: MUTED, weight: 650 })}
      ${rect(BX, BAR_Y, BW, BAR_H, { cls: 'strack', fill: LINE, fo: 0.5, rx: 1.4 })}
      ${CATS.map((c, i) => rect(cx[i], BAR_Y, 0, BAR_H, { cls: `seg seg${i}`, fill: C.spec, fo: c.fo, rx: 0.9 })).join('')}
      ${CATS.map((c, i) => `<g class="lg lg${i}">
        ${rect(4, LG_Y[i] - 1.55, 1.7, 1.7, { fill: C.spec, fo: c.fo, rx: 0.4 })}
        ${text(c.name, 7.4, LG_Y[i], { size: 2.0, weight: 600 })}
        ${text(String(c.n), 47, LG_Y[i], { size: 2.0, weight: 750, anchor: 'end', tabular: true })}
        ${text(c.pct, 56, LG_Y[i], { size: 1.9, anchor: 'end', fill: MUTED, tabular: true })}
      </g>`).join('')}
    </g>
  </g>`

  // ---- Right column: the definition of verification logic types and the eight rows ----------------------------
  const chip = `<g class="vlchip">
    <g transform="translate(62 13.8)">
      ${rect(0, 0.3, 6.2, 1.15, { fill: C.spec, rx: 0.575 })}
      ${rect(0, 2.25, 4.3, 1.15, { fill: C.spec, rx: 0.575 })}
      ${rect(0, 4.2, 2.6, 1.15, { fill: C.spec, rx: 0.575 })}
    </g>
    ${text('verification logic types', 70.4, 16.6, { size: 2.5, weight: 750, fill: C.spec })}
    ${text('kinds of property a check asserts', 70.4, 20.5, { size: 1.85, fill: MUTED })}
  </g>`

  const rows = TYPES.map((t, i) => {
    const y = cy(i)
    return `<g class="row">
      <g class="rlab">
        ${text(t.name, 88, y + 0.72, { size: 1.95, weight: 600, anchor: 'end' })}
        ${rect(X0, y - 1.25, TRACK, 2.5, { cls: `trk trk-${i}`, fill: LINE, fo: 0.55, rx: 1.25 })}
      </g>
      ${rect(X0, y - 1.25, 0, 2.5, { cls: `bar bar-${i}`, fill: C.spec, rx: 1.25 })}
      ${text(String(t.n), 143, y + 0.72, { cls: `cnt cnt-${i}`, size: 2.0, weight: 750, anchor: 'end', tabular: true })}
      ${text(t.pct, 156, y + 0.72, { cls: `pct pct-${i}`, size: 1.85, anchor: 'end', fill: MUTED, tabular: true })}
    </g>`
  }).join('')

  const half = `<g class="half">
    <line x1="${HALF_X}" y1="23.9" x2="${HALF_X}" y2="70.2" stroke="${MUTED}" stroke-width="0.26" stroke-dasharray="0.9 0.8"/>
    ${text('50%', HALF_X, 23.2, { size: 1.55, weight: 650, fill: MUTED, anchor: 'middle' })}
  </g>`

  // ---- Lite Set: 100 cells, the 100-task subset for ablations ---------------------------------------------------
  const cells = Array.from({ length: 100 }, (_, k) => {
    const r = Math.floor(k / 10)
    const c = k % 10
    return rect(GX + c * PITCH, GY + r * PITCH, 0.72, 0.72, { cls: 'lc', fill: C.spec, rx: 0.18 })
  }).join('')

  const lite = `<g class="lite">
    ${cells}
    ${text('Lite Set', 75.4, 75.5, { cls: 'lst', size: 2.5, weight: 750, fill: C.spec })}
    ${text('100-task subset for ablations', 75.4, 79.4, { cls: 'lsp', size: 1.85, fill: MUTED })}
  </g>`

  frame(root, `
    .h0 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
    .src { position: absolute; right: 2.5cqw; top: 5.7cqh; font-size: 1.15cqw; color: var(--pm-color-muted); white-space: nowrap; }
  `, `
    <div class="h0">291 tasks from 13 repositories</div>
    <div class="src">§3.3 · Appendix Table 5</div>
    <svg class="layer" ${LAYER}>${left}${chip}${rows}${half}${lite}</svg>`)

  const tl = gsap.timeline()
  gsap.set(['.h0', '.n291', '.n13', '.n8', '.vlchip', '.rlab', '.strack', '.catslab', '.lg', '.half', '.cnt', '.pct', '.lite'], { autoAlpha: 0 })
  gsap.set(['.n291', '.n13', '.n8'], { y: 6 })

  // State 0 — 291 tasks: the headline and the 291 readout.
  tl.to('.h0', { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, T(0, 0))
  tl.to('.n291', { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, T(0, 0))

  // State 1 — 13 real-world repositories: the second readout joins the first.
  tl.to('.n13', { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, T(1, 0))

  // State 2 — 8 types of verification logic: the count, the definition chip and the eight labelled tracks fade in.
  tl.to('.n8', { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out' }, T(2, 0))
  tl.to('.vlchip', { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, T(2, 0))
  tl.to('.rlab', { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, T(2, 0))

  // State 3 — the specification categories: the stacked bar fills as one and its legend fades in beside it.
  tl.to(['.catslab', '.strack'], { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, T(3, 0))
  CATS.forEach((_, i) => {
    tl.to(`.seg${i}`, { attr: { width: cw[i] }, duration: 0.5, ease: 'power2.out' }, T(3, 0))
  })
  tl.to('.lg', { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, T(3, 0))

  // State 4 — the eight types: every bar grows together, with its count, percentage and the 50% line.
  TYPES.forEach((t, i) => {
    tl.to(`.bar-${i}`, { attr: { width: t.n * K }, duration: 0.5, ease: 'power2.out' }, T(4, 0))
  })
  tl.to(['.cnt', '.pct'], { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, T(4, 0))
  tl.to('.half', { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, T(4, 0))

  // State 5 — the Lite Set: the 100-cell grid and its labels fade in together.
  tl.to('.lite', { autoAlpha: 1, duration: 0.45, ease: 'power2.out' }, T(5, 0))

  tl.set({}, {}, T(6))
  return tl
})
