import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clock, escape, frame, LAYER } from '../../../kit/frame.ts'
import { C, D } from './paper.ts'

// The core results page. Two states share the same eight agent rows:
//   0 results  — detection (grey) and faithfulness (green) for each agent; faithfulness stops at 63%, detection
//                runs 11–25 points ahead of it.
//   1 failures — each row becomes the failure mix: false alarm (red, 34–66%) and missed violation (amber), and
//                the witness fork marks the six agents whose most missed violations persist.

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
    <rect class="rfa rfa-${i}" x="${X0}" y="${cy(i) - 1.4}" width="0" height="2.8" rx="0.35" fill="${C.falseAlarm}"/>
    <rect class="rms rms-${i}" x="${X0 + a.falseAlarmShare * K}" y="${cy(i) - 1.4}" width="0" height="2.8" rx="0.35" fill="${C.missed}"/>
    <text class="tfa tfa-${i}" x="${X0 + (a.falseAlarmShare * K) / 2}" y="${cy(i) + 0.65}" font-size="1.8" font-weight="700" text-anchor="middle" fill="#ffffff">${a.falseAlarmShare}</text>
    <text class="tms tms-${i}" x="${X0 + (a.falseAlarmShare + a.missed / 2) * K}" y="${cy(i) + 0.65}" font-size="1.8" font-weight="700" text-anchor="middle" fill="#2b1d00">${a.missed}</text>
    ${a.persistentMajority ? fork(X100 + 3.4, cy(i), `wit-${i}`) : ''}
  `).join('')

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
    .forki { width: 2.6cqw; height: 1.5cqw; margin-right: 0.5cqw; vertical-align: middle; overflow: visible; }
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
      <div class="k k1c"><b>≤ ${SCEN}</b><span>scenarios' share<br>of failures</span></div>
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
        <line x1="${capX}" y1="11" x2="${capX}" y2="64" stroke="var(--c-muted)" stroke-width="0.25" stroke-dasharray="0.7 0.7"/>
        <text x="${capX + 0.8}" y="12.6" font-size="1.8" font-weight="700" fill="var(--c-muted)">63%</text>
      </g>
      <g class="labels">${labels}</g>
      <g class="s0">${s0}</g>
      <g class="s1">${s1}</g>
    </svg>
  `)

  const tl = gsap.timeline()
  gsap.set(['.h1', '.k1', '.l1', '.s1', '.cap'], { autoAlpha: 0 })
  gsap.set(['.al', '.vd', '.vf', '.k0a', '.k0b', '.k0c', '.k1a', '.k1b', '.k1c', '.l0'], { autoAlpha: 0 })
  gsap.set(['.tfa', '.tms', '.wit'], { autoAlpha: 0 })

  // State 0 — eight agents: detection (grey) above, faithfulness (green) below.
  tl.to('.l0', { autoAlpha: 1, duration: 0.3 }, T(0, 0.01))
  A.forEach((a, i) => {
    const f = 0.04 + i * 0.047
    tl.to(`.al-${i}`, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, T(0, f))
    tl.to(`.bd-${i}`, { attr: { width: a.detection * K }, duration: 0.6, ease: 'power2.out' }, T(0, f + 0.01))
    tl.to(`.bf-${i}`, { attr: { width: a.faithfulness * K }, duration: 0.6, ease: 'power2.out' }, T(0, f + 0.12))
    tl.to(`.vd-${i}`, { autoAlpha: 1, duration: 0.22 }, T(0, f + 0.26))
    tl.to(`.vf-${i}`, { autoAlpha: 1, duration: 0.22 }, T(0, f + 0.38))
  })
  // the 63% ceiling and the three readouts, in the order the narration gives them
  tl.to(['.cap'], { autoAlpha: 1, duration: 0.35 }, T(0, 0.30))
  tl.to('.k0a', { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, T(0, 0.32))
  tl.to('.k0b', { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, T(0, 0.56))
  tl.to('.k0c', { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, T(0, 0.78))

  // State 1 — the same rows become the failure mix; witness fork on the six persistent agents.
  tl.to(['.h0', '.k0', '.l0', '.s0', '.cap'], { autoAlpha: 0, duration: 0.3 }, T(1))
  tl.to(['.h1', '.l1', '.k1'], { autoAlpha: 1, duration: 0.35 }, T(1, 0.02))
  tl.to('.s1', { autoAlpha: 1, duration: 0.01 }, T(1, 0.02))
  A.forEach((a, i) => {
    const f = 0.05 + i * 0.045
    tl.to(`.rfa-${i}`, { attr: { width: a.falseAlarmShare * K }, duration: 0.55, ease: 'power2.out' }, T(1, f))
    tl.to(`.tfa-${i}`, { autoAlpha: 1, duration: 0.22 }, T(1, f + 0.28))
    tl.to(`.rms-${i}`, { attr: { width: a.missed * K }, duration: 0.55, ease: 'power2.out' }, T(1, f + 0.12))
    tl.to(`.tms-${i}`, { autoAlpha: 1, duration: 0.22 }, T(1, f + 0.44))
  })
  const major = A.map((a, i) => ({ a, i })).filter(({ a }) => a.persistentMajority)
  major.forEach(({ i }, j) => {
    tl.to(`.wit-${i}`, { autoAlpha: 1, duration: 0.3, ease: 'power2.out' }, T(1, 0.52 + j * 0.022))
  })
  tl.to('.k1a', { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, T(1, 0.14))
  tl.to('.k1b', { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, T(1, 0.52))
  tl.to('.k1c', { autoAlpha: 1, duration: 0.35, ease: 'power2.out' }, T(1, 0.78))

  tl.set({}, {}, T(2))
  return tl
})
