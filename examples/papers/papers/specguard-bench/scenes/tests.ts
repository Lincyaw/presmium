import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C } from './paper.ts'

// The premise, and why it fails: a passing test suite is not a passing specification.
//   0 tests     — one atomic specification (illustrative: lowercase and strip), the three existing tests that
//                 check it and all pass, and the untested input the suite never tries (a dashed ? fork).
//   1 violation — a violating implementation (never strips) passes all three tests; the untested input
//                 " Hello " becomes a witness that splits into what the spec requires ("hello") and what the
//                 implementation returns (" hello "), breaking the one word `stripped`.

const INK = 'var(--c-ink)'
const MUTED = 'var(--c-muted)'
const LINE = 'var(--c-line-strong)'
const HAIR = 'var(--c-line)'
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

/** A passed test: a soft green ring with a tick. */
function checkBadge(cx: number, cy: number, r: number) {
  const tick = `M${(-r * 0.42).toFixed(2)},${(r * 0.04).toFixed(2)} L${(-r * 0.12).toFixed(2)},${(r * 0.34).toFixed(2)} L${(r * 0.5).toFixed(2)},${(-r * 0.36).toFixed(2)}`
  return `<g transform="translate(${cx} ${cy})">
    <circle r="${r}" fill="${C.faithful}" fill-opacity="0.14"/>
    <circle r="${r}" fill="none" stroke="${C.faithful}" stroke-width="0.42"/>
    <path d="${tick}" fill="none" stroke="${C.faithful}" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round"/>
  </g>`
}

