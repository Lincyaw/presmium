import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C, PAPER } from './paper.ts'

// The cover: the paper's name, the question it asks and the venue. One state, cover.
//   setup   — the venue line settles at the top left, then the name rises and a blue rule opens under it.
//   operation — the question appears in two lines while the emblem on the right is built: the specification
//               card (blue), the gate of checks, the three implementations entering it and the verdicts leaving it.
//   result  — gold is accepted, the violating implementation is rejected, the valid alternative is accepted.
//   hold    — the title card rests complete.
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
    <path d="M-1.1,0.05 L-0.3,0.9 L1.15,-0.95" fill="none" stroke="var(--pm-color-surface)" stroke-width="0.52" stroke-linecap="round" stroke-linejoin="round"/>`
  if (kind === 'violating') return `<circle r="2.4" fill="${C.falseAlarm}"/>
    <path d="M-0.8,-0.8 L0.8,0.8 M0.8,-0.8 L-0.8,0.8" fill="none" stroke="var(--pm-color-surface)" stroke-width="0.52" stroke-linecap="round"/>`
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
  const tracks = impls.map((im, i) => rect(BADGE_X + 3.8, im.y - 0.25, 0, 0.5, { cls: `tr tr-${i}`, fill: LINE, rx: 0.25 })).join('')
  const seals = impls.map((im, i) => `<g transform="translate(${SEAL_X} ${im.y})"><g class="seal seal-${i}">${sealShape(im.verdict, im.color, SEAL_R)}</g></g>`).join('')

  frame(root, `
    .h0 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
    .h0 .m { display: inline-block; width: 0.34cqw; height: 2.5cqw; border-radius: 0.17cqw; background: ${C.spec}; vertical-align: -0.38cqw; margin-right: 1cqw; }
    .h0 .v { color: var(--pm-color-muted); }
    .title { position: absolute; left: 5cqw; top: 15cqh; font-size: 6.9cqw; font-weight: 800; line-height: 1.02; letter-spacing: -0.02em; white-space: nowrap; }
    .sub { position: absolute; left: 5cqw; top: 35.5cqh; font-size: 2.35cqw; font-weight: 500; line-height: 1.42; white-space: nowrap; color: var(--pm-color-ink); }
    .sub1, .sub2 { display: block; }
    .ib, .seal, .gp, .gl, .tr { transform-box: fill-box; }
    .sub1, .sub2, .title, .h0, .sub { font-family: var(--pm-font-sans); }
  `, `
    <div class="h0"><span class="m"></span>${escape(PAPER.venue)} <span class="v">submission</span></div>
    <div class="title">${escape(PAPER.short)}</div>
    <div class="sub"><span class="sub1">${escape(QUESTION_1)}</span><span class="sub2">${escape(QUESTION_2)}</span></div>
    <svg class="layer" ${LAYER}>
      <g class="ruleWrap">${rect(8, 29.6, 0, 1.0, { cls: 'rule', fill: C.spec, rx: 0.5 })}</g>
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
  gsap.set(['.h0', '.title', '.rule', '.sub1', '.sub2', '.spec', '.conn', '.gp', '.gl', '.tr', '.ib', '.seal'], { autoAlpha: 0 })
  gsap.set('.base', { autoAlpha: 0 })

  // 0.00 — the venue line settles at the top left (the headline slot).
  tl.fromTo('.h0', { autoAlpha: 0, y: -3 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'expo.out', immediateRender: false }, T(0, 0))
  // 0.03 — "This is SpecGuardBench": the name rises into place, then the blue rule opens under it.
  tl.fromTo('.title', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out', immediateRender: false }, T(0, 0.03))
  tl.fromTo('.rule', { autoAlpha: 0, attr: { width: 0 } }, { autoAlpha: 1, attr: { width: 22 }, duration: 0.5, ease: 'power2.inOut', immediateRender: false }, T(0, 0.12))

  // 0.17 — "a benchmark that asks whether coding agents can build validation harnesses": the question arrives.
  tl.fromTo('.sub1', { autoAlpha: 0, y: 7 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, T(0, 0.17))
  tl.fromTo('.sub2', { autoAlpha: 0, y: 7 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, T(0, 0.26))

  // 0.42 — the specification appears, the gate rises to assert it, and the baseline grounds the frame.
  tl.to('.base', { autoAlpha: 1, duration: 0.4 }, T(0, 0.4))
  tl.fromTo('.spec', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'expo.out', immediateRender: false }, T(0, 0.42))
  tl.fromTo('.conn', { autoAlpha: 0, attr: { height: 0 } }, { autoAlpha: 1, attr: { height: 9 }, duration: 0.4, ease: 'power2.inOut', immediateRender: false }, T(0, 0.48))
  tl.fromTo('.gp', { autoAlpha: 0, attr: { y: BASE, height: 0 } },
    { autoAlpha: 1, attr: { y: GATE_TOP, height: BASE - GATE_TOP }, duration: 0.55, ease: 'power3.out', stagger: 0.05, immediateRender: false }, T(0, 0.52))
  tl.fromTo('.gl', { autoAlpha: 0, attr: { width: 0 } },
    { autoAlpha: 1, attr: { width: 25 }, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.58))

  // 0.62 — "that faithfully capture a natural language specification": the implementations arrive, cross the
  // gate, and the verdicts land one after another.
  tl.fromTo('.ib', { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.7)', stagger: 0.06, transformOrigin: '50% 50%', immediateRender: false }, T(0, 0.62))
  tl.fromTo('.tr', { autoAlpha: 0, attr: { width: 0 } },
    { autoAlpha: 1, attr: { width: SEAL_X - SEAL_R - (BADGE_X + 3.8) }, duration: 0.55, ease: 'power2.inOut', stagger: 0.07, immediateRender: false }, T(0, 0.65))
  tl.fromTo('.seal', { autoAlpha: 0, scale: 0.55 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(1.7)', stagger: 0.05, transformOrigin: '50% 50%', immediateRender: false }, T(0, 0.77))

  tl.set({}, {}, T(1))
  return tl
})
