import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE } from './theme.ts'

// Page `eras`: one time axis and one program. Each era fills its part of the axis and does its own thing to the program;
// when the next one starts, its name and its dates go, and appear at their place on the axis once the new part has grown.
// The axis is drawn to scale. The first era has no dates of its own ("early 1950s"): its part is dashed.
// Beats are fractions of their state (`T`); every move is at most 0.9 s (`D`).

interface Era { name: string, dates: string, from: number, to: number, width: number, points: string[], key?: string, big: string[] }
// `width`: the name in ems of IBM Plex Sans 600 (measured once), to centre it on its part of the axis.
const ERAS: Era[] = [
  { name: 'Debugging', dates: 'early 1950s', from: 1950, to: 1954, width: 4.94, points: ['testing and debugging not distinguished', 'focus: fixing bugs'], big: ['Testing? Testers?'] },
  { name: 'Demonstration', dates: '1957-1978', from: 1957, to: 1979, width: 6.89, points: ['testing a separate activity'], big: ['Software requirements', 'satisfied?'] },
  { name: 'Destruction', dates: '1979-1982', from: 1979, to: 1983, width: 5.41, points: ['testing separated from debugging'], big: ['Break code,', 'find errors'] },
  { name: 'Evaluation', dates: '1983-1987', from: 1983, to: 1988, width: 4.91, points: ['evaluate and measure quality'], big: ['When to stop?'] },
  { name: 'Prevention', dates: '1988-2000', from: 1988, to: 2001, width: 5.03, points: ['testable and non-testable code'], key: 'key', big: ['Identify testing', 'techniques'] },
]
const DATES_W = 5.2 // the dates, in ems
const AXIS = { x: 4, y: 64, h: 3.6, scale: 150 / 51, end: 157 }
const X = (year: number) => AXIS.x + (year - 1950) * AXIS.scale
const SMALL = TYPE.small / TYPE.lead
/** Where a text of `w` ems starts on the axis: the first at its start, the two short eras away from each other, the others centred. */
const start = (i: number, w: number) => {
  const e = ERAS[i]!, size = w * TYPE.small
  return i === 0 ? X(e.from) : i === 2 ? X(e.to) - 0.6 - size : i === 3 ? X(e.from) + 0.6 : (X(e.from) + X(e.to) - size) / 2
}
const L = 60, R = 158, HEAD = 8.2 // the panel, as on the other pages
const P = { x: 17, y: 5, w: 27, h: 33 } // the program
const BAR = (i: number) => P.y + 9.6 + i * 3.7

const text = (x: number, y: number, body: string, cls = '', more = '') => `<text class="${cls}" x="${x}" y="${y}" ${more}>${body}</text>`
// Testing and debugging share one outline at first; then each has its own.
const PILL = { testing: { x: 8, w: 16 }, debugging: { x: 31, w: 21 }, merged: { x: 12, w: 37 }, y: 41.6, h: 7 }
const ERRORS: [number, number][] = [[7, 13], [21, 10], [20, 26]]
const NAMES = ['testing', 'debugging'] as const

