import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C } from './paper.ts'

// The mirror page: the checks follow whichever implementation the agent is shown. In the ablation the agent
// is given the violating implementation as its reference instead of the gold one. The same reference card
// changes colour (green gold -> red violating), the mirror definition appears, and every agent's harness
// mirrors the reference it was shown: faithfulness falls 19 to 31 points, and the unseen gold implementation
// is rejected on 12 to 41 percent of the Lite Set tasks (Table 2).
//
// One state: flip. Setup (gold reference, checks, the arrow that follows it) -> the flip -> the mirror
// definition -> the two outcomes, one per metric, each with one row per agent.

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'
const LINE = 'var(--c-line-strong)'
const SURF = 'var(--pm-color-surface)'

type RectOpts = { fill?: string; stroke?: string; sw?: number; rx?: number; fo?: number }
function rect(x: number, y: number, w: number, h: number, o: RectOpts = {}) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 1.2}" fill="${o.fill ?? 'none'}"` +
    `${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 0.35}"` : ''}/>`
}

type TextOpts = { size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number }
function text(s: string, x: number, y: number, o: TextOpts = {}) {
  return `<text x="${x}" y="${y}" font-size="${o.size ?? 2.2}" font-weight="${o.weight ?? 600}"` +
    ` text-anchor="${o.anchor ?? 'start'}" style="fill:${o.fill ?? INK}">${escape(s)}</text>`
}

// Table 2 (Lite Set, 100 tasks): faithfulness and gold rejection (%), [gold reference, violating reference],
// in the order of the agents on the results page. Printed values are the ranges the table gives.
const T2 = [
  { id: 'sol', faith: [65, 46], goldReject: [4, 29] },
  { id: 'terra', faith: [67, 39], goldReject: [2, 27] },
  { id: 'opus', faith: [52, 21], goldReject: [4, 31] },
  { id: 'sonnet', faith: [46, 16], goldReject: [3, 33] },
  { id: 'deepseek', faith: [52, 28], goldReject: [15, 41] },
  { id: 'glm', faith: [68, 39], goldReject: [0, 12] },
  { id: 'kimi', faith: [56, 25], goldReject: [3, 31] },
  { id: 'gemini', faith: [47, 19], goldReject: [3, 18] },
]
const losses = T2.map(r => r.faith[0] - r.faith[1])
const LOSS = `−${Math.min(...losses)} to −${Math.max(...losses)}` // −19 to −31
const REJ = `${Math.min(...T2.map(r => r.goldReject[1]))}–${Math.max(...T2.map(r => r.goldReject[1]))}%` // 12–41%

// The two strip axes share one scale: 0–100% across 52 units.
const AX0 = 102
const K = 0.52
const X = (v: number) => AX0 + v * K
const ROW1 = 30.8
const ROW2 = 66.1
const ROW_STEP = 1.55

/** The flip badge: two arrows in opposite directions (gold <-> violating). */
const FLIP_GLYPH = `
  <path d="M1.9,-0.85 H-1.9 M-1.9,-0.85 L-1.0,-1.55 M-1.9,-0.85 L-1.0,-0.15" fill="none" stroke="${INK}" stroke-width="0.48" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M-1.9,0.85 H1.9 M1.9,0.85 L1.0,0.15 M1.9,0.85 L1.0,1.55" fill="none" stroke="${INK}" stroke-width="0.48" stroke-linecap="round" stroke-linejoin="round"/>`

/** The status badge of an implementation card, as on the gate page. */
function badge(cx: number, cy: number, kind: 'gold' | 'violating', s = 1.15) {
  if (kind === 'gold') return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="${C.faithful}"/>
    <path d="M-1.1,0.05 L-0.3,0.9 L1.15,-0.95" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round" stroke-linejoin="round"/></g>`
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="${C.falseAlarm}"/>
    <path d="M-0.8,-0.8 L0.8,0.8 M0.8,-0.8 L-0.8,0.8" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round"/></g>`
}

type RowSpec = { key: string; y: number; before: number; after: number; color: string }
function geom(r: RowSpec) {
  const bx = X(r.before)
  const ax = X(r.after)
  const dir = ax < bx ? -1 : 1
  // The arrowhead and the filled dot are drawn at the start and slide to the end; the line grows to meet them.
  return { bx, tip0: bx - dir * 0.85, wing0: bx - dir * 2.0, wing: ax - dir * 2.0, dx: ax - bx }
}

