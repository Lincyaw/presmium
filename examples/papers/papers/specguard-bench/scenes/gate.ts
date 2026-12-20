import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C } from './paper.ts'

// The core page: the check gate. A validation harness is two things: scenarios (the concrete inputs of one
// call) and checks (a gate that asserts the specification on any input). The same gate judges three
// implementations: the gold one is accepted, the violating one is rejected, and a valid alternative is accepted
// as well. A harness fails in two ways: a false alarm rejects something the specification permits, and a
// missed violation accepts something that breaks it.
//
// Three states: harness (setup), faithful (verdicts), failures (the two errors).

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'
const LINE = 'var(--c-line-strong)'
const SURF = 'var(--pm-color-surface)'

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
function badge(cx: number, cy: number, kind: 'gold' | 'violating' | 'alternative', s = 1.15) {
  if (kind === 'gold') return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="${C.faithful}"/>
    <path d="M-1.1,0.05 L-0.3,0.9 L1.15,-0.95" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round" stroke-linejoin="round"/></g>`
  if (kind === 'violating') return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="${C.falseAlarm}"/>
    <path d="M-0.8,-0.8 L0.8,0.8 M0.8,-0.8 L-0.8,0.8" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round"/></g>`
  return `<g transform="translate(${cx} ${cy}) scale(${s})"><circle r="2.4" fill="none" stroke="${C.faithful}" stroke-width="0.42" stroke-dasharray="0.7 0.5"/>
    <text x="0" y="0.8" font-size="2.3" font-weight="700" text-anchor="middle" style="fill:${C.faithful}">≈</text></g>`
}

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- The specification: one requirement, violated on its own ------------------------------------------------
  const specCard = `<g class="spec">
    ${rect(4, 11, 0.9, 17, { fill: C.spec, rx: 0.45 })}
    <g transform="translate(8.4 13.2)">
      <rect x="0" y="0" width="6.8" height="8.4" rx="0.7" fill="none" stroke="${C.spec}" stroke-width="0.48"/>
      <path d="M0.2,2.1 V6.3" stroke="${C.spec}" stroke-width="0.95"/>
      <path d="M2.4,2.3 h3 M2.4,4 h3 M2.4,5.7 h2" fill="none" stroke="${C.spec}" stroke-width="0.38" stroke-linecap="round"/>
    </g>
    ${text('specification', 17.6, 17.2, { size: 2.5, weight: 750, fill: C.spec })}
    ${text('one requirement, violated on its own', 17.6, 21.2, { size: 1.85, fill: MUTED })}
    ${text('normalize(text): lowercase, stripped', 8, 26.4, { size: 2.0, mono: true })}
    ${text('illustrative', 57.6, 14.2, { size: 1.4, fill: MUTED, anchor: 'end' })}
  </g>`

  // ---- Scenarios: the concrete inputs of one call, above the gate ---------------------------------------------
  const chips = [
    { s: '" Hello "', x: 64.4, w: 14.5 },
    { s: '"ABC"', x: 80.2, w: 9.5 },
    { s: '""', x: 91.0, w: 6.2 },
  ]
  const scen = `<g class="scen">
    <g transform="translate(64.4 12.4) scale(1.15)">
      <rect x="0" y="1" width="6" height="3.2" rx="1.6" fill="${C.missed}" fill-opacity="0.14" stroke="${C.missed}" stroke-width="0.38"/>
      <path d="M1.4,2.6 h2.2 M3,1.9 l0.8,0.7 l-0.8,0.7" fill="none" stroke="${C.missed}" stroke-width="0.36" stroke-linecap="round"/>
    </g>
    ${text('scenarios', 72.4, 16.8, { size: 2.5, weight: 750, fill: C.missed })}
    ${text('concrete inputs for one call', 64.4, 20.0, { size: 1.85, fill: MUTED })}
    ${chips.map(c => `<g class="chip">
      ${rect(c.x, 21.8, c.w, 4.8, { fill: C.missed, fo: 0.14, rx: 2.4 })}
      ${text(c.s, c.x + c.w / 2, 25.1, { size: 1.9, anchor: 'middle', mono: true })}
    </g>`).join('')}
  </g>`

  // ---- The gate: checks, asserting the specification on any input ---------------------------------------------
  // A tall frame the three implementations pass through: the label sits above it, the interior stays open.
  const gate = `<g class="gate">
    ${text('checks', 80.6, 31.4, { size: 2.3, weight: 750, anchor: 'middle' })}
    ${text('assert the spec on any input', 80.6, 34.6, { size: 1.4, anchor: 'middle', fill: MUTED })}
    <rect x="62.8" y="37" width="1.8" height="44" fill="${LINE}"/>
    <rect x="98.4" y="37" width="1.8" height="44" fill="${LINE}"/>
    <rect x="62.8" y="37" width="37.4" height="2.2" fill="${LINE}"/>
  </g>`

  // ---- The three implementations, left of the gate -------------------------------------------------------------
  const cards = [
    { cy: 41, kind: 'gold' as const, name: 'gold implementation', note: 'satisfies the spec by construction', stroke: C.faithful, dash: undefined as string | undefined },
    { cy: 57.5, kind: 'violating' as const, name: 'violating implementation', note: 'passes tests, breaks the spec', stroke: C.falseAlarm, dash: undefined as string | undefined },
    { cy: 74, kind: 'alternative' as const, name: 'valid alternative', note: 'satisfies the spec, different code', stroke: C.faithful, dash: '1.4 0.9' },
  ]
  const impls = cards.map((c, i) => `<g class="impl impl${i}">
    ${badge(11, c.cy, c.kind)}
    ${text(c.name, 17, c.cy - 1, { size: 2.5, weight: 750 })}
    ${text(c.note, 17, c.cy + 2.6, { size: 1.75, fill: MUTED })}
  </g>`).join('')

  // The three lines run through the gate, from each implementation to its verdict.
  const arrows = cards.map((c, i) => `<g class="ar ar${i}">
    <path d="M54.6,${c.cy} H101.4" stroke="${LINE}" stroke-width="0.5" fill="none"/>
    <path d="M98.6,${c.cy - 1.8} L102,${c.cy} L98.6,${c.cy + 1.8}" stroke="${LINE}" stroke-width="0.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`).join('')

  // ---- Verdicts on the right of the gate ------------------------------------------------------------------------
  const verdict = (cls: string, cy: number, kind: 'accept' | 'reject', color: string, label: string, note: string, noteColor = MUTED) =>
    `<g class="v ${cls}">
      ${seal(109, cy, kind, color)}
      ${text(label, 116.4, cy - 0.9, { size: 2.4, weight: 750, fill: color })}
      ${text(note, 116.4, cy + 2.9, { size: 1.75, fill: noteColor })}
    </g>`

  const v0 = verdict('v0', 41, 'accept', C.faithful, 'accept', 'spec permits it')
  const v1a = verdict('v1a', 57.5, 'reject', C.falseAlarm, 'reject', 'spec forbids it')
  const v1b = verdict('v1b', 57.5, 'accept', C.missed, 'missed violation', 'accepts a violation', C.missed)
  const v2a = verdict('v2a', 74, 'accept', C.faithful, 'accept', 'spec permits it')
  const v2b = verdict('v2b', 74, 'reject', C.falseAlarm, 'false alarm', 'rejects something permitted', C.falseAlarm)

  // ---- Top right: what the verdicts add up to ------------------------------------------------------------------
  const faith = `<g class="faith">
    <g transform="translate(108.8 15.2) scale(1.25)">
      <path d="M0,-3.2 L3.1,-2.1 V0.3 C3.1,2.1 1.5,3.2 0,3.9 C-1.5,3.2 -3.1,2.1 -3.1,0.3 V-2.1 Z" fill="${C.faithful}" fill-opacity="0.14" stroke="${C.faithful}" stroke-width="0.42"/>
      <path d="M-1.15,0.05 L-0.3,0.95 L1.25,-0.9" fill="none" stroke="${C.faithful}" stroke-width="0.52" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${text('faithful', 115.4, 16.4, { size: 2.5, weight: 750, fill: C.faithful })}
    ${text('rejects the violation,', 115.4, 20.6, { size: 1.85, fill: MUTED })}
    ${text("accepts what's permitted", 115.4, 24.0, { size: 1.85, fill: MUTED })}
  </g>`

  const fails = `<g class="fails">
    <g transform="translate(108.8 14.8)"><circle r="2.7" fill="${C.falseAlarm}" fill-opacity="0.14" stroke="${C.falseAlarm}" stroke-width="0.45"/>
      ${text('!', 0, 1.0, { size: 2.8, weight: 800, anchor: 'middle', fill: C.falseAlarm })}</g>
    ${text('false alarm', 115.4, 15.4, { size: 2.3, weight: 750, fill: C.falseAlarm })}
    ${text('rejects something permitted', 115.4, 18.8, { size: 1.8, fill: MUTED })}
    <g transform="translate(108.8 23.8)"><circle r="2.7" fill="${C.missed}" fill-opacity="0.14" stroke="${C.missed}" stroke-width="0.45"/>
      ${text('!', 0, 1.0, { size: 2.8, weight: 800, anchor: 'middle', fill: C.missed })}</g>
    ${text('missed violation', 115.4, 24.4, { size: 2.3, weight: 750, fill: C.missed })}
    ${text('accepts a violation', 115.4, 27.8, { size: 1.8, fill: MUTED })}
  </g>`

  frame(root, `
    .h0, .h1, .h2 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
  `, `
    <div class="h0">A harness: scenarios and checks</div>
    <div class="h1">Faithful: reject the violation, accept what's permitted</div>
    <div class="h2">Two ways a harness fails</div>
    <svg class="layer" ${LAYER}>${specCard}${scen}${arrows}${gate}${impls}${v0}${v1a}${v1b}${v2a}${v2b}${faith}${fails}</svg>`)

  const tl = gsap.timeline()
  gsap.set(['.h1', '.h2', '.v0', '.v1a', '.v1b', '.v2a', '.v2b', '.faith', '.fails'], { autoAlpha: 0 })
  gsap.set(['.spec', '.scen', '.gate', '.impl', '.ar', '.h0'], { autoAlpha: 0 })

  // State 0 — the harness: the specification, the scenarios, the gate, and the three implementations it judges.
  tl.to('.h0', { autoAlpha: 1, duration: 0.2 }, T(0, 0))
  tl.fromTo('.spec', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.04))
  tl.fromTo('.scen', { autoAlpha: 0, y: -6 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.14))
  tl.fromTo('.gate', { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.24))
  tl.to('.impl', { autoAlpha: 1, duration: 0.35, stagger: 0.06 }, T(0, 0.34))
  tl.to('.ar', { autoAlpha: 1, duration: 0.3, stagger: 0.06 }, T(0, 0.5))

  // State 1 — the gate judges: gold accepted, violating rejected, valid alternative accepted; faithful.
  tl.to('.h0', { autoAlpha: 0, duration: 0.15 }, T(1))
  tl.to('.h1', { autoAlpha: 1, duration: 0.2 }, T(1, 0.02))
  tl.fromTo(['.v0', '.v1a', '.v2a'], { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power2.out', stagger: 0.07, immediateRender: false }, T(1, 0.1))
  tl.to('.faith', { autoAlpha: 1, duration: 0.25 }, T(1, 0.3))

  // State 2 — two ways the gate fails: false alarm and missed violation.
  tl.to(['.h1', '.faith', '.v1a', '.v2a'], { autoAlpha: 0, duration: 0.15 }, T(2))
  tl.to('.h2', { autoAlpha: 1, duration: 0.2 }, T(2, 0.02))
  tl.to(['.fails', '.v1b', '.v2b'], { autoAlpha: 1, duration: 0.25, stagger: 0.06 }, T(2, 0.08))

  tl.set({}, {}, T(3))
  return tl
})
