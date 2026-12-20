import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C } from './paper.ts'

// The task page: what an agent is given, the validation harness it builds, and how that harness is scored.
//   0 given   — an atomic specification, the repository and a reference implementation of unknown status;
//               the three inputs feed the coding agent. The "?" callout states that the agent is not told
//               whether the reference is correct or violating.
//   1 harness — the agent builds a validation harness: a scenario generator (amber chips) and checks (the gate),
//               which judge any scenario (amber arrow) against the specification (blue line). The gate's ✓ is
//               the result of judging.
//   2 judged  — the harness scores three implementations: gold (accept), violating (reject), valid alternative
//               (accept). Objective rest frame per state; every beat sits at a fraction of its state.

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'
const LINE = 'var(--c-line-strong)'
const SURF = 'var(--pm-color-surface)'

const R = [27, 49, 71] as const // the three row centres shared by the inputs and the scored implementations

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

/** The verdict stamp: a ring, a glyph and a soft fill in the verdict's colour. */
function seal(cx: number, cy: number, kind: 'accept' | 'reject', color: string, r = 4.9) {
  const glyph = kind === 'accept'
    ? `<path d="M-1.9,0.1 L-0.4,1.6 L2.05,-1.6" fill="none" stroke="${color}" stroke-width="0.9" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M-1.55,-1.55 L1.55,1.55 M1.55,-1.55 L-1.55,1.55" fill="none" stroke="${color}" stroke-width="0.9" stroke-linecap="round"/>`
  return `<g transform="translate(${cx} ${cy})">
    <circle r="${r}" fill="${color}" fill-opacity="0.14"/>
    <circle r="${r}" fill="none" stroke="${color}" stroke-width="0.6"/>
    <circle r="${r * 0.79}" fill="none" stroke="${color}" stroke-width="0.26" stroke-opacity="0.55"/>
    ${glyph}
  </g>`
}