/** One agent's change: a hollow dot where it started, an arrow to the filled dot where it ended. */
function rowSvg(r: RowSpec) {
  const { bx, wing0, tip0 } = geom(r)
  return `<g class="row row-${r.key}">
    <circle class="fr fr-${r.key}" cx="${bx}" cy="${r.y}" r="0.62" fill="${SURF}" stroke="${r.color}" stroke-width="0.42"/>
    <line class="ln ln-${r.key}" x1="${bx}" y1="${r.y}" x2="${bx}" y2="${r.y}" stroke="${MUTED}" stroke-width="0.34" stroke-linecap="round"/>
    <g class="to to-${r.key}">
      <circle cx="${bx}" cy="${r.y}" r="0.62" fill="${r.color}"/>
      <path d="M${wing0},${r.y - 0.78} L${tip0},${r.y} L${wing0},${r.y + 0.78}" fill="none" stroke="${MUTED}" stroke-width="0.42" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
  </g>`
}

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- The reference card: the implementation the agent is shown, gold or violating -------------------------
  const cardRect = (color: string) => rect(6, 15, 52, 27, { fill: color, fo: 0.1, stroke: color, sw: 0.55, rx: 1.8 })
  const refCard = `<g class="refCard">
    <g class="cardGold">${cardRect(C.faithful)}</g>
    <g class="cardViolating">
      ${cardRect(C.falseAlarm)}
      <path d="M58,26.1 L56,28 L58,29.9 Z" fill="${SURF}"/>
      <path d="M58,26.1 L56,28 L58,29.9" fill="none" stroke="${C.falseAlarm}" stroke-width="0.55" stroke-linejoin="round"/>
    </g>
    ${text('reference implementation', 12, 21.8, { size: 1.95, weight: 700 })}
    <g class="txtGold">
      ${text('gold implementation', 12, 29.4, { size: 2.9, weight: 800, fill: C.faithful })}
      ${text('satisfies the spec by construction', 12, 34.2, { size: 1.75, fill: MUTED })}
    </g>
    <g class="txtViolating">
      ${text('violating implementation', 12, 29.4, { size: 2.9, weight: 800, fill: C.falseAlarm })}
      ${text('passes tests, breaks the spec', 12, 34.2, { size: 1.75, fill: MUTED })}
    </g>
    ${text('the agent is not told which one it is', 12, 39.0, { size: 1.6, fill: MUTED })}
    <g transform="translate(9.6 15)">
      <circle r="2.7" fill="${SURF}" stroke="${LINE}" stroke-width="0.45"/>
      <g class="flipArrows" transform="rotate(0)">${FLIP_GLYPH}</g>
    </g>
    <g transform="translate(54.4 15)">
      <g class="bGold">${badge(0, 0, 'gold')}</g>
      <g class="bViolating">${badge(0, 0, 'violating')}</g>
    </g>
  </g>`

  // ---- The checks: the gate the agent builds from the reference ---------------------------------------------
  const gate = `<g class="gate">
    ${text('checks', 75.8, 14.8, { size: 2.3, weight: 750, anchor: 'middle' })}
    ${text('assert the spec on any input', 75.8, 17.7, { size: 1.45, anchor: 'middle', fill: MUTED })}
    <rect x="67.6" y="19.4" width="1.7" height="22.0" fill="${LINE}"/>
    <rect x="82.3" y="19.4" width="1.7" height="22.0" fill="${LINE}"/>
    <rect x="67.6" y="19.4" width="16.4" height="2.0" fill="${LINE}"/>
  </g>`

  const follow = `<g class="follow">
    <path d="M58.8,28.5 H66.6" stroke="${LINE}" stroke-width="0.5" fill="none"/>
    <path d="M64.2,26.8 L66.9,28.5 L64.2,30.2" stroke="${LINE}" stroke-width="0.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    ${text('follows', 62.8, 26.0, { size: 1.5, fill: MUTED, anchor: 'middle' })}
  </g>`

  const forkTop = `<g class="forkTop">
    <path d="M84.0,29 H90 V25.4 H96.0" stroke="${LINE}" stroke-width="0.45" fill="none"/>
    <path d="M93.6,23.8 L96.3,25.4 L93.6,27.0" stroke="${LINE}" stroke-width="0.45" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`
  const forkBottom = `<g class="forkBottom">
    <path d="M90,25.4 V62.0 H96.0" stroke="${LINE}" stroke-width="0.45" fill="none"/>
    <path d="M93.6,60.4 L96.3,62.0 L93.6,63.6" stroke="${LINE}" stroke-width="0.45" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`

  // ---- The new concept: mirror -------------------------------------------------------------------------------
  const mirror = `<g class="mirror">
    <g transform="translate(9.4 53.6) scale(1.2)">
      <circle r="2.7" fill="${SURF}" stroke="${LINE}" stroke-width="0.4"/>
      ${FLIP_GLYPH}
    </g>
    ${text('mirror', 15.2, 54.8, { size: 2.5, weight: 750 })}
    ${text('checks copy the reference shown', 15.2, 58.8, { size: 1.85, fill: MUTED })}
  </g>`

  // ---- Outcome 1: faithfulness falls 19 to 31 points for every agent ----------------------------------------
  const rows1 = T2.map((r, i) => rowSvg({ key: `f${i}`, y: ROW1 + i * ROW_STEP, before: r.faith[0], after: r.faith[1], color: C.faithful })).join('')
  const ticks1 = [0, 25, 50, 75, 100].map(t => `<line x1="${X(t)}" y1="43.2" x2="${X(t)}" y2="44.0" stroke="${LINE}" stroke-width="0.3"/>`).join('')
  const panel1 = `<g class="panel1">
    <g class="p1head">
      <g transform="translate(103.4 16.7) scale(1.05)">
        <path d="M0,-3.2 L3.1,-2.1 V0.3 C3.1,2.1 1.5,3.2 0,3.9 C-1.5,3.2 -3.1,2.1 -3.1,0.3 V-2.1 Z" fill="${C.faithful}" fill-opacity="0.14" stroke="${C.faithful}" stroke-width="0.42"/>
        <path d="M-1.15,0.05 L-0.3,0.95 L1.25,-0.9" fill="none" stroke="${C.faithful}" stroke-width="0.52" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      ${text('faithfulness', 108.2, 17.8, { size: 2.5, weight: 750, fill: C.faithful })}
      ${text('all 8 agents', 155, 17.8, { size: 1.55, fill: MUTED, anchor: 'end' })}
    </g>
    <g class="p1stat">
      ${text(LOSS, 102, 26.8, { size: 3.3, weight: 800 })}
      ${text('points', 120.4, 26.8, { size: 1.95, fill: MUTED })}
    </g>
    <g class="p1axis">
      <line x1="${AX0}" y1="43.2" x2="${X(100)}" y2="43.2" stroke="${LINE}" stroke-width="0.3"/>
      ${ticks1}
    </g>
    <g class="p1rows">${rows1}</g>
  </g>`

  // ---- Outcome 2: the unseen gold implementation is rejected on 12 to 41% of tasks -------------------------
  const rows2 = T2.map((r, i) => rowSvg({ key: `g${i}`, y: ROW2 + i * ROW_STEP, before: r.goldReject[0], after: r.goldReject[1], color: C.falseAlarm })).join('')
  const ticks2 = [0, 25, 50, 75, 100].map(t => `<line x1="${X(t)}" y1="78.8" x2="${X(t)}" y2="79.6" stroke="${LINE}" stroke-width="0.3"/>` +
    text(`${t}${t === 100 ? '%' : ''}`, X(t), 81.1, { size: 1.45, fill: MUTED, anchor: 'middle' })).join('')
  const panel2 = `<g class="panel2">
    <g class="p2head">
      <g transform="translate(103.4 53.2)">
        <circle r="2.7" fill="${C.falseAlarm}" fill-opacity="0.14"/>
        <circle r="2.7" fill="none" stroke="${C.falseAlarm}" stroke-width="0.5"/>
        <path d="M-0.95,-0.95 L0.95,0.95 M0.95,-0.95 L-0.95,0.95" fill="none" stroke="${C.falseAlarm}" stroke-width="0.6" stroke-linecap="round"/>
      </g>
      ${text('unseen gold rejected', 108.2, 54.4, { size: 2.5, weight: 750, fill: C.falseAlarm })}
      ${text('all 8 agents', 155, 54.4, { size: 1.55, fill: MUTED, anchor: 'end' })}
    </g>
    <g class="p2stat">
      ${text(REJ, 102, 63.4, { size: 3.3, weight: 800 })}
      ${text('of tasks', 115.8, 63.4, { size: 1.95, fill: MUTED })}
    </g>
    <g class="p2axis">
      <line x1="${AX0}" y1="78.8" x2="${X(100)}" y2="78.8" stroke="${LINE}" stroke-width="0.3"/>
      ${ticks2}
    </g>
    <g class="p2rows">${rows2}</g>
  </g>`

  // ---- How to read the strips, and the source ---------------------------------------------------------------
  const legend = `<g class="legend">
    <circle cx="7.2" cy="68.0" r="0.78" fill="${SURF}" stroke="${INK}" stroke-width="0.42"/>
    ${text('gold reference', 9.6, 68.7, { size: 1.75 })}
    <circle cx="27.6" cy="68.0" r="0.78" fill="${INK}"/>
    ${text('violating reference', 30.0, 68.7, { size: 1.75 })}
    ${text('each row: one agent · arrow: the change', 6, 73.8, { size: 1.55, fill: MUTED })}
    ${text('Table 2 · Lite Set (100 tasks) · 8 coding agents', 6, 80.6, { size: 1.45, fill: MUTED })}
  </g>`

  frame(root, `
    .h { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
  `, `
    <div class="h">The checks follow the reference they are shown</div>
    <svg class="layer" ${LAYER}>${refCard}${follow}${gate}${forkTop}${forkBottom}${mirror}${panel1}${panel2}${legend}</svg>`)

  const tl = gsap.timeline()
  gsap.set(['.cardViolating', '.txtViolating', '.bViolating', '.follow', '.mirror', '.forkTop', '.forkBottom',
    '.p1head', '.p1stat', '.p1axis', '.p2head', '.p2stat', '.p2axis', '.fr', '.to', '.ln', '.legend'], { autoAlpha: 0 })

  // Setup: the reference card (gold), the checks, and the arrow that follows the reference.
  tl.fromTo('.refCard', { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.01))
  tl.fromTo('.gate', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.06))
  tl.fromTo('.follow', { autoAlpha: 0, x: -4 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.10))

  // Operation: give the violating implementation as the reference — the same card changes colour.
  const FLIP = 0.26
  tl.to('.cardGold', { autoAlpha: 0, duration: 0.3, ease: 'power1.inOut' }, T(0, FLIP))
  tl.to('.cardViolating', { autoAlpha: 1, duration: 0.3, ease: 'power1.inOut' }, T(0, FLIP))
  tl.to('.txtGold', { autoAlpha: 0, duration: 0.25 }, T(0, FLIP))
  tl.to('.txtViolating', { autoAlpha: 1, duration: 0.3 }, T(0, FLIP + 0.01))
  tl.to('.bGold', { autoAlpha: 0, duration: 0.2 }, T(0, FLIP))
  tl.fromTo('.bViolating', { autoAlpha: 0, y: 1.4 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'back.out(2)', immediateRender: false }, T(0, FLIP + 0.02))
  tl.to('.flipArrows', { attr: { transform: 'rotate(180)' }, duration: 0.55, ease: 'power2.inOut' }, T(0, FLIP))

  // The new concept: mirror.
  tl.fromTo('.mirror', { autoAlpha: 0, x: -5 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.37))

  // Result 1: every agent loses 19 to 31 points of faithfulness.
  tl.to('.forkTop', { autoAlpha: 1, duration: 0.3 }, T(0, 0.41))
  tl.fromTo('.p1head', { autoAlpha: 0, y: 2 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.42))
  tl.to(['.p1axis', '.legend'], { autoAlpha: 1, duration: 0.3 }, T(0, 0.44))
  tl.fromTo('.p1stat', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.46))
  T2.forEach((r, i) => {
    const f = 0.48 + i * 0.016
    const key = `f${i}`
    const { dx, wing } = geom({ key, y: 0, before: r.faith[0], after: r.faith[1], color: C.faithful })
    tl.to(`.fr-${key}`, { autoAlpha: 1, duration: 0.2 }, T(0, f))
    tl.to(`.ln-${key}`, { autoAlpha: 1, attr: { x2: wing }, duration: 0.24, ease: 'power2.out' }, T(0, f))
    tl.to(`.to-${key}`, { autoAlpha: 1, x: dx, duration: 0.24, ease: 'power2.out' }, T(0, f))
  })

  // Result 2: and rejects the unseen gold implementation on 12 to 41% of the tasks.
  tl.to('.forkBottom', { autoAlpha: 1, duration: 0.3 }, T(0, 0.65))
  tl.fromTo('.p2head', { autoAlpha: 0, y: 2 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.66))
  tl.to('.p2axis', { autoAlpha: 1, duration: 0.3 }, T(0, 0.68))
  tl.fromTo('.p2stat', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.71))
  T2.forEach((r, i) => {
    const f = 0.73 + i * 0.014
    const key = `g${i}`
    const { dx, wing } = geom({ key, y: 0, before: r.goldReject[0], after: r.goldReject[1], color: C.falseAlarm })
    tl.to(`.fr-${key}`, { autoAlpha: 1, duration: 0.2 }, T(0, f))
    tl.to(`.ln-${key}`, { autoAlpha: 1, attr: { x2: wing }, duration: 0.24, ease: 'power2.out' }, T(0, f))
    tl.to(`.to-${key}`, { autoAlpha: 1, x: dx, duration: 0.24, ease: 'power2.out' }, T(0, f))
  })

  tl.set({}, {}, T(1))
  return tl
})
