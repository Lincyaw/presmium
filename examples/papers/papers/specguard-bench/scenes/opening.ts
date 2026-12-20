import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C, PAPER } from './paper.ts'

// The cover: the paper's name, the question it asks and the venue. Two states, one transition each.
//   title    — the venue line "ICLR 2027 submission", the title and its blue rule fade in together.
//   question — the two-line question and the emblem (the specification card, the gate of checks, the three
//              implementations and the verdicts leaving it) fade in together as one group.
//
// The emblem uses the film's icons and colours only: blue specification, ink gate and tracks, green accepted
// implementations and verdicts, red rejected. No labels: the gate itself is introduced on the next page.

const LINE = 'var(--c-line-strong)'

type RectOpts = { cls?: string; fill?: string; stroke?: string; sw?: number; rx?: number; fo?: number }
function rect(x: number, y: number, w: number, h: number, o: RectOpts = {}) {
  return `<rect${o.cls ? ` class="${o.cls}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 0.25}" fill="${o.fill ?? 'none'}"` +
    `${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 0.35}"` : ''}/>`
}

/** The verdict stamp drawn about its own origin: a ring, a glyph and a soft fill in the verdict's colour. */
function sealShape(kind: 'accept' | 'reject', color: string, r = 4.5) {
  const glyph = kind === 'accept'
    ? `<path d="M-1.75,0.1 L-0.35,1.5 L1.9,-1.5" fill="none" stroke="${color}" stroke-width="0.85" stroke-linecap="round" stroke-linejoin="round"/>`
    : `<path d="M-1.45,-1.45 L1.45,1.45 M1.45,-1.45 L-1.45,1.45" fill="none" stroke="${color}" stroke-width="0.85" stroke-linecap="round"/>`
  return `<circle r="${r}" fill="${color}" fill-opacity="0.14"/>
    <circle r="${r}" fill="none" stroke="${color}" stroke-width="0.6"/>
    <circle r="${r * 0.79}" fill="none" stroke="${color}" stroke-width="0.26" stroke-opacity="0.55"/>
    ${glyph}`
}

/** The small badge that marks each implementation: gold ✓, violating ✗, valid alternative ≈. */
function badgeShape(kind: 'gold' | 'violating' | 'alternative') {
  if (kind === 'gold') return `<circle r="2.4" fill="${C.faithful}"/>
    <path d="M-1.1,0.05 L-0.3,0.9 L1.15,-0.95" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round" stroke-linejoin="round"/>`
  if (kind === 'violating') return `<circle r="2.4" fill="${C.falseAlarm}"/>
    <path d="M-0.8,-0.8 L0.8,0.8 M0.8,-0.8 L-0.8,0.8" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round"/>`
  return `<circle r="2.4" fill="none" stroke="${C.faithful}" stroke-width="0.42" stroke-dasharray="0.7 0.5"/>
    <text x="0" y="0.8" font-size="2.3" font-weight="700" text-anchor="middle" style="fill:${C.faithful}">≈</text>`
}

