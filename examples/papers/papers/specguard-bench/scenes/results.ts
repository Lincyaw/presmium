import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C, D } from './paper.ts'

// The core results page. The same eight agent rows carry the page through seven states:
//   0 bars       — detection (grey) above faithfulness (green) for each agent; the rows grow in together.
//   1 faithful   — the dashed 63% ceiling and the "42–63% faithfulness" readout.
//   2 gap        — the "11–25 points: detection − faithfulness" readout.
//   3 edge       — the "71–86% edge coverage" readout.
//   4 failures   — each row becomes the failure mix: false alarm (red, 34–66%) and missed violation (amber);
//                  the headline and legend switch, and the "34–66%" readout appears.
//   5 witness    — the witness fork marks the six agents whose most missed violations persist, with "6 / 8".
//   6 bottleneck — "19–46%": at most, scenarios' share of failures.
// Each state is one transition at its start: the new elements fade in (with a small move) and the state holds.

const A = D.agents
const S = D.summary
const ROW0 = 14.5
const STEP = 6.5
const X0 = 32
const K = 0.74 // one percent of the bar scale, in layer units (160 × 90 across the frame)
const X100 = X0 + 100 * K
const cy = (i: number) => ROW0 + i * STEP

const rnd = (v: number) => Math.round(v)
const FAITH = `${rnd(S.faithfulMin)}–${rnd(S.faithfulMax)}%` // 42–63%
const GAP = `${rnd(S.gapMin)}–${rnd(S.gapMax)}` // 11–25
const EDGE = `${rnd(S.edgeMin)}–${rnd(S.edgeMax)}%` // 71–86%
const FA = `${S.falseAlarmShareMin}–${S.falseAlarmShareMax}%` // 34–66%
const SCEN = `${S.scenarioShareMax[0]}–${S.scenarioShareMax[1]}%` // 19–46%

const FORK_PATH =
  'M0.2,0 H2.4 M2.4,0 C3.8,0 3.8,-1.55 5.2,-1.55 M2.4,0 C3.8,0 3.8,1.55 5.2,1.55'
const fork = (x: number, y: number, cls: string) =>
  `<g class="wit ${cls}" transform="translate(${x} ${y}) scale(1.2)">
    <path d="${FORK_PATH}" fill="none" stroke="${C.missed}" stroke-width="0.42" stroke-linecap="round"/>
    <circle cx="5.7" cy="-1.55" r="0.62" fill="${C.missed}"/>
    <circle cx="5.7" cy="1.55" r="0.62" fill="${C.missed}"/>
  </g>`

const legendFork = `<svg class="forki" viewBox="0 0 7 4" aria-hidden="true">
  <path d="M0.2,2 H2.4 M2.4,2 C3.7,2 3.7,0.7 5,0.7 M2.4,2 C3.7,2 3.7,3.3 5,3.3" fill="none" stroke="${C.missed}" stroke-width="0.45" stroke-linecap="round"/>
  <circle cx="5.7" cy="0.7" r="0.6" fill="${C.missed}"/><circle cx="5.7" cy="3.3" r="0.6" fill="${C.missed}"/>
</svg>`