export default gsapScene(({ root, gsap, at, durations, color }) => {
  const widths = [18, 13, 16, 10, 17, 9]
  const barX = (i: number) => P.x + 3.4 + [0, 2.2, 4][i % 3]!
  const bars = widths.map((w, i) => `<rect class="er-bar er-bar-${i}" x="${barX(i)}" y="${BAR(i)}" width="${w}" height="1.3" rx="0.65"/>`).join('')
  root.innerHTML = `
    <style>
      .er { display: block; width: 100%; height: 100%; max-width: none; font-family: var(--pm-font-sans); font-variant-numeric: tabular-nums; text-rendering: geometricPrecision; }
      .er text { fill: ${ROLE.ink}; }
      .er .er-small { font-size: ${TYPE.small}px; fill: ${ROLE.muted}; }
      .er .er-body { font-size: ${TYPE.body}px; }
      .er .er-lead { font-size: ${TYPE.lead}px; }
      .er .er-name { font-size: ${TYPE.lead}px; font-weight: 600; }
      .er .er-big { font-size: ${TYPE.big}px; font-weight: 600; }
      .er .er-mid { text-anchor: middle; }
      .er .er-end { text-anchor: end; }
      .er .er-muted { fill: ${ROLE.muted}; }
      .er-axis { fill: none; stroke: ${ROLE.input}; stroke-width: 0.4; }
      .er-axis-head { fill: ${ROLE.input}; }
      .er-span { fill: ${ROLE.ink}; }
      .er-span-0 { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.5; stroke-dasharray: 1.3 0.9; }
      .er-rule { fill: none; stroke: var(--pm-color-line); stroke-width: 0.25; }
      .er-panel { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.5; }
      .er-line { fill: none; stroke: ${ROLE.input}; stroke-width: 0.3; }
      .er-bar { fill: ${ROLE.input}; }
      .er-pill { fill: ${ROLE.sunk}; stroke: ${ROLE.input}; stroke-width: 0.3; }
      .er-wall { fill: none; stroke: ${ROLE.outline}; stroke-width: 0.7; stroke-linecap: round; }
      .er-box { fill: ${ROLE.surface}; stroke: ${ROLE.ink}; stroke-width: 0.5; }
      .er-tick { fill: none; stroke: ${ROLE.pass}; stroke-width: 0.8; stroke-linecap: round; stroke-linejoin: round; }
      .er-crack { fill: none; stroke: ${ROLE.failure}; stroke-width: 0.7; stroke-linejoin: round; stroke-linecap: round; }
      .er-error { fill: none; stroke: ${ROLE.failure}; stroke-width: 0.9; stroke-linecap: round; }
      .er-dial { fill: none; stroke: ${ROLE.input}; stroke-width: 1.6; }
      .er-needle { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.8; stroke-linecap: round; }
      .er-hub { fill: ${ROLE.ink}; }
      .er-part { fill: ${ROLE.surface}; stroke: ${ROLE.ink}; stroke-width: 0.5; }
      .er-part-no { stroke: ${ROLE.input}; stroke-dasharray: 1.4 1; }
    </style>
    <svg class="er" viewBox="0 0 160 76" aria-hidden="true">
      <g class="er-time"><path class="er-axis" d="M${AXIS.x} ${AXIS.y + AXIS.h / 2}H${AXIS.end - 2}"/><path class="er-axis-head" d="M${AXIS.end} ${AXIS.y + AXIS.h / 2}l-2.6 -1.3v2.6z"/></g>
      ${ERAS.map((e, i) => `<rect class="er-span er-span-${i}" x="${X(e.from)}" y="${AXIS.y}" width="0" height="${AXIS.h}" rx="${i === 0 ? 0.6 : 0}"/>`).join('')}

      <g class="er-prog"><rect class="er-panel" x="${P.x}" y="${P.y}" width="${P.w}" height="${P.h}" rx="1.6"/><path class="er-line" d="M${P.x} ${P.y + 6}h${P.w}"/>${bars}</g>
      <g class="er-pills">${NAMES.map(id => `<rect class="er-pill er-pill-${id}" x="${PILL.merged.x}" y="${PILL.y}" width="${PILL.merged.w}" height="${PILL.h}" rx="3.5"/>`).join('')}
        ${NAMES.map(id => `<g class="er-pill-text er-text-${id}">${text(0, PILL.y + 4.6, id, 'er-body er-mid')}</g>`).join('')}
        <path class="er-wall" d="M27.5 ${PILL.y - 1.2}v${PILL.h + 2.4}"/></g>

      <g class="er-reqs">${[0, 1, 2].map(i => `<g transform="translate(2 ${P.y + 8 + i * 9})"><rect class="er-box" x="0" y="0" width="4.4" height="4.4" rx="0.6"/><rect class="er-bar" x="6" y="1.5" width="6" height="1.3" rx="0.65"/><path class="er-tick" d="M1 2.3l1 1.1 2 -2.5"/></g>`).join('')}</g>
      <g class="er-break"><path class="er-crack" d="M${P.x + 16} ${P.y}l-3 7 4.4 4.6 -5 6.4 4 4.4 -3.6 5.6 2 5"/>
        ${ERRORS.map(([x, y]) => `<path class="er-error" d="M${P.x + x - 1.6} ${P.y + y - 1.6}l3.2 3.2m0 -3.2l-3.2 3.2"/>`).join('')}</g>
      <g class="er-gauge"><path class="er-dial" d="M${P.x + 3.5} ${P.y + 24}a10 10 0 0 1 20 0"/><g class="er-hand"><path class="er-needle" d="M${P.x + 13.5} ${P.y + 24}h-7.6"/></g><circle class="er-hub" cx="${P.x + 13.5}" cy="${P.y + 24}" r="1.2"/></g>
      <g class="er-parts"><g class="er-yes"><rect class="er-part" x="2" y="${P.y + 1}" width="26" height="${P.h - 2}" rx="1.6"/>${widths.slice(0, 4).map((w, i) => `<rect class="er-bar" x="5" y="${P.y + 7 + i * 3.7}" width="${w}" height="1.3" rx="0.65"/>`).join('')}${text(15, 46, 'testable', 'er-body er-mid')}</g>
        <g class="er-no"><rect class="er-part er-part-no" x="32" y="${P.y + 1}" width="22" height="${P.h - 2}" rx="1.6"/>${widths.slice(1, 5).map((w, i) => `<rect class="er-bar" x="35" y="${P.y + 7 + i * 3.7}" width="${Math.min(w, 15)}" height="1.3" rx="0.65"/>`).join('')}${text(43, 46, 'non-testable', 'er-body er-mid')}</g></g>

      <path class="er-rule er-headline" d="M${L} 11.2H${R}"/>
      ${ERAS.map((e, i) => `<g class="er-card er-card-${i}">${e.points.map((p, j) => text(L, 19.6 + j * 7, p, 'er-lead er-point')).join('')}
        <g class="er-question">${e.key ? text(L, 29.6, e.key, 'er-lead er-muted') : ''}${e.big.map((b, j) => text(L, (e.big.length > 1 ? 38.4 : 43) + j * 9, b, 'er-big')).join('')}</g></g>`).join('')}
      ${ERAS.map(e => `<g class="er-who"><text class="er-name">${e.name}</text></g><g class="er-when"><text class="er-lead er-muted">${e.dates}</text></g>`).join('')}
    </svg>`

  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f: number) => Math.min(0.9, f * durations[k]! / 1000)
  const tl = gsap.timeline()
  const ease = 'power3.inOut'

  gsap.set(q('.er-axis-head, .er-span-0, .er-prog, .er-bar, .er-pills, .er-wall, .er-reqs, .er-tick, .er-break, .er-crack, .er-error, .er-gauge, .er-yes, .er-no, .er-headline, .er-point, .er-question, .er-who, .er-when'), { opacity: 0 })
  gsap.set(q('.er-reqs .er-bar, .er-parts .er-bar'), { opacity: 1 })
  gsap.set(q('.er-axis'), { drawSVG: '0%' })
  gsap.set(q('.er-tick, .er-crack'), { drawSVG: '0%' })
  gsap.set(q('.er-who, .er-when'), { svgOrigin: '0 0' })
  q('.er-who').forEach(e => gsap.set(e, { x: L, y: HEAD }))
  q('.er-when').forEach((e, i) => gsap.set(e, { x: R - (i === 0 ? 5.33 : DATES_W) * TYPE.lead, y: HEAD }))
  gsap.set(q('.er-text-testing'), { x: PILL.merged.x + 10 })
  gsap.set(q('.er-text-debugging'), { x: PILL.merged.x + 25 })
  const barCentre = (i: number) => `${barX(i) + widths[i]! / 2} ${BAR(i) + 0.65}`
  // The bugs of the first era: two lines of the program that are out of place.
  gsap.set(q('.er-bar-1'), { svgOrigin: barCentre(1), rotation: 17, fill: color('danger') })
  gsap.set(q('.er-bar-4'), { svgOrigin: barCentre(4), rotation: -13, fill: color('danger') })
  gsap.set(q('.er-hand'), { svgOrigin: `${P.x + 13.5} ${P.y + 24}` })

  const show = (s: string | SVGElement, k: number, f: number, from: { x?: number, y?: number } = {}, d = 0.12) =>
    tl.fromTo(typeof s === 'string' ? q(s) : s, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: D(k, d), ease: 'power2.out', immediateRender: false }, T(k, f))
  const fade = (s: string | SVGElement | SVGElement[], k: number, f: number, opacity: number, d = 0.08) => tl.to(typeof s === 'string' ? q(s) : s, { opacity, duration: D(k, d), ease: 'power1.inOut' }, T(k, f))

  // What every era does: the one before goes to its place, the axis fills, name and points come, then the large line.
  ERAS.forEach((era, k) => {
    const card = `.er-card-${k}`
    if (k === 0) {
      tl.to(q('.er-axis'), { drawSVG: '100%', duration: D(0, 0.18), ease: 'power2.inOut' }, T(0, 0))
      fade('.er-axis-head', 0, 0.16, 1, 0.04)
      fade('.er-prog', 0, 0.12, 1, 0.1)
      q('.er-prog .er-bar').forEach((bar, i) => fade(bar, 0, 0.16 + 0.015 * i, 1, 0.05))
      fade('.er-headline', 0, 0.24, 1, 0.06)
    } else {
      fade(`.er-card-${k - 1} .er-point, .er-card-${k - 1} .er-question`, k, 0, 0, 0.08)
      fade([q('.er-who')[k - 1]!, q('.er-when')[k - 1]!], k, 0, 0, 0.08)
      tl.set(q('.er-who')[k - 1]!, { x: start(k - 1, ERAS[k - 1]!.width), y: AXIS.y - 2.4, scale: SMALL }, T(k, 0.1))
      tl.set(q('.er-when')[k - 1]!, { x: start(k - 1, DATES_W), y: AXIS.y + AXIS.h + 4.6, scale: SMALL }, T(k, 0.1))
      tl.to(q(`.er-span-${k - 1}`), { [k === 1 ? 'stroke' : 'fill']: color('line-strong'), duration: D(k, 0.06) }, T(k, 0.1))
    }
    // The bar grows; then the names appear where they stay: the last era's on the axis, this one's in the header.
    const grow = k === 0 ? 0.26 : 0.16, grown = grow + 0.14
    tl.set(q(`.er-span-${k}`), { opacity: 1 }, T(k, grow))
    tl.to(q(`.er-span-${k}`), { attr: { width: X(era.to) - X(era.from) - (k === 0 ? 0 : 0.4) }, duration: D(k, 0.14), ease: 'power2.inOut' }, T(k, grow))
    if (k > 0) fade([q('.er-who')[k - 1]!, q('.er-when')[k - 1]!], k, grown, 1)
    fade([q('.er-who')[k]!, q('.er-when')[k]!], k, grown + (k === 0 ? 0 : 0.06), 1)
    q(`${card} .er-point`).forEach((p, j) => show(p, k, 0.43 + 0.06 * j, { x: -2 }, 0.1))
    show(`${card} .er-question`, k, 0.82, { x: -2 }, 0.14)
  })

  // 0 debugging. Testing and debugging are one thing: it puts wrong lines right.
  fade('.er-pills', 0, 0.5, 1)
  q('.er-bar-1, .er-bar-4').forEach((bar, i) => {
    tl.to(bar, { rotation: 0, duration: D(0, 0.12), ease: 'back.out(2)' }, T(0, 0.58 + 0.11 * i))
    tl.to(bar, { fill: color('line-strong'), duration: D(0, 0.1) }, T(0, 0.58 + 0.11 * i))
  })

  // 1 demonstration. The two come apart; testing ticks off the requirements.
  NAMES.forEach(id => {
    const to = PILL[id]
    tl.to(q(`.er-pill-${id}`), { attr: { x: to.x, width: to.w }, duration: D(1, 0.16), ease }, T(1, 0.48))
    tl.to(q(`.er-text-${id}`), { x: to.x + to.w / 2, duration: D(1, 0.16), ease }, T(1, 0.48))
  })
  fade('.er-reqs', 1, 0.6, 1, 0.06)
  q('.er-tick').forEach((tick, i) => {
    tl.set(tick, { opacity: 1 }, T(1, 0.65 + 0.06 * i))
    tl.to(tick, { drawSVG: '100%', duration: D(1, 0.06), ease: 'power1.out' }, T(1, 0.65 + 0.06 * i))
  })

  // 2 destruction. A wall between the two; testing breaks the code and finds errors.
  fade('.er-reqs', 2, 0, 0)
  fade('.er-wall', 2, 0.48, 1, 0.06)
  tl.set(q('.er-break'), { opacity: 1 }, T(2, 0.56))
  tl.set(q('.er-crack'), { opacity: 1 }, T(2, 0.56))
  tl.to(q('.er-crack'), { drawSVG: '100%', duration: D(2, 0.14), ease: 'power2.in' }, T(2, 0.56))
  q('.er-error').forEach((x, i) => {
    gsap.set(x, { svgOrigin: `${P.x + ERRORS[i]![0]} ${P.y + ERRORS[i]![1]}` })
    tl.fromTo(x, { opacity: 0, scale: 0.2 }, { opacity: 1, scale: 1, duration: D(2, 0.06), ease: 'back.out(3)', immediateRender: false }, T(2, 0.68 + 0.05 * i))
  })

  // 3 evaluation. The quality of the program is measured.
  fade('.er-break, .er-pills', 3, 0, 0)
  fade('.er-prog .er-bar', 3, 0.44, 0, 0.06)
  fade('.er-gauge', 3, 0.5, 1)
  tl.to(q('.er-hand'), { rotation: 128, duration: D(3, 0.22), ease: 'power3.out' }, T(3, 0.58))

  // 4 prevention. The program divides into a testable part and the rest.
  fade('.er-gauge', 4, 0, 0)
  fade('.er-prog .er-line', 4, 0.44, 0, 0.06)
  tl.to(q('.er-prog .er-panel'), { attr: { x: 2, y: P.y + 1, width: 26, height: P.h - 2 }, stroke: color('ink'), duration: D(4, 0.16), ease }, T(4, 0.5))
  tl.fromTo(q('.er-no'), { opacity: 0, x: -15 }, { opacity: 1, x: 0, duration: D(4, 0.16), ease, immediateRender: false }, T(4, 0.5))
  fade('.er-yes', 4, 0.66, 1, 0.08)
  return tl
})
