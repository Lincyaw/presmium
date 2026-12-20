import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C } from './paper.ts'

// The construction page: a funnel from FeatureBench to the 291 tasks. Five segments land one after the next, left to
// right, each after the operation that feeds it:
//   1. FeatureBench, the source: 30 instances.
//   2. One specification split into atomic specifications: 953.
//   3. A violation injected beside the gold implementation, with a differential witness that separates the two.
//   4. Two small gates: the original tests miss it, and an audit from another model family confirms it breaks that
//      specification alone.
//   5. 346 survive; their sibling violations become the valid alternatives, leaving 291 tasks.
//
// One state: funnel (setup -> operation -> result -> hold).

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'
const LINE = 'var(--c-line-strong)'
const SURF = 'var(--c-surface)'
const SUNK = 'var(--c-sunk)'

type RectOpts = { cls?: string; fill?: string; stroke?: string; sw?: number; rx?: number; dash?: string; fo?: number }
function rect(x: number, y: number, w: number, h: number, o: RectOpts = {}) {
  return `<rect${o.cls ? ` class="${o.cls}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 1.2}" fill="${o.fill ?? 'none'}"` +
    `${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 0.35}"` : ''}` +
    `${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`
}

type TextOpts = { size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; mono?: boolean }
function text(s: string, x: number, y: number, o: TextOpts = {}) {
  return `<text x="${x}" y="${y}" font-size="${o.size ?? 2.2}" font-weight="${o.weight ?? 600}"` +
    ` text-anchor="${o.anchor ?? 'start'}" style="fill:${o.fill ?? INK}${o.mono ? ';font-family:var(--pm-font-mono)' : ''}">${escape(s)}</text>`
}

// ---- Funnel geometry: a horizontal band tapering from 36 to 20 units tall, five segments with 2-unit gaps -----------
const FX0 = 6, FX1 = 156
const top = (x: number) => 32 + ((x - FX0) * 8) / (FX1 - FX0)
const bot = (x: number) => 68 - ((x - FX0) * 8) / (FX1 - FX0)
const band = (x0: number, x1: number) =>
  `<path d="M${x0},${top(x0).toFixed(2)} L${x1},${top(x1).toFixed(2)} L${x1},${bot(x1).toFixed(2)} L${x0},${bot(x0).toFixed(2)} Z" fill="${SUNK}"/>`

// ---- Line icons, one drawing per concept -----------------------------------------------------------------------------
/** FeatureBench: a stack of documents. */
const docs = (cx: number, cy: number, s: number) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <rect x="-2.3" y="-4.7" width="6.2" height="7.6" rx="0.8" fill="${SURF}" stroke="${MUTED}" stroke-width="0.42"/>
  <rect x="-3.9" y="-2.9" width="6.2" height="7.6" rx="0.8" fill="${SURF}" stroke="${INK}" stroke-width="0.48"/>
  <path d="M-2.5,-0.8 H0.7 M-2.5,0.7 H0.7 M-2.5,2.2 H-0.7" fill="none" stroke="${INK}" stroke-width="0.4" stroke-linecap="round"/>
</g>`

/** Differential witness: one input forks into two outputs. */
const forkIcon = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})">
  <path d="M0.2,0 H2.4 M2.4,0 C3.8,0 3.8,-1.55 5.2,-1.55 M2.4,0 C3.8,0 3.8,1.55 5.2,1.55" fill="none" stroke="${C.missed}" stroke-width="0.46" stroke-linecap="round"/>
  <circle cx="5.8" cy="-1.55" r="0.7" fill="${C.missed}"/>
  <circle cx="5.8" cy="1.55" r="0.7" fill="${C.missed}"/>
</g>`

/** Audit: a stamp of another model family. */
const stamp = (cx: number, cy: number, s: number) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <path d="M-0.9,1 V-0.4 C-0.9,-1 -1.5,-1.2 -1.5,-1.9 C-1.5,-2.5 -1,-2.8 -0.3,-2.8 H0.3 C1,-2.8 1.5,-2.5 1.5,-1.9 C1.5,-1.2 0.9,-1 0.9,-0.4 V1" fill="none" stroke="${INK}" stroke-width="0.46" stroke-linecap="round" stroke-linejoin="round"/>
  <rect x="-2.3" y="1" width="4.6" height="2.1" rx="0.55" fill="none" stroke="${INK}" stroke-width="0.46"/>
  <path d="M-0.85,2.05 L-0.2,2.7 L0.95,1.55" fill="none" stroke="${INK}" stroke-width="0.42" stroke-linecap="round" stroke-linejoin="round"/>