/** The badge that marks what kind of implementation a card is. */
function badge(cx: number, cy: number, kind: 'gold' | 'violating' | 'alternative' | 'reference', s = 1.15) {
  if (kind === 'gold') return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="${C.faithful}"/>
    <path d="M-1.1,0.05 L-0.3,0.9 L1.15,-0.95" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round" stroke-linejoin="round"/></g>`
  if (kind === 'violating') return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="${C.falseAlarm}"/>
    <path d="M-0.8,-0.8 L0.8,0.8 M0.8,-0.8 L-0.8,0.8" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round"/></g>`
  if (kind === 'reference') return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="${MUTED}"/>
    <text x="0" y="1.0" font-size="3" font-weight="800" text-anchor="middle" style="fill:${SURF}">?</text></g>`
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="none" stroke="${C.faithful}" stroke-width="0.42" stroke-dasharray="0.7 0.5"/>
    <text x="0" y="0.8" font-size="2.3" font-weight="700" text-anchor="middle" style="fill:${C.faithful}">≈</text></g>`
}

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- Given: three inputs stacked on the left ----------------------------------------------------------------
  const specIcon = `<g transform="translate(5.8 ${R[0] - 4.2})">
    <rect x="0" y="0" width="6.8" height="8.4" rx="0.7" fill="none" stroke="${C.spec}" stroke-width="0.48"/>
    <path d="M0.2,2.1 V6.3" stroke="${C.spec}" stroke-width="0.95"/>
    <path d="M2.4,2.3 h3 M2.4,4 h3 M2.4,5.7 h2" fill="none" stroke="${C.spec}" stroke-width="0.38" stroke-linecap="round"/>
  </g>`
  const repoIcon = `<g transform="translate(5.5 ${R[1] - 4.2})">
    <rect x="0" y="0" width="7.4" height="8.4" rx="1.1" fill="none" stroke="${INK}" stroke-width="0.48" stroke-opacity="0.78"/>
    <circle cx="2.5" cy="2.5" r="0.85" fill="none" stroke="${INK}" stroke-width="0.48"/>
    <circle cx="2.5" cy="6.0" r="0.85" fill="none" stroke="${INK}" stroke-width="0.48"/>
    <circle cx="5.1" cy="4.1" r="0.85" fill="none" stroke="${INK}" stroke-width="0.48"/>
    <path d="M2.5,3.35 V5.15 M2.5,3.35 C2.5,4.5 5.1,4.2 5.1,4.95" fill="none" stroke="${INK}" stroke-width="0.45" stroke-linecap="round"/>
  </g>`

  const specRow = `<g class="spec">
    ${specIcon}
    ${text('atomic specification', 15.2, R[0], { size: 2.2, weight: 750, fill: C.spec })}
    ${text('one requirement,', 15.2, R[0] + 3.7, { size: 1.65, fill: MUTED })}
    ${text('violated on its own', 15.2, R[0] + 6.15, { size: 1.65, fill: MUTED })}
  </g>`
  const repoRow = `<g class="repo">
    ${repoIcon}
    ${text('repository', 15.2, R[1], { size: 2.2, weight: 750 })}
    ${text('the code the feature lives in', 15.2, R[1] + 3.7, { size: 1.65, fill: MUTED })}
  </g>`
  const refRow = `<g class="ref">
    ${badge(9.2, R[2], 'reference', 1.15)}
    ${text('reference implementation', 15.2, R[2], { size: 2.2, weight: 750 })}
  </g>`

  // The bracket that gathers the three inputs into the agent ("the agent gets ...").
  const bracket = `<g class="brk">
    <path d="M43.4,${R[0]} H45.4 V${R[2]} H43.4 M43.4,${R[1]} H45.4 M45.4,42 H63.2" fill="none" stroke="${LINE}" stroke-width="0.45" stroke-linecap="round"/>
  </g>
  <g class="brkA">
    <path d="M61.4,40.4 L63.5,42 L61.4,43.6" fill="none" stroke="${LINE}" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`

  // The coding agent: a terminal icon that slides up when it starts building the harness.
  const agent = `<g transform="translate(74.8 42)"><g class="agent">
    <rect x="-9.5" y="-4.3" width="11.4" height="8.6" rx="1.5" fill="none" stroke="${INK}" stroke-width="0.55"/>
    <path d="M-7,-1.6 L-5.3,-0.1 L-7,1.4 M-4.2,1.5 H-1" fill="none" stroke="${INK}" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round"/>
    ${text('coding agent', 3.8, 0.85, { size: 2.15, weight: 700 })}
  </g></g>`

  // The reference's definition chip: not told whether it is correct or violating.
  const refq = `
    <path class="refq-lead" d="M46.4,${R[2]} H109.4" fill="none" stroke="${MUTED}" stroke-width="0.4" stroke-dasharray="1.1 0.8"/>
    <g class="refq-ring"><g transform="translate(114.8 ${R[2]})">
      <circle r="5.2" fill="none" stroke="${MUTED}" stroke-width="0.55" stroke-dasharray="1.2 0.85"/>
      <text x="0" y="2" font-size="5.4" font-weight="800" text-anchor="middle" style="fill:${MUTED}">?</text>
    </g></g>
    <g class="refq-txt">
      ${text('not told', 122.8, R[2] - 1.5, { size: 2.4, weight: 750 })}
      <text x="122.8" y="${R[2] + 2.4}" font-size="1.95" style="fill:${MUTED}"><tspan style="fill:${C.faithful};font-weight:650">correct</tspan><tspan> or </tspan><tspan style="fill:${C.falseAlarm};font-weight:650">violating</tspan><tspan>?</tspan></text>
    </g>`

  // ---- Harness: validation harness = scenario generator + checks -------------------------------------------
  const hfArrow = `<g class="hf-arrowg">
    <path d="M78.7,22.4 V26.8" fill="none" stroke="${LINE}" stroke-width="0.45" stroke-linecap="round"/>
    <path d="M76.9,25.1 L78.7,27.4 L80.5,25.1" fill="none" stroke="${LINE}" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`

  const hfHead = `<g class="hf-head">
    ${text('validation harness', 79, 32.2, { size: 2.45, weight: 780, anchor: 'middle' })}
    ${text('scenarios + checks', 79, 35.8, { size: 1.65, fill: MUTED, anchor: 'middle' })}
  </g>
  <g class="hf-brace">
    <path d="M50,40.6 V38.8 H108 V40.6" fill="none" stroke="${LINE}" stroke-width="0.4" stroke-linejoin="round"/>
  </g>`

  const genIcon = `<g transform="translate(50 44.7)">
    <rect x="0" y="0" width="6.6" height="2.0" rx="1" fill="${C.missed}" fill-opacity="0.16" stroke="${C.missed}" stroke-width="0.4"/>
    <rect x="0" y="2.7" width="5.6" height="2.0" rx="1" fill="${C.missed}" fill-opacity="0.16" stroke="${C.missed}" stroke-width="0.4"/>
    <rect x="0" y="5.4" width="4.4" height="2.0" rx="1" fill="${C.missed}" fill-opacity="0.16" stroke="${C.missed}" stroke-width="0.4"/>
  </g>`

  const gen = `<g class="gen">
    ${genIcon}
    ${text('scenario generator', 58.8, 48.1, { size: 2.1, weight: 750 })}
    ${text('concrete inputs for one call', 50, 54.9, { size: 1.65, fill: MUTED })}
  </g>`

  const chips = [
    { s: '" Hello "', x: 50, w: 14.5 },
    { s: '"ABC"', x: 66, w: 9.5 },
    { s: '""', x: 77.2, w: 6.2 },
  ]
  const chipRow = chips.map((c, i) => `<g class="chip chip${i}">
    <g transform="translate(${c.x} 57.6)">
      ${rect(0, 0, c.w, 4.8, { fill: C.missed, fo: 0.14, rx: 2.4 })}
      ${text(c.s, c.w / 2, 3.3, { size: 1.85, anchor: 'middle', mono: true })}
    </g>
  </g>`).join('')

  // Scenarios flow into the gate.
  const genArrow = `<g class="genarrowg">
    <path d="M84.8,60 H88.7 M87,58.5 L89.1,60 L87,61.5" fill="none" stroke="${C.missed}" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`

  // The gate: the check that judges any scenario against the specification.
  const gate = `<g class="gate">
    ${rect(89.5, 52, 1.9, 29, { fill: LINE, rx: 0 })}
    ${rect(105.8, 52, 1.9, 29, { fill: LINE, rx: 0 })}
    ${rect(89.5, 52, 18.2, 2.1, { fill: LINE, rx: 0 })}
  </g>
  <g class="checklbl">
    ${text('checks', 97.8, 45.4, { size: 2.1, weight: 750, anchor: 'middle' })}
    ${text('assert the spec on any input', 97.8, 48.8, { size: 1.5, fill: MUTED, anchor: 'middle' })}
  </g>
  <g class="chk"><g transform="translate(102.8 53.05)">
    <circle r="1.9" fill="${C.faithful}"/>
    <path d="M-0.8,0.05 L-0.2,0.65 L0.85,-0.7" fill="none" stroke="#fff" stroke-width="0.45" stroke-linecap="round" stroke-linejoin="round"/>
  </g></g>`

  // The specification feeds the gate: the blue line from the spec row along the gutter into the left pillar.
  const specLine = `<g class="speclineg">
    <path d="M44.4,${R[0]} H47.8 V76 H88.9" fill="none" stroke="${C.spec}" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
  <g class="specrel">
    <path d="M87,74.4 L89.2,76 L87,77.6" fill="none" stroke="${C.spec}" stroke-width="0.5" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`

  // ---- Judged: the harness scores three implementations ---------------------------------------------------------
  const rowC = [
    { cls: 'r0', kind: 'gold' as const, name: 'gold implementation', notes: ['satisfies the spec', 'by construction'], seal: 'accept' as const, color: C.faithful },
    { cls: 'r1', kind: 'violating' as const, name: 'violating implementation', notes: ['passes tests,', 'breaks the spec'], seal: 'reject' as const, color: C.falseAlarm },
    { cls: 'r2', kind: 'alternative' as const, name: 'valid alternative', notes: ['satisfies the spec,', 'different code'], seal: 'accept' as const, color: C.faithful },
  ]

  // A rail from the gate distributes the harness's verdicts to the three rows.
  const rail = `<g class="rail">
    <path d="M107.7,60 H110.5 M110.5,${R[0] - 1.9} V${R[2] - 1.9}" fill="none" stroke="${LINE}" stroke-width="0.4" stroke-linecap="round"/>
  </g>`

  const rows = rowC.map((r, i) => {
    const cy = R[i]
    const by = cy - 1.9 // badge and arrow line
    return `
      <g class="ra ra${i}">
        <path d="M110.5,${by} H111.3 M110.3,${by - 1.0} L111.6,${by} L110.3,${by + 1.0}" fill="none" stroke="${LINE}" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <g class="rnm rn${i}">
        ${badge(115.0, by, r.kind, 1.05)}
        ${text(r.name, 119.8, cy - 1.4, { size: 2.05, weight: 750 })}
      </g>
      <g class="rnt rt${i}">
        ${text(r.notes[0], 119.8, cy + 2.2, { size: 1.65, fill: MUTED })}
        ${text(r.notes[1], 119.8, cy + 4.8, { size: 1.65, fill: MUTED })}
      </g>
      <g class="rsl rs${i}">${seal(151.6, cy + 1.2, r.seal, r.color, 3.9)}</g>`
  }).join('')

  const foot = `<g class="foot">${text('scenario chips are illustrative', 5, 79.8, { size: 1.4, fill: MUTED })}</g>`

  frame(root, `
    .h0, .h1, .h2 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
  `, `
    <div class="h0">What the agent gets, and what it builds</div>
    <div class="h1">The agent builds a validation harness</div>
    <div class="h2">Scored against three implementations</div>
    <svg class="layer" ${LAYER}>
      ${specRow}${repoRow}${refRow}${bracket}${agent}${refq}
      ${hfArrow}${hfHead}${gen}${chipRow}${genArrow}${gate}${specLine}
      ${rail}${rows}${foot}
    </svg>`)

  const tl = gsap.timeline()
  gsap.set(['.h1', '.h2', '.refq-lead', '.refq-ring', '.refq-txt', '.hf-arrowg', '.hf-head', '.hf-brace', '.gen', '.chip',
    '.genarrowg', '.gate', '.checklbl', '.chk', '.speclineg', '.specrel', '.foot', '.rail', '.ra', '.rnm', '.rnt', '.rsl',
    '.spec', '.repo', '.ref', '.brk', '.brkA', '.agent'], { autoAlpha: 0 })
  gsap.set(['.chk', '.rsl', '.chip'], { scale: 0.4 })

  // State 0 — given: the agent gets an atomic specification, the repository and a reference of unknown status.
  tl.to('.h0', { autoAlpha: 1, duration: 0.2 }, T(0, 0))
  tl.fromTo('.agent', { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.08))
  tl.fromTo('.spec', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.22))
  tl.fromTo('.repo', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.42))
  tl.fromTo('.ref', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.55))
  tl.fromTo('.brk', { autoAlpha: 0, x: -4 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.66))
  tl.to('.brkA', { autoAlpha: 1, duration: 0.15 }, T(0, 0.82))
  tl.fromTo('.refq-lead', { autoAlpha: 0, scaleX: 0 }, { autoAlpha: 1, scaleX: 1, transformOrigin: '0% 50%', duration: 0.4, ease: 'power2.inOut', immediateRender: false }, T(0, 0.72))
  tl.fromTo('.refq-ring', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(1.6)', immediateRender: false }, T(0, 0.80))
  tl.to('.refq-txt', { autoAlpha: 1, duration: 0.25 }, T(0, 0.86))

  // State 1 — harness: the agent moves up and builds the generator and the checks; scenarios and spec feed the gate.
  tl.to('.h0', { autoAlpha: 0, duration: 0.15 }, T(1, 0))
  tl.to('.h1', { autoAlpha: 1, duration: 0.2 }, T(1, 0.02))
  tl.to(['.brk', '.brkA', '.refq-lead', '.refq-ring', '.refq-txt'], { autoAlpha: 0, duration: 0.18 }, T(1, 0.02))
  tl.to('.agent', { y: -24.5, duration: 0.5, ease: 'power2.inOut' }, T(1, 0.03))
  tl.fromTo('.hf-arrowg', { autoAlpha: 0, y: -3 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T(1, 0.18))
  tl.fromTo('.hf-head', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(1, 0.22))
  tl.to('.hf-brace', { autoAlpha: 1, duration: 0.3 }, T(1, 0.30))
  tl.fromTo('.gen', { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(1, 0.38))
  chips.forEach((_, i) => {
    tl.fromTo(`.chip${i}`, { autoAlpha: 0, scale: 0.7, x: -5 }, { autoAlpha: 1, scale: 1, x: 0, transformOrigin: '50% 50%', duration: 0.3, ease: 'back.out(1.6)', immediateRender: false }, T(1, 0.46 + i * 0.04))
  })
  tl.fromTo('.gate', { autoAlpha: 0, y: -5 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(1, 0.56))
  tl.to('.checklbl', { autoAlpha: 1, duration: 0.25 }, T(1, 0.60))
  tl.fromTo('.genarrowg', { autoAlpha: 0, x: -2 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T(1, 0.68))
  tl.to('.foot', { autoAlpha: 1, duration: 0.25 }, T(1, 0.70))
  tl.to('.speclineg', { autoAlpha: 1, duration: 0.35 }, T(1, 0.80))
  tl.to('.specrel', { autoAlpha: 1, duration: 0.15 }, T(1, 0.92))
  tl.fromTo('.chk', { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%', duration: 0.3, ease: 'back.out(1.8)', immediateRender: false }, T(1, 0.90))

  // State 2 — judged: the harness scores the gold, the violating and the valid alternative implementations.
  tl.to('.h1', { autoAlpha: 0, duration: 0.15 }, T(2, 0))
  tl.to('.h2', { autoAlpha: 1, duration: 0.2 }, T(2, 0.02))
  tl.to('.rail', { autoAlpha: 1, duration: 0.3 }, T(2, 0.04))
  const rowBeats = [0.26, 0.42, 0.60]
  rowBeats.forEach((f, i) => {
    tl.fromTo(`.rn${i}`, { autoAlpha: 0, x: 6 }, { autoAlpha: 1, x: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(2, f))
    tl.to(`.ra${i}`, { autoAlpha: 1, duration: 0.2 }, T(2, f + 0.02))
    tl.to(`.rt${i}`, { autoAlpha: 1, duration: 0.25 }, T(2, f + 0.06))
    tl.fromTo(`.rs${i}`, { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, transformOrigin: '50% 50%', duration: 0.35, ease: 'back.out(1.6)', immediateRender: false }, T(2, f + 0.12))
  })

  tl.set({}, {}, T(3))
  return tl
})
