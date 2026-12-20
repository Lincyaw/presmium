import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C, PAPER } from './paper.ts'

// Closing card: a faithful check asserts no more and no less than the specification requires.
//
// Four states, one reveal each. Everything already shown stays in place; each state only adds its row with one
// plain fade and a small rise.
//   spec  — the headline, the specification band and the two guides that mark its exact span.
//   more  — a check that asserts more: its bar runs past both guides, the extra ends solid red (false alarm).
//   less  — a check that asserts less: its bar stops short of both guides, leaving the ends uncovered (missed violation, amber).
//   exact — a check that asserts exactly the specification: its bar lands on the guides, takes the accept seal (faithful, green),
//           and the footer appears.

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'

type RectOpts = { cls?: string; fill?: string; stroke?: string; sw?: number; rx?: number; dash?: string; fo?: number }
function rect(x: number, y: number, w: number, h: number, o: RectOpts = {}) {
  return `<rect${o.cls ? ` class="${o.cls}"` : ''} x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 1.2}" fill="${o.fill ?? 'none'}"` +
    `${o.fo !== undefined ? ` fill-opacity="${o.fo}"` : ''}${o.stroke ? ` stroke="${o.stroke}" stroke-width="${o.sw ?? 0.35}"` : ''}` +
    `${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`
}

type TextOpts = { cls?: string; size?: number; fill?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number }
function text(s: string, x: number, y: number, o: TextOpts = {}) {
  return `<text${o.cls ? ` class="${o.cls}"` : ''} x="${x}" y="${y}" font-size="${o.size ?? 2.2}" font-weight="${o.weight ?? 600}"` +
    ` text-anchor="${o.anchor ?? 'start'}" style="fill:${o.fill ?? INK}">${escape(s)}</text>`
}