</g>`

/** Existing tests: three checked rows. */
const testsIcon = (cx: number, cy: number, s: number) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  ${[-1.65, 0, 1.65].map(y => `<circle cx="-1.8" cy="${y}" r="0.34" fill="${LINE}"/>
    <path d="M-1.1,${y} H0.15" fill="none" stroke="${LINE}" stroke-width="0.42" stroke-linecap="round"/>
    <path d="M0.6,${y} l0.42,0.42 l0.8,-0.9" fill="none" stroke="${LINE}" stroke-width="0.42" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}
</g>`

/** An atomic specification: the blue specification card. */
const specIcon = (cx: number, cy: number, s: number) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <rect x="-2.6" y="-3.2" width="5.2" height="6.4" rx="0.6" fill="${C.spec}" fill-opacity="0.1" stroke="${C.spec}" stroke-width="0.44"/>
  <path d="M-2.35,-1.2 V1.4" stroke="${C.spec}" stroke-width="0.8"/>
  <path d="M-0.9,-1.4 h2.4 M-0.9,-0.2 h2.4 M-0.9,1 h1.6" fill="none" stroke="${C.spec}" stroke-width="0.34" stroke-linecap="round"/>
</g>`

/** Badges at the top-right corner of an implementation card. */
const badgeGold = (cx: number, cy: number, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <circle r="2.15" fill="${C.faithful}" stroke="${SURF}" stroke-width="0.8"/>
  <path d="M-0.95,0.05 L-0.25,0.8 L1,-0.8" fill="none" stroke="#ffffff" stroke-width="0.62" stroke-linecap="round" stroke-linejoin="round"/>
</g>`
const badgeViol = (cx: number, cy: number, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <circle r="2.15" fill="${SURF}" stroke="${C.falseAlarm}" stroke-width="0.55"/>
  <path d="M-0.75,-0.75 L0.75,0.75 M0.75,-0.75 L-0.75,0.75" fill="none" stroke="${C.falseAlarm}" stroke-width="0.62" stroke-linecap="round"/>
</g>`
const badgeAlt = (cx: number, cy: number, s = 1) => `<g transform="translate(${cx} ${cy}) scale(${s})">
  <circle r="2.4" fill="${SURF}" stroke="${C.faithful}" stroke-width="0.42" stroke-dasharray="0.7 0.5"/>
  <text x="0" y="0.8" font-size="2.3" font-weight="700" text-anchor="middle" style="fill:${C.faithful}">≈</text>
</g>`

const cardLines = (x: number, y: number, w: number) =>
  `<path d="M${x + 2.1},${y + 3.4} H${x + w - 2.6} M${x + 2.1},${y + 5.4} H${x + w - 3.8}" fill="none" stroke="#ffffff" stroke-opacity="0.78" stroke-width="0.5" stroke-linecap="round"/>`

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- Definition strips for the three concepts introduced on this page -------------------------------------------
  const def0 = `<g class="def0">
    ${docs(12, 18.8, 1)}
    ${text('FeatureBench', 17.6, 18.4, { size: 2.5, weight: 750 })}
    ${text('source of feature specifications', 17.6, 22.4, { size: 1.85, fill: MUTED })}
  </g>`
  const def1 = `<g class="def1">
    ${forkIcon(54.4, 18.8, 1.45)}
    ${text('differential witness', 65.6, 18.4, { size: 2.5, weight: 750, fill: C.missed })}
    ${text('an input where the two differ', 65.6, 22.4, { size: 1.85, fill: MUTED })}
  </g>`
  const def2 = `<g class="def2">
    ${stamp(104.8, 18.8, 1.35)}
    ${text('audit', 112.4, 18.4, { size: 2.5, weight: 750 })}
    ${text('a second model confirms', 112.4, 22.4, { size: 1.85, fill: MUTED })}
  </g>`

  // ---- Segment 1: FeatureBench, 30 instances -----------------------------------------------------------------------
  const s1 = `<g class="seg s1">
    ${band(6, 28)}
    ${docs(17, 40.2, 0.95)}
    ${text('30', 17, 52.5, { size: 5.4, weight: 800, anchor: 'middle' })}
    ${text('instances', 17, 57.6, { size: 1.9, fill: MUTED, anchor: 'middle' })}
  </g>`

  // ---- Segment 2: one specification splits into 953 atomic specifications ------------------------------------------
  const atoms = Array.from({ length: 8 }, (_, i) => {
    const x = 40.9 + i * 2.25
    return `<rect class="atom" x="${x.toFixed(2)}" y="40.9" width="1.7" height="3" rx="0.35" fill="${C.spec}" fill-opacity="0.16" stroke="${C.spec}" stroke-width="0.3"/>`
  }).join('')
  const s2 = `<g class="seg s2">
    ${band(30, 60)}
    ${specIcon(35.2, 42.4, 1)}
    <path class="fan" d="M37.9,42.4 L40.4,41.2 M37.9,42.4 H40.4 M37.9,42.4 L40.4,43.6" fill="none" stroke="${C.spec}" stroke-width="0.28" stroke-linecap="round" stroke-opacity="0.7"/>
    ${atoms}
    <g class="count2">
      ${text('953', 45, 52.5, { size: 5.4, weight: 800, anchor: 'middle' })}
      ${text('atomic specifications', 45, 57.6, { size: 1.9, fill: MUTED, anchor: 'middle' })}
    </g>
  </g>`

  // ---- Segment 3: the gold implementation, the injected violation, and the witness that separates them -------------
  const GOLD = { x: 63.1, y: 48.4, w: 12.2, h: 8.8 }
  const VIOL = { x: 78.7, y: 48.4, w: 12.2, h: 8.8 }
  const s3 = `<g class="seg s3">
    ${band(62, 112)}
    <g class="gold">
      ${rect(GOLD.x, GOLD.y, GOLD.w, GOLD.h, { fill: C.faithful, rx: 1.4 })}
      ${cardLines(GOLD.x, GOLD.y, GOLD.w)}
      ${badgeGold(GOLD.x + GOLD.w, GOLD.y)}
    </g>
    <g class="viol">
      ${rect(VIOL.x, VIOL.y, VIOL.w, VIOL.h, { fill: C.falseAlarm, rx: 1.4 })}
      ${cardLines(VIOL.x, VIOL.y, VIOL.w)}
      <path d="M83.2,57.2 L84.8,55.4 L86.4,57.2 Z" fill="${SUNK}"/>
      ${badgeViol(VIOL.x + VIOL.w, VIOL.y)}
    </g>
    <g class="inputlbl">
      <circle cx="63.8" cy="42.6" r="0.95" fill="${C.missed}"/>
      ${text('input', 63.8, 39.9, { size: 1.65, fill: C.missed })}
    </g>
    <path class="fork" d="M63.8,42.6 H77 M77,42.6 C77,45.8 69.2,44.4 69.2,47.9 M77,42.6 C77,45.8 84.8,44.4 84.8,47.9" fill="none" stroke="${C.missed}" stroke-width="0.62" stroke-linecap="round"/>
    <path class="heads" d="M68.3,47 L69.2,48.2 L70.1,47 M83.9,47 L84.8,48.2 L85.7,47" fill="none" stroke="${C.missed}" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round"/>
    <g class="cardlbl">
      ${text('gold', 69.2, 61.2, { size: 1.85, weight: 650, anchor: 'middle' })}
      ${text('violating', 84.8, 61.2, { size: 1.85, weight: 650, anchor: 'middle' })}
    </g>
  </g>`

  // ---- The two small gates between synthesis and the survivors ------------------------------------------------------
  const gate = (cls: string, cx: number, icon: string) => `<g class="gate ${cls}">
    <rect x="${cx - 3}" y="43.5" width="1.05" height="12.5" fill="${LINE}"/>
    <rect x="${cx + 1.95}" y="43.5" width="1.05" height="12.5" fill="${LINE}"/>
    <rect x="${cx - 3}" y="43.5" width="6" height="1.4" fill="${LINE}"/>
    ${icon}
  </g>`
  const g1 = gate('g1', 100.2, testsIcon(100.2, 51.4, 0.92))
  const g2 = gate('g2', 107.8, stamp(107.8, 51.2, 0.82))
  const glab1 = `<g class="glab1">${text('original tests miss it', 100.2, 32, { size: 1.85, weight: 650, anchor: 'middle' })}</g>`
  const glab2 = `<g class="glab2">${text('audit confirms', 107.8, 35.6, { size: 1.85, weight: 650, anchor: 'middle' })}</g>`

  // ---- Segment 4: 346 survive; segment 5: 291 tasks -----------------------------------------------------------------
  const s4 = `<g class="seg s4">
    ${band(114, 134)}
    <g class="count4">
      ${text('346', 124, 52.5, { size: 5.4, weight: 800, anchor: 'middle' })}
      ${text('survive', 124, 57.6, { size: 1.9, fill: MUTED, anchor: 'middle' })}
    </g>
  </g>`
  const s5 = `<g class="seg s5">
    ${band(136, 156)}
    <g class="count5">
      ${text('291', 146, 52.5, { size: 5.4, weight: 800, anchor: 'middle' })}
      ${text('tasks', 146, 57.6, { size: 1.9, fill: MUTED, anchor: 'middle' })}
    </g>
  </g>`

  // ---- Under the funnel: what each step did, and the sibling violation that becomes a valid alternative ---------------
  const cap0 = `<g class="cap0">${text('split into atomic specifications', 45, 71.5, { size: 1.85, fill: MUTED, anchor: 'middle' })}</g>`
  const cap1 = `<g class="cap1">${text('inject violation + witness', 78, 71.5, { size: 1.85, fill: MUTED, anchor: 'middle' })}</g>`
  const cap2 = `<g class="cap2">${text('synthesis + audit', 124, 71.5, { size: 1.85, fill: MUTED, anchor: 'middle' })}</g>`

  const SIB = { x: 133, y: 64.6, w: 8.4, h: 6.4 }
  const ALT = { x: 146.2, y: 64.6, w: 8.4, h: 6.4 }
  const lead = `<path class="lead" d="M137.2,59.6 V64.1" fill="none" stroke="${LINE}" stroke-width="0.25" stroke-dasharray="0.6 0.8"/>`
  const sib = `<g class="sib">
    ${rect(SIB.x, SIB.y, SIB.w, SIB.h, { fill: C.falseAlarm, rx: 1.2 })}
    <path d="M${SIB.x + 1.6},${SIB.y + 2.8} H${SIB.x + SIB.w - 2.4} M${SIB.x + 1.6},${SIB.y + 4.5} H${SIB.x + SIB.w - 3.4}" fill="none" stroke="#ffffff" stroke-opacity="0.78" stroke-width="0.46" stroke-linecap="round"/>
    ${badgeViol(SIB.x + SIB.w, SIB.y, 0.72)}
  </g>`
  const sibarrow = `<path class="sibarrow" d="M142.6,67.8 H145.3 M144.2,66.6 L145.6,67.8 L144.2,69" fill="none" stroke="${LINE}" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round"/>`
  const alt = `<g class="alt">
    ${rect(ALT.x, ALT.y, ALT.w, ALT.h, { fill: C.faithful, fo: 0.1, stroke: C.faithful, sw: 0.45, rx: 1.2, dash: '1.2 0.8' })}
    <path d="M${ALT.x + 1.6},${ALT.y + 2.8} H${ALT.x + ALT.w - 2.4} M${ALT.x + 1.6},${ALT.y + 4.5} H${ALT.x + ALT.w - 3.4}" fill="none" stroke="${C.faithful}" stroke-opacity="0.6" stroke-width="0.46" stroke-linecap="round"/>
    ${badgeAlt(ALT.x + ALT.w, ALT.y, 0.72)}
  </g>`
  const sibcap = `<g class="sibcap">
    ${text('sibling violations', 144, 77.2, { size: 1.75, fill: MUTED, anchor: 'middle' })}
    ${text('→ valid alternatives', 144, 80.4, { size: 1.75, fill: MUTED, anchor: 'middle' })}
  </g>`
  const src = `<g class="src">${text('§3.3 · FeatureBench · 13 repositories', 8, 80.4, { size: 1.6, fill: MUTED })}</g>`

  frame(root, `
    .h0 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
  `, `
    <div class="h0">Built automatically from FeatureBench</div>
    <svg class="layer" ${LAYER}>
      ${def0}${def1}${def2}
      ${s1}${s2}${s3}${s4}${s5}
      ${g1}${g2}${glab1}${glab2}
      ${cap0}${cap1}${cap2}
      ${lead}${sib}${sibarrow}${alt}${sibcap}${src}
    </svg>`)

  const tl = gsap.timeline()
  gsap.set(['.h0', '.def0', '.def1', '.def2', '.seg', '.fan', '.atom', '.count2', '.count4', '.count5',
    '.gold', '.viol', '.inputlbl', '.heads', '.cardlbl', '.gate', '.glab1', '.glab2',
    '.cap0', '.cap1', '.cap2', '.lead', '.sib', '.alt', '.sibcap', '.src'], { autoAlpha: 0 })
  gsap.set(['.fork', '.sibarrow'], { drawSVG: 0 })
  gsap.set('.atom', { scale: 0.4, transformOrigin: '50% 50%' })

  // Setup — FeatureBench, the source of the specifications: 30 instances.
  tl.to('.h0', { autoAlpha: 1, duration: 0.2 }, T(0, 0))
  tl.fromTo('.s1', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.02))
  tl.fromTo('.def0', { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.045))

  // Split — one specification becomes 953 atomic specifications.
  tl.fromTo('.s2', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.105))
  tl.to('.fan', { autoAlpha: 1, duration: 0.3 }, T(0, 0.115))
  tl.to('.atom', { autoAlpha: 1, scale: 1, duration: 0.32, stagger: 0.035, ease: 'back.out(1.8)' }, T(0, 0.125))
  tl.fromTo('.count2', { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', immediateRender: false }, T(0, 0.16))
  tl.fromTo('.cap0', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.175))

  // Inject — the gold implementation, the violation injected beside it, and the witness that separates them.
  tl.fromTo('.s3', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.225))
  tl.fromTo('.gold', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.235))
  tl.fromTo('.viol', { autoAlpha: 0, scale: 0.82, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.42, ease: 'back.out(1.7)', immediateRender: false }, T(0, 0.27))
  tl.to('.inputlbl', { autoAlpha: 1, duration: 0.25 }, T(0, 0.31))
  tl.to('.fork', { drawSVG: '100%', duration: 0.55, ease: 'power2.inOut' }, T(0, 0.325))
  tl.to('.heads', { autoAlpha: 1, duration: 0.2 }, T(0, 0.36))
  tl.fromTo('.def1', { autoAlpha: 0, y: -5 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.335))
  tl.to('.cardlbl', { autoAlpha: 1, duration: 0.3 }, T(0, 0.37))
  tl.fromTo('.cap1', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.39))

  // Filter — the original tests miss it, and an audit from another model family confirms it breaks that spec alone.
  tl.fromTo('.g1', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.465))
  tl.fromTo('.glab1', { autoAlpha: 0, y: -3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.55))
  tl.fromTo('.g2', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.64))
  tl.fromTo('.def2', { autoAlpha: 0, x: 6 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.68))
  tl.fromTo('.glab2', { autoAlpha: 0, y: -3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.73))

  // Survive — 346 candidates pass synthesis and the audit.
  tl.fromTo('.s4', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.78))
  tl.fromTo('.count4', { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', immediateRender: false }, T(0, 0.795))
  tl.fromTo('.cap2', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.815))

  // Result — 291 tasks survive; their sibling violations become the valid alternatives.
  tl.fromTo('.s5', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.845))
  tl.fromTo('.count5', { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.38, ease: 'power2.out', immediateRender: false }, T(0, 0.855))
  tl.to('.lead', { autoAlpha: 1, duration: 0.3 }, T(0, 0.885))
  tl.fromTo('.sib', { autoAlpha: 0, x: -4 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.895))
  tl.to('.sibarrow', { drawSVG: '100%', duration: 0.35, ease: 'power2.inOut' }, T(0, 0.92))
  tl.fromTo('.alt', { autoAlpha: 0, x: 4 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.945))
  tl.fromTo('.sibcap', { autoAlpha: 0, y: 3 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.94))
  tl.to('.src', { autoAlpha: 1, duration: 0.35 }, T(0, 0.94))

  tl.set({}, {}, T(1))
  return tl
})