/** A broken expectation: a soft red ring with a cross. */
function crossBadge(cx: number, cy: number, r: number) {
  const s = +(r * 0.36).toFixed(2)
  return `<g transform="translate(${cx} ${cy})">
    <circle r="${r}" fill="${C.falseAlarm}" fill-opacity="0.14"/>
    <circle r="${r}" fill="none" stroke="${C.falseAlarm}" stroke-width="0.42"/>
    <path d="M${-s},${-s} L${s},${s} M${s},${-s} L${-s},${s}" fill="none" stroke="${C.falseAlarm}" stroke-width="0.55" stroke-linecap="round"/>
  </g>`
}

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)

  // ---- The specification: one illustrative requirement, lowercase and strip -----------------------------------
  const SPEC_X = 10.8
  const SPEC_Y = 32.2
  const SPEC_FS = 2.15
  const MCH = SPEC_FS * 0.6
  const SPEC_PREFIX = 'normalize(text): lowercase, '
  const STRIP_X = SPEC_X + SPEC_PREFIX.length * MCH
  const STRIP_W = 'stripped'.length * MCH

  const specCard = `<g class="spec">
    <g class="spec-frame">
      ${rect(6, 13.5, 0.95, 22.5, { fill: C.spec, rx: 0.475 })}
      <g transform="translate(10.4 14.6) scale(1.05)">
        <rect x="0" y="0" width="6.8" height="8.4" rx="0.7" fill="none" stroke="${C.spec}" stroke-width="0.48"/>
        <path d="M0.2,2.1 V6.3" stroke="${C.spec}" stroke-width="0.95"/>
        <path d="M2.4,2.3 h3 M2.4,4 h3 M2.4,5.7 h2" fill="none" stroke="${C.spec}" stroke-width="0.38" stroke-linecap="round"/>
      </g>
      ${text('illustrative', 76, 16.8, { size: 1.5, fill: MUTED, anchor: 'end' })}
    </g>
    <g class="spec-label">
      ${text('atomic specification', 20.8, 18.9, { size: 2.55, weight: 750, fill: C.spec })}
      ${text('one requirement, violated on its own', 20.8, 22.7, { size: 1.82, fill: MUTED })}
    </g>
    <g class="specline">
      ${text(SPEC_PREFIX, SPEC_X, SPEC_Y, { size: SPEC_FS, mono: true })}
      ${text('stripped', STRIP_X, SPEC_Y, { size: SPEC_FS, mono: true })}
    </g>
    <g class="spec-hi">
      ${rect(STRIP_X - 0.85, SPEC_Y - 2.75, STRIP_W + 1.7, 4.1, { fill: C.falseAlarm, fo: 0.12, rx: 1.0, stroke: C.falseAlarm, sw: 0.42 })}
      ${text('stripped', STRIP_X, SPEC_Y, { size: SPEC_FS, mono: true, weight: 700, fill: C.falseAlarm })}
      ${rect(60.2, SPEC_Y - 2.75, 11.8, 4.1, { fill: C.falseAlarm, fo: 0.12, rx: 2.05 })}
      ${text('violated', 66.1, SPEC_Y - 0.09, { size: 1.7, weight: 700, fill: C.falseAlarm, anchor: 'middle' })}
    </g>
  </g>`

  // ---- The existing tests: three cases, all of which pass ------------------------------------------------------
  const ROW_Y = [28.0, 35.5, 43.0]
  const testRows = [
    'normalize("Hello") → "hello"',
    'normalize("ABC") → "abc"',
    'normalize("") → ""',
  ]

  const testsBlock = `<g class="tests">
    <g class="tests-head">
      <g transform="translate(88.4 13.6) scale(1.05)">
        ${[1.1, 3.9, 6.7].map(y => `
          <circle cx="0.8" cy="${y}" r="0.55" fill="${MUTED}"/>
          <line x1="2.1" y1="${y}" x2="5.4" y2="${y}" stroke="${INK}" stroke-width="0.5" stroke-linecap="round"/>
          <path d="M6.1,${y} L6.65,${y + 0.55} L7.5,${y - 0.55}" fill="none" stroke="${C.faithful}" stroke-width="0.55" stroke-linecap="round" stroke-linejoin="round"/>
        `).join('')}
      </g>
      ${text('existing tests', 98.5, 17.6, { size: 2.5, weight: 750 })}
      ${text('cases the project already checks', 98.5, 21.4, { size: 1.82, fill: MUTED })}
    </g>
    ${testRows.map((r, i) => `<g class="tr tr-${i}">
      ${i < 2 ? `<line x1="88" y1="${ROW_Y[i] + 3.75}" x2="156" y2="${ROW_Y[i] + 3.75}" stroke="${HAIR}" stroke-width="0.25"/>` : ''}
      <circle cx="90.6" cy="${ROW_Y[i]}" r="0.75" fill="${LINE}"/>
      ${text(r, 94.2, ROW_Y[i] + 0.65, { size: 1.85, mono: true })}
    </g>
    <g class="tb tb-${i}">${checkBadge(150.5, ROW_Y[i], 2.2)}</g>
    <circle class="tp tp-${i}" cx="150.5" cy="${ROW_Y[i]}" r="2.2" fill="none" stroke="${C.faithful}" stroke-width="0.35"/>`).join('')}
    <g class="tread">${text('3 / 3 pass', 156, 51.4, { size: 2.0, weight: 700, fill: C.faithful, anchor: 'end' })}</g>
  </g>`

  // ---- The untested input: a dashed ? fork in state 0, the witness " Hello " in state 1 -------------------------
  const CHIP_X = 88.0
  const CHIP_W = 16.4
  const CHIP_Y = 67.1
  const CHIP_H = 5.6
  const CHIP_CY = CHIP_Y + CHIP_H / 2 // 69.9
  const CHIP_CX = CHIP_X + CHIP_W / 2 // 96.2
  const OUT_TOP = 64.0
  const OUT_BOT = 75.8
  const OUT_BX = 116.8
  const OUT_TX = 120.8
  const FORK_PATH =
    `M${CHIP_X + CHIP_W},${CHIP_CY} H107.4 C109,${CHIP_CY} 109,${OUT_TOP} 110.6,${OUT_TOP} H113.6 ` +
    `M107.4,${CHIP_CY} C109,${CHIP_CY} 109,${OUT_BOT} 110.6,${OUT_BOT} H113.6`

  const witness = `<g class="wit">
    <g class="wit-head">
      <g transform="translate(88.4 53.55) scale(1.2)">
        <path d="M0.2,0 H2.4 M2.4,0 C3.8,0 3.8,-1.55 5.2,-1.55 M2.4,0 C3.8,0 3.8,1.55 5.2,1.55" fill="none" stroke="${C.missed}" stroke-width="0.42" stroke-linecap="round"/>
        <circle cx="5.7" cy="-1.55" r="0.62" fill="${C.missed}"/>
        <circle cx="5.7" cy="1.55" r="0.62" fill="${C.missed}"/>
      </g>
      ${text('untested input', 97.6, 54.4, { size: 2.4, weight: 750, fill: C.missed })}
      ${text('left out by the original tests', 97.6, 58.0, { size: 1.82, fill: MUTED })}
    </g>
    <g class="gchip">
      ${rect(CHIP_X, CHIP_Y, CHIP_W, CHIP_H, { rx: 2.8, stroke: C.missed, sw: 0.45, dash: '1.1 0.8' })}
      ${text('?', CHIP_CX, CHIP_CY + 0.82, { size: 2.3, weight: 700, fill: C.missed, anchor: 'middle' })}
    </g>
    <g class="gfork">
      <path d="${FORK_PATH}" fill="none" stroke="${C.missed}" stroke-width="0.45" stroke-dasharray="1.0 0.8" stroke-linecap="round"/>
    </g>
    <g class="gout gout-0">
      <circle cx="${OUT_BX}" cy="${OUT_TOP}" r="2.1" fill="none" stroke="${C.missed}" stroke-width="0.42" stroke-dasharray="0.9 0.7"/>
      ${text('?', OUT_BX, OUT_TOP + 0.72, { size: 2.0, weight: 700, fill: C.missed, anchor: 'middle' })}
    </g>
    <g class="gout gout-1">
      <circle cx="${OUT_BX}" cy="${OUT_BOT}" r="2.1" fill="none" stroke="${C.missed}" stroke-width="0.42" stroke-dasharray="0.9 0.7"/>
      ${text('?', OUT_BX, OUT_BOT + 0.72, { size: 2.0, weight: 700, fill: C.missed, anchor: 'middle' })}
    </g>
    <g class="wchip">
      ${rect(CHIP_X, CHIP_Y, CHIP_W, CHIP_H, { fill: C.missed, fo: 0.14, rx: 2.8, stroke: C.missed, sw: 0.45 })}
      ${text('" Hello "', CHIP_CX, CHIP_CY + 0.68, { size: 1.95, mono: true, anchor: 'middle' })}
    </g>
    <g class="wfork">
      <path d="${FORK_PATH}" fill="none" stroke="${C.missed}" stroke-width="0.5" stroke-linecap="round"/>
      <circle cx="113.6" cy="${OUT_TOP}" r="0.62" fill="${C.missed}"/>
      <circle cx="113.6" cy="${OUT_BOT}" r="0.62" fill="${C.missed}"/>
    </g>
    <g class="wout wout-0">
      ${checkBadge(OUT_BX, OUT_TOP, 2.1)}
      ${text('"hello"', OUT_TX, OUT_TOP + 0.65, { size: 2.0, mono: true })}
      ${text('spec', 131.8, OUT_TOP + 0.65, { size: 1.8, weight: 700, fill: C.spec })}
    </g>
    <g class="wout wout-1">
      ${crossBadge(OUT_BX, OUT_BOT, 2.1)}
      ${text('" hello "', OUT_TX, OUT_BOT + 0.65, { size: 2.0, mono: true })}
      ${text('violating', 134.2, OUT_BOT + 0.65, { size: 1.8, weight: 700, fill: C.falseAlarm })}
    </g>
    <g class="wnote">${text('spaces not stripped', OUT_TX, 80.5, { size: 1.6, fill: C.falseAlarm })}</g>
  </g>`

  // ---- The violating implementation: passes the tests, never strips -------------------------------------------
  const IMPL_PATH = 'M 9,44 H 73 A 3,3 0 0 1 76,47 L 76,58 L 71.8,60.2 L 76,62.4 L 76,78 A 3,3 0 0 1 73,81 H 9 A 3,3 0 0 1 6,78 L 6,47 A 3,3 0 0 1 9,44 Z'
  const implCard = `<g class="impl">
    <g class="impl-card">
      <path d="${IMPL_PATH}" fill="${C.falseAlarm}" fill-opacity="0.07" stroke="${C.falseAlarm}" stroke-width="0.45" stroke-linejoin="round"/>
      <g transform="translate(69.5 49.5) scale(1.15)">
        <circle r="2.4" fill="${C.falseAlarm}"/>
        <path d="M-0.8,-0.8 L0.8,0.8 M0.8,-0.8 L-0.8,0.8" fill="none" stroke="#fff" stroke-width="0.52" stroke-linecap="round"/>
      </g>
    </g>
    <g class="impl-label">
      ${text('violating implementation', 12, 52.2, { size: 2.5, weight: 750 })}
      ${text('passes tests, breaks the spec', 12, 56.2, { size: 1.82, fill: MUTED })}
    </g>
    <g class="impl-code">
      ${rect(11, 60.4, 55, 8.0, { fill: SUNK, rx: 1.4 })}
      ${text('return text.toLowerCase()', 13.2, 65.05, { size: 1.85, mono: true })}
      ${text('// never strips', 44.8, 65.05, { size: 1.85, mono: true, fill: C.falseAlarm })}
    </g>
    <g class="impl-status">
      <g class="ist-label">${text('original tests', 12, 77.4, { size: 1.8, fill: MUTED })}</g>
      <g class="ist ist-0">${checkBadge(33, 76.8, 2.0)}</g>
      <g class="ist ist-1">${checkBadge(39.5, 76.8, 2.0)}</g>
      <g class="ist ist-2">${checkBadge(46, 76.8, 2.0)}</g>
      <g class="ist-read">${text('3 / 3 pass', 51.5, 77.4, { size: 2.0, weight: 700, fill: C.faithful })}</g>
    </g>
  </g>`

  frame(root, `
    .h0, .h1 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
  `, `
    <div class="h0">Passing tests is not enough</div>
    <div class="h1">Passes every original test, breaks the spec</div>
    <svg class="layer" ${LAYER}>${specCard}${testsBlock}${witness}${implCard}</svg>`)

  const tl = gsap.timeline()
  gsap.set([
    '.h0', '.h1', '.spec-frame', '.spec-label', '.specline', '.spec-hi',
    '.tests-head', '.tr', '.tb', '.tp', '.tread',
    '.wit-head', '.gchip', '.gfork', '.gout', '.wchip', '.wfork', '.wout', '.wnote',
    '.impl-card', '.impl-label', '.impl-code', '.ist-label', '.ist', '.ist-read',
  ], { autoAlpha: 0 })

  // State 0 — the specification, the existing tests that all pass, and the input they never try.
  tl.to('.h0', { autoAlpha: 1, duration: 0.2 }, T(0, 0))
  tl.fromTo('.spec-frame', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0.02))
  tl.fromTo('.spec-label', { autoAlpha: 0, x: -4 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T(0, 0.07))
  tl.fromTo('.specline', { autoAlpha: 0, x: -4 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T(0, 0.10))
  tl.fromTo('.tests-head', { autoAlpha: 0, x: 6 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.12))
  const rowF = [0.16, 0.23, 0.30]
  rowF.forEach((f, i) => {
    tl.fromTo(`.tr-${i}`, { autoAlpha: 0, x: -5 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T(0, f))
    tl.fromTo(`.tb-${i}`, { autoAlpha: 0, y: 2.6 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'back.out(1.8)', immediateRender: false }, T(0, f + 0.06))
    tl.fromTo(`.tp-${i}`, { attr: { r: 2.2 }, autoAlpha: 0.7 }, { attr: { r: 5.4 }, autoAlpha: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, f + 0.2))
  })
  tl.to('.tread', { autoAlpha: 1, duration: 0.3 }, T(0, 0.43))
  // "a test suite only checks the cases it happens to include": the gap the suite leaves out.
  tl.fromTo('.wit-head', { autoAlpha: 0, x: 6 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0.58))
  tl.fromTo('.gchip', { autoAlpha: 0, y: 4 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power2.out', immediateRender: false }, T(0, 0.64))
  tl.to('.gfork', { autoAlpha: 1, duration: 0.3 }, T(0, 0.70))
  tl.to('.gout-0', { autoAlpha: 1, duration: 0.3 }, T(0, 0.74))
  tl.to('.gout-1', { autoAlpha: 1, duration: 0.3 }, T(0, 0.78))

  // State 1 — the violating implementation passes every original test, and the untested input breaks the spec.
  tl.to('.h0', { autoAlpha: 0, duration: 0.15 }, T(1))
  tl.to('.h1', { autoAlpha: 1, duration: 0.2 }, T(1, 0.02))
  tl.fromTo('.impl-card', { autoAlpha: 0, x: -8 }, { autoAlpha: 1, x: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(1, 0.02))
  tl.fromTo('.impl-label', { autoAlpha: 0, x: -4 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T(1, 0.07))
  tl.to('.impl-code', { autoAlpha: 1, duration: 0.3 }, T(1, 0.10))
  // passes every original test: the three ticks land on the three rows in turn.
  tl.to('.ist-label', { autoAlpha: 1, duration: 0.25 }, T(1, 0.28))
  const passF = [0.32, 0.36, 0.40]
  passF.forEach((f, i) => {
    tl.fromTo(`.ist-${i}`, { autoAlpha: 0, y: 2.2 }, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'back.out(1.8)', immediateRender: false }, T(1, f))
    tl.fromTo(`.tp-${i}`, { attr: { r: 2.2 }, autoAlpha: 0.7 }, { attr: { r: 5.4 }, autoAlpha: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(1, f + 0.07))
  })
  tl.to('.ist-read', { autoAlpha: 1, duration: 0.25 }, T(1, 0.47))
  // the untested ? becomes the witness input " Hello ", which splits into its two answers.
  tl.to(['.gchip', '.gfork'], { autoAlpha: 0, duration: 0.2 }, T(1, 0.56))
  tl.to(['.wchip', '.wfork'], { autoAlpha: 1, duration: 0.28 }, T(1, 0.58))
  tl.to(['.gout-0', '.gout-1'], { autoAlpha: 0, duration: 0.2 }, T(1, 0.62))
  tl.fromTo('.wout-0', { autoAlpha: 0, x: -3 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T(1, 0.66))
  tl.fromTo('.wout-1', { autoAlpha: 0, x: -3 }, { autoAlpha: 1, x: 0, duration: 0.3, ease: 'power2.out', immediateRender: false }, T(1, 0.74))
  tl.to('.wnote', { autoAlpha: 1, duration: 0.25 }, T(1, 0.80))
  // the witness breaks the one word the tests never exercised.
  tl.to('.spec-hi', { autoAlpha: 1, duration: 0.3 }, T(1, 0.85))

  tl.set({}, {}, T(2))
  return tl
})