export default gsapScene(({ root, gsap, at, durations }) => {
  const { T } = clock(at, durations)
  const capX = X0 + S.faithfulMax * K

  const labels = A.map((a, i) => `
    <text class="al al-${i}" x="30" y="${cy(i) - 0.75}" font-size="1.45" fill="var(--c-muted)" text-anchor="end">${escape(a.harness)}</text>
    <text class="al al-${i}" x="30" y="${cy(i) + 1.75}" font-size="2.1" font-weight="700" text-anchor="end">${escape(a.model)}</text>
  `).join('')

  const s0 = A.map((a, i) => `
    <rect class="bd bd-${i}" x="${X0}" y="${cy(i) - 2.0}" width="0" height="1.75" rx="0.35" fill="${C.detection}"/>
    <rect class="bf bf-${i}" x="${X0}" y="${cy(i) + 0.25}" width="0" height="1.75" rx="0.35" fill="${C.faithful}"/>
    <text class="vd vd-${i}" x="${X0 + a.detection * K + 0.9}" y="${cy(i) - 0.85}" font-size="1.8" font-weight="650" fill="var(--c-muted)" stroke="var(--c-surface)" stroke-width="0.55" paint-order="stroke" style="font-variant-numeric:tabular-nums">${a.detection.toFixed(1)}</text>
    <text class="vf vf-${i}" x="${X0 + a.faithfulness * K + 0.9}" y="${cy(i) + 1.65}" font-size="1.8" font-weight="700" fill="${C.faithful}" stroke="var(--c-surface)" stroke-width="0.55" paint-order="stroke" style="font-variant-numeric:tabular-nums">${a.faithfulness.toFixed(1)}</text>
  `).join('')

  const s1 = A.map((a, i) => `
    <rect class="rfa rfa-${i}" x="${X0}" y="${cy(i) - 1.4}" width="${a.falseAlarmShare * K}" height="2.8" rx="0.35" fill="${C.falseAlarm}"/>
    <rect class="rms rms-${i}" x="${X0 + a.falseAlarmShare * K}" y="${cy(i) - 1.4}" width="${a.missed * K}" height="2.8" rx="0.35" fill="${C.missed}"/>
    <text class="tfa tfa-${i}" x="${X0 + (a.falseAlarmShare * K) / 2}" y="${cy(i) + 0.65}" font-size="1.8" font-weight="700" text-anchor="middle" fill="#ffffff">${a.falseAlarmShare}</text>
    <text class="tms tms-${i}" x="${X0 + (a.falseAlarmShare + a.missed / 2) * K}" y="${cy(i) + 0.65}" font-size="1.8" font-weight="700" text-anchor="middle" fill="#2b1d00">${a.missed}</text>
  `).join('')

  const forks = A.map((a, i) => (a.persistentMajority ? fork(X100 + 3.4, cy(i), `wit-${i}`) : '')).join('')

  const ticks = [0, 25, 50, 75, 100].map(t => `
    <line x1="${X0 + t * K}" y1="65" x2="${X0 + t * K}" y2="65.9" stroke="var(--c-line-strong)" stroke-width="0.25"/>
    <text x="${X0 + t * K}" y="68.8" font-size="1.7" text-anchor="middle" fill="var(--c-muted)">${t}${t === 100 ? '%' : ''}</text>
  `).join('')

  frame(root, `
    .h0, .h1 { position: absolute; left: 5cqw; top: 4.5cqh; font-size: 2.5cqw; font-weight: 800; line-height: 1.2; white-space: nowrap; }
    .side { position: absolute; right: 4cqw; top: 12cqh; width: 22cqw; }
    .side .k { margin-bottom: 3.6cqh; }
    .side b { display: block; font-size: 2.55cqw; line-height: 1.05; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .side span { display: block; margin-top: 0.45cqh; font-size: 1.3cqw; line-height: 1.4; color: var(--pm-color-muted); }
    .legend { position: absolute; left: 5cqw; top: 84cqh; display: flex; gap: 2.4cqw; align-items: center; font-size: 1.28cqw; color: var(--pm-color-muted); white-space: nowrap; }
    .legend b { color: var(--pm-color-ink); font-weight: 700; }
    .sw { display: inline-block; width: 1.9cqw; height: 0.6cqw; border-radius: 99cqw; margin-right: 0.55cqw; vertical-align: middle; }
    .forki { display: inline-block; width: 2.6cqw; height: 1.5cqw; margin-right: 0.5cqw; vertical-align: middle; overflow: visible; }
    .src { position: absolute; left: 5cqw; top: 88cqh; font-size: 1.15cqw; color: var(--pm-color-muted); white-space: nowrap; }
    .al, .vd, .vf, .tfa, .tms, .wit { font-family: var(--pm-font-sans); }
  `, `
    <div class="h0">No agent is faithful on more than 63% of tasks</div>
    <div class="h1">False alarms make up 34–66% of failures</div>
    <div class="side k0">
      <div class="k k0a"><b>${FAITH}</b><span>faithfulness<br>8 agents · 291 tasks</span></div>
      <div class="k k0b"><b>${GAP}</b><span>points:<br>detection − faithfulness</span></div>
      <div class="k k0c"><b>${EDGE}</b><span>edge coverage<br>code the scenarios execute</span></div>
    </div>
    <div class="side k1">
      <div class="k k1a"><b>${FA}</b><span>of failures are<br>false alarms</span></div>
      <div class="k k1b"><b>${S.persistentMajorityCount} / 8</b><span>agents still miss most<br>with witness scenarios</span></div>
      <div class="k k1c"><b>${SCEN}</b><span>at most: scenarios'<br>share of failures</span></div>
    </div>
    <div class="legend l0">
      <span><i class="sw" style="background:${C.detection}"></i><b>Detection</b> — rejects the violating one</span>
      <span><i class="sw" style="background:${C.faithful}"></i><b>Faithfulness</b> — rejects violations, no false alarms</span>
    </div>
    <div class="legend l1">
      <span><i class="sw" style="background:${C.falseAlarm}"></i><b>False alarm</b> — rejects something permitted</span>
      <span><i class="sw" style="background:${C.missed}"></i><b>Missed violation</b> — violation not rejected</span>
      <span>${legendFork}<b>Witness</b> — input where the two differ</span>
    </div>
    <div class="src">Table 1 · Fig. 3 · 291 tasks · 8 coding agents</div>
    <svg class="layer" ${LAYER}>
      <g class="axis">
        <line x1="${X0}" y1="65" x2="${X100}" y2="65" stroke="var(--c-line-strong)" stroke-width="0.3"/>
        ${ticks}
      </g>
      <g class="cap">
        <line x1="${capX}" y1="10" x2="${capX}" y2="64" stroke="var(--c-muted)" stroke-width="0.25" stroke-dasharray="0.7 0.7"/>
        <text x="${capX + 0.8}" y="11" font-size="1.8" font-weight="700" fill="var(--c-muted)">63%</text>
      </g>
      <g class="labels">${labels}</g>
      <g class="s0">${s0}</g>
      <g class="s1">${s1}</g>
      <g class="forks">${forks}</g>
    </svg>
  `)

  const tl = gsap.timeline()
  gsap.set(['.h0', '.h1', '.l0', '.l1', '.cap', '.labels', '.s0', '.s1', '.forks',
    '.k0a', '.k0b', '.k0c', '.k1a', '.k1b', '.k1c'], { autoAlpha: 0 })

  // State 0 — bars: headline, legend and the eight rows (labels, grey detection bars, green faithfulness bars)
  // grow and fade in together.
  tl.fromTo(['.h0', '.l0'], { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(0, 0))
  tl.fromTo(['.labels', '.s0'], { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: false }, T(0, 0))
  A.forEach((a, i) => {
    const grow = { duration: 0.45, ease: 'power2.out' }
    tl.to(`.bd-${i}`, { attr: { width: a.detection * K }, ...grow }, T(0, 0))
    tl.to(`.bf-${i}`, { attr: { width: a.faithfulness * K }, ...grow }, T(0, 0))
    tl.fromTo(`.vd-${i}`, { attr: { x: X0 } }, { attr: { x: X0 + a.detection * K + 0.9 }, immediateRender: false, ...grow }, T(0, 0))
    tl.fromTo(`.vf-${i}`, { attr: { x: X0 } }, { attr: { x: X0 + a.faithfulness * K + 0.9 }, immediateRender: false, ...grow }, T(0, 0))
  })

  // State 1 — faithful: the dashed 63% ceiling and the "42–63% faithfulness" readout.
  tl.to('.cap', { autoAlpha: 1, duration: 0.4, ease: 'power1.out' }, T(1, 0))
  tl.fromTo('.k0a', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(1, 0))

  // State 2 — gap: the "11–25 points: detection − faithfulness" readout.
  tl.fromTo('.k0b', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(2, 0))

  // State 3 — edge: the "71–86% edge coverage" readout.
  tl.fromTo('.k0c', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(3, 0))

  // State 4 — failures: the rows crossfade to the failure mix (red false alarm + amber missed violation); the
  // headline, legend and readouts crossfade to match.
  tl.to(['.h0', '.l0', '.s0', '.cap', '.k0'], { autoAlpha: 0, duration: 0.15, ease: 'power1.out' }, T(4, 0))
  tl.to(['.h1', '.l1', '.s1', '.k1a'], { autoAlpha: 1, duration: 0.3, ease: 'power1.out' }, T(4, 0.1))

  // State 5 — witness: the fork appears on the six persistent agents, with the "6 / 8" readout.
  tl.fromTo('.forks', { autoAlpha: 0, x: -4 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(5, 0))
  tl.fromTo('.k1b', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(5, 0))

  // State 6 — bottleneck: the "19–46%" readout (at most, scenarios' share of failures).
  tl.fromTo('.k1c', { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, T(6, 0))

  tl.set({}, {}, T(7))
  return tl
})