const QUESTION_1 = 'Can coding agents construct reliable validation'
const QUESTION_2 = 'harnesses from natural language specifications?'

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- Emblem geometry (layer units, 160 × 90) ----------------------------------------------------------------
  const CX = 131.0 // the axis of the gate and of the specification card above it
  const BASE = 80.5 // the baseline the gate stands on; the lowest content sits at about 81
  const GATE_TOP = 30
  const GATE_L = CX - 12.5
  const TRACK = [44, 56.5, 69] // three implementations pass through the gate, one track each
  const SEAL_X = 150.2
  const SEAL_R = 4.5
  const BADGE_X = 105.2
  const TRACK_W = SEAL_X - SEAL_R - (BADGE_X + 3.8)

  // The specification card above the gate: the checks assert it. The same card as on the gate page (left bar and
  // lines of text), drawn in the specification's blue.
  const specCard = `<g class="spec">
    <rect x="${CX - 5.2}" y="8.6" width="10.4" height="12.4" rx="1.1" fill="${C.spec}" fill-opacity="0.08" stroke="${C.spec}" stroke-width="0.55"/>
    <rect x="${CX - 3.7}" y="11.4" width="0.85" height="7.8" rx="0.42" fill="${C.spec}"/>
    <path d="M${CX - 1.4},12.5 H${CX + 3.3} M${CX - 1.4},14.6 H${CX + 3.3} M${CX - 1.4},16.7 H${CX + 2.5} M${CX - 1.4},18.8 H${CX + 1.2}"
      fill="none" stroke="${C.spec}" stroke-width="0.48" stroke-linecap="round"/>
  </g>`
  const conn = rect(CX - 0.25, 21, 0.5, 9, { cls: 'conn', fill: C.spec, rx: 0.25 })

  // The gate: two posts rising from the baseline and a lintel.
  const gate = `<g class="gate">
    ${rect(GATE_L, GATE_TOP, 1.8, BASE - GATE_TOP, { cls: 'gp', fill: LINE, rx: 0 })}
    ${rect(GATE_L + 23.2, GATE_TOP, 1.8, BASE - GATE_TOP, { cls: 'gp', fill: LINE, rx: 0 })}
    ${rect(GATE_L, GATE_TOP, 25, 2.2, { cls: 'gl', fill: LINE, rx: 0 })}
  </g>`

  // The three implementations entering the gate, the tracks they travel on, and the verdicts leaving it.
  const impls = [
    { kind: 'gold' as const, y: TRACK[0], verdict: 'accept' as const, color: C.faithful },
    { kind: 'violating' as const, y: TRACK[1], verdict: 'reject' as const, color: C.falseAlarm },
    { kind: 'alternative' as const, y: TRACK[2], verdict: 'accept' as const, color: C.faithful },
  ]
  const badges = impls.map((im, i) => `<g transform="translate(${BADGE_X} ${im.y})"><g class="ib ib-${i}">${badgeShape(im.kind)}</g></g>`).join('')
  const tracks = impls.map((im, i) => rect(BADGE_X + 3.8, im.y - 0.25, TRACK_W, 0.5, { cls: `tr tr-${i}`, fill: LINE, rx: 0.25 })).join('')
  const seals = impls.map((im, i) => `<g transform="translate(${SEAL_X} ${im.y})"><g class="seal seal-${i}">${sealShape(im.verdict, im.color, SEAL_R)}</g></g>`).join('')

  frame(root, `
    .h0 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
    .h0 .m { display: inline-block; width: 0.34cqw; height: 2.5cqw; border-radius: 0.17cqw; background: ${C.spec}; vertical-align: -0.38cqw; margin-right: 1cqw; }
    .h0 .v { color: var(--pm-color-muted); }
    .title { position: absolute; left: 5cqw; top: 15cqh; font-size: 6.9cqw; font-weight: 800; line-height: 1.02; letter-spacing: -0.02em; white-space: nowrap; }
    .sub { position: absolute; left: 5cqw; top: 35.5cqh; font-size: 2.35cqw; font-weight: 500; line-height: 1.42; white-space: nowrap; color: var(--pm-color-ink); }
    .sub1, .sub2 { display: block; }
    .sub1, .sub2, .title, .h0, .sub { font-family: var(--pm-font-sans); }
  `, `
    <div class="h0"><span class="m"></span>${escape(PAPER.venue)} <span class="v">submission</span></div>
    <div class="title">${escape(PAPER.short)}</div>
    <div class="sub"><span class="sub1">${escape(QUESTION_1)}</span><span class="sub2">${escape(QUESTION_2)}</span></div>
    <svg class="layer" ${LAYER}>
      <g class="ruleWrap">${rect(8, 29.6, 22, 1.0, { cls: 'rule', fill: C.spec, rx: 0.5 })}</g>
      <g class="emblem">
        ${specCard}
        ${conn}
        ${gate}
        ${tracks}
        ${badges}
        ${seals}
        ${rect(8, BASE - 0.25, 146.5, 0.5, { cls: 'base', fill: LINE, rx: 0.25 })}
      </g>
    </svg>`)

  const tl = gsap.timeline()
  gsap.set(['.h0', '.title', '.rule', '.sub', '.emblem'], { autoAlpha: 0 })

  // State 0 — title: the venue line, the title and its rule fade in together and settle.
  tl.fromTo(['.h0', '.title', '.rule'], { autoAlpha: 0, y: 5 },
    { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0))

  // State 1 — question: the two-line question and the whole emblem fade in together and settle.
  tl.fromTo(['.sub', '.emblem'], { autoAlpha: 0, y: 6 },
    { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(1, 0))

  tl.set({}, {}, T(2))
  return tl
})