const XL = 40 // left end of the specification span, in layer units (160 × 90 across the frame)
const XR = 112 // right end
const XC = 76 // centre
const BAND_Y = 25.4
const BAND_H = 3.8
const GUIDE_TOP = BAND_Y + BAND_H
const GUIDE_BOT = 75.4
const R1 = 40.2 // the three check rows: asserts more, asserts less, asserts exactly
const R2 = 53.6
const R3 = 68.6
const OVER = 10 // how far "more" reaches past each guide, and how far "less" stops short of it

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- The specification: the span the check must assert -------------------------------------------------------
  const spec = `
    <g class="speclab">
      <g transform="translate(${XL} 15.4) scale(0.76)">
        <rect x="0" y="0" width="6.8" height="8.4" rx="0.7" fill="none" stroke="${C.spec}" stroke-width="0.48"/>
        <path d="M0.2,2.1 V6.3" stroke="${C.spec}" stroke-width="0.95"/>
        <path d="M2.4,2.3 h3 M2.4,4 h3 M2.4,5.7 h2" fill="none" stroke="${C.spec}" stroke-width="0.38" stroke-linecap="round"/>
      </g>
      ${text('specification', XL + 7.8, 18.6, { size: 2.4, weight: 750, fill: C.spec })}
      ${text('what the check must assert', XL + 7.8, 21.8, { size: 1.7, fill: MUTED })}
    </g>
    <rect class="specband" x="${XL}" y="${BAND_Y}" width="${XR - XL}" height="${BAND_H}" rx="${BAND_H / 2}" fill="${C.spec}"/>`

  // The two guides drop from the ends of the specification band through every check row.
  const guides = [XL, XR].map(x => `
    <line class="guide" x1="${x}" y1="${GUIDE_TOP}" x2="${x}" y2="${GUIDE_BOT}" stroke="${MUTED}" stroke-width="0.28"
      stroke-dasharray="0.8 0.9" stroke-opacity="0.6" stroke-linecap="round"/>`).join('')

  // ---- Row 1: asserts more — the extra assertions stick out past the guides: false alarm -------------------------
  const rowMore = `<g class="row1">
    ${rect(XL - OVER, R1 - 1.4, XR - XL + 2 * OVER, 2.8, { rx: 1.4, fill: C.falseAlarm, fo: 0.18, stroke: C.falseAlarm, sw: 0.5 })}
    ${rect(XL - OVER, R1 - 1.4, OVER, 2.8, { rx: 1.4, fill: C.falseAlarm })}
    ${rect(XR, R1 - 1.4, OVER, 2.8, { rx: 1.4, fill: C.falseAlarm })}
    ${text('asserts more', 26, R1 + 0.85, { size: 2.4, weight: 750, fill: C.falseAlarm, anchor: 'end' })}
    ${text('false alarm', 128, R1 - 0.8, { size: 2.15, weight: 750, fill: C.falseAlarm })}
    ${text('rejects something permitted', 128, R1 + 2.5, { size: 1.7, fill: MUTED })}
  </g>`

  // ---- Row 2: asserts less — the ends of the specification stay uncovered: missed violation ----------------------
  const rowLess = `<g class="row2">
    ${rect(XL + OVER, R2 - 1.4, XR - XL - 2 * OVER, 2.8, { rx: 0, fill: C.missed, fo: 0.18, stroke: C.missed, sw: 0.5 })}
    <path d="M${XL + 1.4},${R2 - 1.4} H${XL + OVER} V${R2 + 1.4} H${XL + 1.4} A1.4,1.4 0 0 1 ${XL},${R2} A1.4,1.4 0 0 1 ${XL + 1.4},${R2 - 1.4} Z" fill="${C.missed}" fill-opacity="0.12" stroke="${C.missed}" stroke-width="0.42" stroke-dasharray="1.1 0.8"/>
    <path d="M${XR - OVER},${R2 - 1.4} H${XR - 1.4} A1.4,1.4 0 0 1 ${XR},${R2} A1.4,1.4 0 0 1 ${XR - 1.4},${R2 + 1.4} H${XR - OVER} Z" fill="${C.missed}" fill-opacity="0.12" stroke="${C.missed}" stroke-width="0.42" stroke-dasharray="1.1 0.8"/>
    ${text('asserts less', 26, R2 + 0.85, { size: 2.4, weight: 750, fill: C.missed, anchor: 'end' })}
    ${text('missed violation', 128, R2 - 0.8, { size: 2.15, weight: 750, fill: C.missed })}
    ${text('accepts a violation', 128, R2 + 2.5, { size: 1.7, fill: MUTED })}
  </g>`

  // ---- Row 3: asserts exactly — the same span, the accept seal: faithful check ----------------------------------
  const rowExact = `<g class="row3">
    ${rect(XL, R3 - 1.8, XR - XL, 3.6, { rx: 1.8, fill: C.faithful })}
    <g transform="translate(${XR + 5.6} ${R3})">
      <circle r="3.2" fill="${C.faithful}" fill-opacity="0.14"/>
      <circle r="3.2" fill="none" stroke="${C.faithful}" stroke-width="0.55"/>
      <circle r="2.5" fill="none" stroke="${C.faithful}" stroke-width="0.24" stroke-opacity="0.55"/>
      <path d="M-1.35,0.05 L-0.25,1.15 L1.4,-1.1" fill="none" stroke="${C.faithful}" stroke-width="0.75" stroke-linecap="round" stroke-linejoin="round"/>
    </g>
    ${text('asserts exactly', 26, R3 + 0.85, { size: 2.4, weight: 750, fill: C.faithful, anchor: 'end' })}
    ${text('faithful check', 128, R3 - 1.1, { size: 2.35, weight: 750, fill: C.faithful })}
    ${text('rejects violations,', 128, R3 + 2.4, { size: 1.7, fill: MUTED })}
    ${text("accepts what's permitted", 128, R3 + 4.8, { size: 1.7, fill: MUTED })}
  </g>`

  const footer = text(`${PAPER.short} · ${PAPER.authors}`, 8, 80.6, { cls: 'foot', size: 1.6, fill: MUTED })

  frame(root, `
    .h0 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
    .sub { position: absolute; left: 5cqw; top: 11.4cqh; font-size: 1.45cqw; color: var(--pm-color-muted); white-space: nowrap; }
  `, `
    <div class="h0">No more, no less</div>
    <div class="sub">A faithful check asserts exactly what the specification requires.</div>
    <svg class="layer" ${LAYER}><g class="specg">${guides}${spec}</g>${rowMore}${rowLess}${rowExact}${footer}</svg>`)

  const tl = gsap.timeline()
  gsap.set(['.h0', '.sub', '.specg', '.row1', '.row2', '.row3', '.foot'], { autoAlpha: 0 })

  // State 0 — spec: headline, the specification band, and the guides that mark its exact ends.
  tl.fromTo('.h0', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0))
  tl.fromTo('.specg', { autoAlpha: 0, x: -6 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0))

  // State 1 — asserts more: the red bar overshoots both guides, its excess ends solid, with its labels.
  tl.fromTo('.row1', { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(1, 0))

  // State 2 — asserts less: the amber bar stops short of both guides, the uncovered ends dashed, with its labels.
  tl.fromTo('.row2', { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(2, 0))

  // State 3 — asserts exactly: the green bar spans the guides, the accept seal and labels, and the footer.
  tl.fromTo(['.row3', '.sub'], { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(3, 0))
  tl.to('.foot', { autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, T(3, 0))

  tl.set({}, {}, T(4))
  return tl
})
