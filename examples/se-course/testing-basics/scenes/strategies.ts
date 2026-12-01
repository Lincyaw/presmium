import { gsapScene } from '@lincyaw/addon-motion/scene'
import { CLASSES, COLS, GRID, REPRESENTATIVES, ROWS, TOTAL, classBox, cx, cy, gridBox, randomPicks } from './space.ts'
import type { InputClass } from './space.ts'
import { ROLE, TYPE } from './theme.ts'

// Page 1, `strategies`: one input space, four ways to choose from it.
// The grid never moves. A strategy's choice (its chosen inputs with their outlines or regions) and its name belong
// together: when the next strategy starts they leave the grid for a tray below the panel, and in `compare` the tray
// rises into the three columns. The program is one box all along: closed (black) for random and functional testing,
// opened to show its code for structural testing, and the small box mark of the last column in the end.
// Beats are fractions of their state (`T`), so that they follow a longer state; every move is at most 0.9 s (`D`).

type Cell = [number, number]
const ONE: Cell = [13, 10] // the input that the first state names
const PICKS = randomPicks(12)

// The branches of the illustrative code and the inputs that reach them; the chosen input is the middle one.
interface Branch { head: string, call: string, rows: Cell, cols: Cell, tone: number }
const BRANCHES: Branch[] = [
  { head: 'if (c < 5)', call: 'f', rows: [0, 17], cols: [0, 4], tone: 5 },
  { head: 'else if (r < 3)', call: 'g', rows: [0, 2], cols: [5, 10], tone: 8 },
  { head: 'else', call: 'h', rows: [3, 17], cols: [5, 10], tone: 7 },
]
const middle = (k: { rows: Cell, cols: Cell }): Cell => [Math.floor((k.rows[0] + k.rows[1]) / 2), Math.floor((k.cols[0] + k.cols[1]) / 2)]

// The panel: header, two halves with a caption each, the tray.
const L = 60, R = 158, LEFT = 83, RIGHT = 135
const HEAD = 8.2
const CAPTION = 47.4
const CARD = { w: 30.5, x: [60, 93.75, 127.5] }
const SHELF = { y: 53.2, h: 21 }
const COLUMN = { y: gridBox.y, h: gridBox.h }
const CLOSED = { x: 123, y: 19.5, width: 24, height: 17, rx: 1.6 }
const OPEN = { x: L, y: 14, width: R - L, height: 28, rx: 1.6 }
const CODE_LINE = (i: number) => 26.2 + i * 6.4
const ROWS_AT = { goal: 46.4, box: 59.8, stage: 70 }

const COMPARE = [
  { goal: ['cover', 'corner cases'], box: 'black box', stage: 'all test stages' },
  { goal: ['cover all', 'requirements'], box: 'black box', stage: 'all test stages' },
  { goal: ['cover all', 'the code'], box: 'white box', stage: 'unit testing' },
]
const NAMES = ['Random', 'Functional', 'Structural']

/** Where a strategy's picture goes when it is fitted to height `h` with its corner at (x, y): the move of its centre. */
const CENTRE = { x: gridBox.x + gridBox.w / 2, y: gridBox.y + gridBox.h / 2 }
const fit = (x: number, y: number, h: number) => {
  const scale = h / gridBox.h
  return { x: x + gridBox.w * scale / 2 - CENTRE.x, y: y + h / 2 - CENTRE.y, scale }
}
const shelfPicture = (k: number) => fit(CARD.x[k]! + 2, SHELF.y + 2, SHELF.h - 4)
const shelfName = (k: number) => ({ x: CARD.x[k]! + 14.6, y: SHELF.y + 11.6, scale: 0.66 })
const columnPicture = (k: number) => fit(CARD.x[k]! + 3, 4.6, 27.6)
const columnName = (k: number) => ({ x: CARD.x[k]! + 3, y: 38.4, scale: 1 })

const at2 = ([r, c]: Cell) => `cx="${cx(c)}" cy="${cy(r)}"`
const every = (f: (r: number, c: number) => string) => Array.from({ length: TOTAL }, (_, i) => f(Math.floor(i / COLS), i % COLS)).join('')
const dots = (cells: Cell[]) => cells.map(p => `<g><circle class="st-ripple" ${at2(p)} r="1.6"/><circle class="st-disc" ${at2(p)} r="0"/></g>`).join('')
const outline = (k: { rows: Cell, cols: Cell }, cls: string, style = '') => {
  const b = classBox(k as InputClass)
  return `<rect class="${cls}" style="${style}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="1.4"/>`
}
const frameRect = (cls: string) => `<rect class="${cls}" x="${gridBox.x}" y="${gridBox.y}" width="${gridBox.w}" height="${gridBox.h}" rx="2"/>`
const RINGS = every((r, c) => `M${cx(c) - 1.35} ${cy(r)}a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0`)

/**
 * A strategy's picture. It lies over the grid with its own copy of the rings (hidden until it leaves), so that it lifts
 * off like a sheet and the grid below stays.
 */
const picture = (k: number, body: string, cells: Cell[]) => `<g class="st-pic st-pic-${k}">${frameRect('st-copy st-copy-frame')}${body}<path class="st-copy st-copy-rings" d="${RINGS}"/><g class="st-dots">${dots(cells)}</g></g>`

// The magnified input: a cone of tangents from the small ring to the big one.
const ZOOM = { x: 73.5, r: 8.6 }
const CONE = (() => {
  const y = cy(ONE[0]), x = cx(ONE[1]), sin = (ZOOM.r - GRID.r) / (ZOOM.x - x), cos = Math.sqrt(1 - sin * sin)
  const p = (px: number, pr: number, side: number) => `${px - pr * sin} ${y + side * pr * cos}`
  const a = p(x, GRID.r, -1), b = p(ZOOM.x, ZOOM.r, -1), c = p(ZOOM.x, ZOOM.r, 1), d = p(x, GRID.r, 1)
  return `<path class="st-cone" d="M${a}L${b}L${c}L${d}Z"/><path class="st-lead-line" d="M${a}L${b}M${c}L${d}"/>`
})()

const text = (x: number, y: number, body: string, cls = '') => `<text class="${cls}" x="${x}" y="${y}">${body}</text>`
const arrow = (x1: number, x2: number, y: number) => `<path class="st-arrow" d="M${x1} ${y}H${x2 - 1.4}"/><path class="st-head" d="M${x2} ${y}l-2.4 -1.2v2.4z"/>`

export default gsapScene(({ root, gsap, at, durations, color }) => {
  const reqs = CLASSES.map((_, i) => {
    const y = 23.3 + i * 2.65
    return `<g class="st-req"><circle cx="74.2" cy="${y}" r="0.6"/><rect x="76.4" y="${y - 0.5}" width="${[15, 12.5, 15.5, 11, 14, 15, 12][i]}" height="1" rx="0.5"/></g>`
  }).join('')
  const bits = (y: number) => Array.from({ length: 32 }, (_, i) => `<rect class="st-bit" x="${L + i * 2.65}" y="${y}" width="2.1" height="4.6" rx="0.4"/>`).join('')
  const code = BRANCHES.map((b, i) => {
    const y = CODE_LINE(i)
    const head = b.head.replace(/^(else if|if|else)/, '<tspan class="st-kw">$1</tspan>').replace(' < ', ' &lt; ')
    return `<g class="st-line st-line-${i}">
      <g class="st-hit" style="opacity:0"><rect x="${L + 1.5}" y="${y - 4.6}" width="${R - L - 3}" height="6.2" rx="0.8" style="fill:var(--pm-color-category-${b.tone}-soft)"/><rect x="${L + 1.5}" y="${y - 4.6}" width="1.1" height="6.2" rx="0.4" style="fill:var(--pm-color-category-${b.tone})"/></g>
      <text class="st-code" x="${L + 5}" y="${y}">${head} <tspan class="st-kw">return</tspan> ${b.call}(x)</text></g>`
  }).join('')
  const cells = COMPARE.map((k, i) => {
    const x = CARD.x[i]! + 3
    const mark = i < 2 ? `<rect class="st-mark" x="${x}" y="${ROWS_AT.box - 2.75}" width="3" height="3" rx="0.4"/>` : ''
    return {
      goal: text(x, ROWS_AT.goal, k.goal[0]!, 'st-body') + text(x, ROWS_AT.goal + 4.2, k.goal[1]!, 'st-body'),
      box: mark + text(x + 4.6, ROWS_AT.box, k.box, 'st-body'),
      stage: text(x, ROWS_AT.stage, k.stage, 'st-body'),
    }
  })
  const row = (id: 'goal' | 'box' | 'stage') => `<g class="st-row st-row-${id}">${text(58, ROWS_AT[id], id, 'st-small st-end')}
    ${CARD.x.map(x => `<path class="st-rule" d="M${x + 3} ${ROWS_AT[id] - 5}H${x + CARD.w - 3}"/>`).join('')}${cells.map(c => c[id]).join('')}</g>`

  root.innerHTML = `
    <style>
      .st { display: block; width: 100%; height: 100%; max-width: none; font-family: var(--pm-font-sans); font-variant-numeric: tabular-nums; text-rendering: geometricPrecision; }
      .st text { fill: ${ROLE.ink}; }
      .st .st-small { font-size: ${TYPE.small}px; fill: ${ROLE.muted}; }
      .st .st-body { font-size: ${TYPE.body}px; }
      .st .st-lead { font-size: ${TYPE.lead}px; }
      .st .st-name { font-size: ${TYPE.lead}px; font-weight: 600; }
      .st .st-big { font-size: ${TYPE.big}px; font-weight: 600; }
      .st .st-mid { text-anchor: middle; }
      .st .st-end { text-anchor: end; }
      .st .st-muted { fill: ${ROLE.muted}; }
      .st .st-accent { fill: ${ROLE.chosen}; }
      .st .st-code { font: ${TYPE.lead}px var(--pm-font-mono); white-space: pre; }
      .st .st-kw { fill: var(--pm-color-syntax-keyword); }
      .st-ring { fill: none; stroke: ${ROLE.input}; stroke-width: 0.32; }
      .st-disc { fill: ${ROLE.chosen}; }
      .st-ripple { fill: none; stroke: ${ROLE.chosen}; stroke-width: 0.5; opacity: 0; }
      .st-frame { fill: none; stroke: ${ROLE.input}; stroke-width: 0.25; }
      .st-copy { opacity: 0; }
      .st-copy-frame { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.25; }
      .st-copy-rings { fill: none; stroke: ${ROLE.input}; stroke-width: 0.32; }
      .st-class { fill: none; stroke: ${ROLE.outline}; stroke-width: 0.42; }
      .st-region { opacity: 0; stroke-width: 0.42; }
      .st-card { fill: ${ROLE.sunk}; }
      .st-rule { fill: none; stroke: var(--pm-color-line); stroke-width: 0.25; }
      .st-lead-line { fill: none; stroke: ${ROLE.muted}; stroke-width: 0.25; }
      .st-zoom { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 1.4; }
      .st-cone { fill: ${ROLE.sunk}; stroke: none; }
      .st-die > rect { fill: ${ROLE.surface}; stroke: ${ROLE.ink}; stroke-width: 0.5; }
      .st-die > circle { fill: ${ROLE.ink}; }
      .st-program { stroke: ${ROLE.input}; stroke-width: 0.4; }
      .st .st-program-label { fill: var(--pm-color-sheen); font: ${TYPE.body}px var(--pm-font-mono); text-anchor: middle; }
      .st-mark { fill: var(--pm-color-shadow); stroke: ${ROLE.input}; stroke-width: 0.3; }
      .st-arrow { fill: none; stroke: ${ROLE.muted}; stroke-width: 0.4; }
      .st-head { fill: ${ROLE.muted}; }
      .st-paper { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.35; stroke-linejoin: round; }
      .st-req { fill: ${ROLE.input}; }
      .st-bit { fill: ${ROLE.sunk}; stroke: ${ROLE.input}; stroke-width: 0.22; }
    </style>
    <svg class="st" viewBox="0 0 160 76" aria-hidden="true">
      <g class="st-one">${CONE}</g>
      ${frameRect('st-frame')}
      ${[0, 1, 2].map(k => `<rect class="st-card st-card-${k}" x="${CARD.x[k]}" y="${k < 2 ? SHELF.y : COLUMN.y}" width="${CARD.w}" height="${k < 2 ? SHELF.h : COLUMN.h}" rx="1.6"/>`).join('')}
      <g class="st-rings">${every((r, c) => `<circle class="st-ring" cx="${cx(c)}" cy="${cy(r)}" r="0"/>`)}</g>
      <g>${every((r, c) => `<circle class="st-disc st-all" cx="${cx(c)}" cy="${cy(r)}" r="0"/>`)}</g>

      <g class="st-one-tip"><circle class="st-zoom" cx="${ZOOM.x}" cy="${cy(ONE[0])}" r="${ZOOM.r}"/>${text(87, cy(ONE[0]) + 1.5, 'one input', 'st-lead')}</g>
      <g class="st-space"><path class="st-lead-line" d="M${gridBox.x + gridBox.w} 14.5H58"/>${text(L, 16, 'Input space', 'st-name')}</g>
      <g class="st-possible">${text(87, 33.4, 'possible inputs', 'st-lead')}</g>
      <g class="st-total"><text class="st-name">0</text></g>

      <g class="st-infeasible">${text(CENTRE.x, 74.1, 'Exhaustive: not feasible', 'st-small st-mid')}</g>

      <path class="st-rule st-headline" d="M${L} 11.2H${R}"/>
      <g class="st-count">${text(R, HEAD, 'chosen', 'st-small st-end')}<circle class="st-disc" cx="146.6" cy="${HEAD - 1.2}" r="1.6"/>${text(132.6, HEAD, '0', 'st-name st-accent st-end st-n')}${text(133.4, HEAD, '/', 'st-lead st-muted')}</g>

      <g class="st-exhaustive">${text(L, HEAD, 'Exhaustive', 'st-name')}</g>
      <g class="st-int">${text(L, 22.5, 'Two int parameters', 'st-lead')}</g>
      <g class="st-strip">${bits(27)}${text(R, 30.5, '32 bits', 'st-small st-end')}</g>
      <g class="st-strip">${bits(34)}${text(R, 37.5, '32 bits', 'st-small st-end')}</g>
      <g class="st-2-64"><text x="${L}" y="60"><tspan class="st-big">2</tspan><tspan class="st-lead" font-weight="600" dy="-3.2">64</tspan><tspan class="st-lead" dy="3.2" dx="1.6">inputs</tspan></text></g>
      <g class="st-rate"><text class="st-body st-mid" x="107" y="53"><tspan>at 10</tspan><tspan class="st-sup" dy="-1.3" font-size="${TYPE.small}">9</tspan><tspan dy="1.3"> runs per second</tspan></text>${arrow(88, 126, 57.4)}</g>
      <g class="st-years">${text(130, 60, '585', 'st-big')}${text(145.6, 60, 'years', 'st-lead')}</g>

      <g transform="translate(${LEFT} 37)"><g class="st-die"><rect x="-11" y="-11" width="22" height="22" rx="3.6"/>${[[-5.6, -5.6], [5.6, -5.6], [0, 0], [-5.6, 5.6], [5.6, 5.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.75"/>`).join('')}</g></g>
      <g class="st-cap st-cap-uniform">${text(LEFT, 57, 'chosen uniformly', 'st-body st-mid')}</g>
      <g class="st-cap st-cap-blind">${text(RIGHT, 57, 'no knowledge of the program', 'st-body st-mid')}</g>

      <g class="st-doc"><path class="st-paper" d="M70 14H92L96 18V42H70Z"/><path class="st-paper" d="M92 14V18H96"/>${text(73, 19.8, 'Requirements', 'st-small')}${reqs}</g>
      <g class="st-cap st-cap-reqs">${text(LEFT, CAPTION, 'from the requirements', 'st-body st-mid')}</g>
      <g class="st-cap st-cap-black">${text(RIGHT, CAPTION, 'black box', 'st-body st-mid')}</g>

      <g class="st-box"><g class="st-io"><circle class="st-disc" cx="114" cy="28" r="1.6"/>${arrow(116.6, 122, 28)}${arrow(148, 154, 28)}</g>
      <rect class="st-program" x="${CLOSED.x}" y="${CLOSED.y}" width="${CLOSED.width}" height="${CLOSED.height}" rx="${CLOSED.rx}"/>
      <g class="st-program-name">${text(RIGHT, 29.1, 'program', 'st-program-label')}</g></g>
      <g class="st-codes"><g class="st-code-note">${text(L + 5, 19.2, 'x: the input at row r, column c', 'st-small')}</g>${code}</g>
      <g class="st-cap st-cap-code">${text(LEFT, CAPTION, 'from the code', 'st-body st-mid')}</g>
      <g class="st-cap st-cap-white">${text(RIGHT, CAPTION, 'white box', 'st-body st-mid')}</g>

      ${row('goal')}${row('box')}${row('stage')}
      ${picture(0, '', PICKS)}
      ${picture(1, CLASSES.map(k => outline(k, 'st-class')).join(''), REPRESENTATIVES)}
      ${picture(2, BRANCHES.map(b => outline(b, 'st-region', `fill:var(--pm-color-category-${b.tone}-soft);stroke:var(--pm-color-category-${b.tone})`)).join(''), BRANCHES.map(middle))}
      ${NAMES.map((n, k) => `<g class="st-title st-title-${k}"><text class="st-name">${n}</text></g>`).join('')}
    </svg>`

  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const one = (s: string) => root.querySelector<SVGElement>(s)!
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f: number) => Math.min(0.9, f * durations[k]! / 1000)
  const tl = gsap.timeline()

  // Everything later than the first beat starts hidden.
  const hidden = ['.st-frame', '.st-card', '.st-one', '.st-one-tip', '.st-space', '.st-possible', '.st-total', '.st-headline', '.st-count',
    '.st-exhaustive', '.st-int', '.st-strip', '.st-2-64', '.st-rate', '.st-years', '.st-infeasible', '.st-die', '.st-cap', '.st-doc', '.st-io', '.st-program',
    '.st-program-name', '.st-codes', '.st-line', '.st-code-note', '.st-row', '.st-title']
  gsap.set(q(hidden.join(',')), { opacity: 0 })
  gsap.set(q('.st-pic'), { svgOrigin: `${CENTRE.x} ${CENTRE.y}` })
  gsap.set(q('.st-title, .st-total'), { svgOrigin: '0 0' })
  gsap.set(q('.st-class'), { drawSVG: '0%' })
  gsap.set(q('.st-box'), { svgOrigin: `${RIGHT} 28`, y: 9, scale: 1.2 })
  gsap.set(q('.st-program'), { fill: color('shadow') })
  gsap.set(q('.st-req'), { fill: color('line-strong') })
  gsap.set(q('.st-title'), { x: L, y: HEAD })
  gsap.set(q('.st-total'), { x: L - 0.4, y: 33.4, scale: 3 })

  const show = (s: string, k: number, f: number, from: { x?: number, y?: number } = {}, d = 0.12) =>
    tl.fromTo(q(s), { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: D(k, d), ease: 'power2.out', immediateRender: false }, T(k, f))
  const hide = (s: string, k: number, f: number, d = 0.1) => tl.to(q(s), { opacity: 0, duration: D(k, d), ease: 'power1.in' }, T(k, f))
  const count = (el: SVGElement, from: number, to: number, k: number, f: number, d: number, ease = 'none') =>
    tl.fromTo(el, { textContent: from }, { textContent: to, snap: { textContent: 1 }, duration: d, ease, immediateRender: false }, T(k, f))
  const n = one('.st-n')
  const light = (dot: Element, t: number, k: number) => {
    const [ripple, disc] = [...dot.children]
    tl.to(disc!, { attr: { r: 1.6 }, duration: 0.26, ease: 'back.out(3)' }, t)
    tl.fromTo(ripple!, { opacity: 0.8, attr: { r: 1.6 } }, { opacity: 0, attr: { r: 4.4 }, duration: Math.min(0.42, at(k + 1) / 1000 - t - 0.02), ease: 'power2.out', immediateRender: false }, t)
  }
  const dotsOf = (k: number) => [...one(`.st-pic-${k} .st-dots`).children]
  // A picture's marks grow against its scale, so that they stay readable in the tray and in the columns.
  const TRAY = { ring: 0.55, line: 1.1, dot: 2.3 }
  const COLUMNS = { ring: 0.5, line: 0.9, dot: 2 }
  /** A strategy's picture goes to `to`; `cross` shrinks it first, to clear what lies in between, and `drop` also brings it down last. */
  const move = (k: number, state: number, f: number, d: number, to: { x: number, y: number, scale: number }, marks: typeof TRAY, way: 'straight' | 'cross' | 'drop' = 'straight') => {
    const t = T(state, f), duration = D(state, d), ease = 'power3.inOut'
    tl.to(q(`.st-pic-${k}`), { x: to.x, duration, ease }, t)
    tl.to(q(`.st-pic-${k}`), { scale: to.scale, duration, ease: way === 'straight' ? ease : 'power2.out' }, t)
    tl.to(q(`.st-pic-${k}`), { y: to.y, duration: way === 'drop' ? duration * 0.7 : duration, ease: way === 'drop' ? 'power2.inOut' : ease }, way === 'drop' ? t + duration * 0.55 : t)
    tl.to(q(`.st-pic-${k} .st-copy`), { strokeWidth: marks.ring, duration, ease, autoRound: false }, t)
    tl.to(q(`.st-pic-${k} > rect:not(.st-copy)`), { strokeWidth: marks.line, duration, ease, autoRound: false }, t)
    tl.to(q(`.st-pic-${k} .st-disc`), { attr: { r: marks.dot }, duration, ease }, t)
  }
  /** The picture lifts off the grid: its own frame and rings show. */
  const lift = (k: number, state: number, f: number) => tl.to(q(`.st-pic-${k} .st-copy`), { opacity: 1, duration: D(state, 0.05), ease: 'none' }, T(state, f))
  const rename = (k: number, state: number, f: number, d: number, to: { x: number, y: number, scale: number }) => tl.to(q(`.st-title-${k}`), { ...to, duration: D(state, d), ease: 'power3.inOut' }, T(state, f))

  // 0 space. One input is named, and all the others spread out from it; then the whole gets its name.
  {
    const rings = q('.st-ring')
    const dist = (i: number) => Math.hypot(Math.floor(i / COLS) - ONE[0], (i % COLS) - ONE[1])
    const far = Math.max(...rings.map((_, i) => dist(i)))
    rings.forEach((ring, i) => {
      const d = dist(i)
      tl.to(ring, { attr: { r: GRID.r }, duration: 0.38, ease: 'back.out(2.2)' }, d === 0 ? T(0, 0.02) : T(0, 0.3 + 0.36 * d / far))
    })
    show('.st-one', 0, 0.12, {}, 0.14)
    show('.st-one-tip', 0, 0.12, { x: -4 }, 0.14)
    tl.to(q('.st-total'), { opacity: 1, duration: 0.15 }, T(0, 0.3))
    show('.st-possible', 0, 0.3, {}, 0.08)
    // The number is how many inputs are out: each counts when it is half grown.
    const out = rings.map((_, i) => dist(i) === 0 ? 0 : 0.36 * dist(i) / far * durations[0]! / 1000 + 0.06).sort((a, b) => a - b)
    const span = out.at(-1)!
    tl.fromTo(one('.st-total text'), { textContent: 0 }, { textContent: TOTAL, snap: { textContent: 1 }, duration: span, ease: p => out.filter(t => t <= p * span + 1e-6).length / TOTAL, immediateRender: false }, T(0, 0.3))
    tl.to(q('.st-frame'), { opacity: 1, duration: D(0, 0.12) }, T(0, 0.82))
    show('.st-space', 0, 0.84, { x: -2 }, 0.14)
  }

  // 1 exhaustive. Every input is run, in reading order; then the same for two ints.
  {
    const k = 1
    hide('.st-one, .st-one-tip, .st-space, .st-possible', k, 0)
    tl.to(q('.st-total'), { x: 135.8, y: HEAD, scale: 1, duration: D(k, 0.18), ease: 'power3.inOut' }, T(k, 0.02))
    show('.st-exhaustive', k, 0.1, { x: -2 })
    tl.to(q('.st-headline'), { opacity: 1, duration: D(k, 0.1) }, T(k, 0.12))
    tl.to(q('.st-count'), { opacity: 1, duration: D(k, 0.08) }, T(k, 0.16))
    const start = T(k, 0.22), span = T(k, 0.55) - start
    q('.st-all').forEach((disc, i) => tl.to(disc, { attr: { r: 1.6 }, duration: 0.16, ease: 'back.out(2)' }, start + span * i / TOTAL))
    count(n, 0, TOTAL, k, 0.22, span)
    show('.st-int', k, 0.57, { x: -2 }, 0.08)
    q('.st-strip').forEach((strip, s) => {
      tl.to(strip, { opacity: 1, duration: 0.1 }, T(k, 0.6 + 0.06 * s))
      tl.fromTo([...strip.querySelectorAll('.st-bit')], { opacity: 0 }, { opacity: 1, duration: 0.05, stagger: D(k, 0.08) / 32, immediateRender: false }, T(k, 0.6 + 0.06 * s))
    })
    show('.st-2-64', k, 0.74, { x: -2 }, 0.1)
    show('.st-rate', k, 0.82, { x: -3 }, 0.1)
    show('.st-years', k, 0.89, { x: -2 }, 0.1)
  }

  // 2 random. The grid clears; the die appears, still, and twelve inputs light.
  {
    const k = 2
    q('.st-all').forEach((disc, i) => tl.to(disc, { attr: { r: 0 }, duration: 0.14, ease: 'power1.in' }, T(k, 0) + D(k, 0.12) * (TOTAL - 1 - i) / TOTAL))
    count(n, TOTAL, 0, k, 0, D(k, 0.15))
    hide('.st-exhaustive, .st-int, .st-strip, .st-2-64, .st-rate, .st-years', k, 0)
    tl.to(q('.st-title-0'), { opacity: 1, duration: D(k, 0.1) }, T(k, 0.12))
    show('.st-die', k, 0.18, {}, 0.1)
    show('.st-cap-uniform', k, 0.28, {}, 0.1)
    show('.st-program, .st-program-name, .st-io', k, 0.3, {}, 0.1)
    show('.st-cap-blind', k, 0.34, {}, 0.1)
    const start = T(k, 0.4), span = T(k, 0.86) - start
    dotsOf(0).forEach((dot, i) => light(dot, start + span * (i + 0.5) / PICKS.length, k))
    count(n, 0, PICKS.length, k, 0.4, span)
  }

  // 3 functional. Each requirement groups inputs; one representative per group.
  {
    const k = 3
    hide('.st-die, .st-cap-uniform, .st-cap-blind', k, 0)
    lift(0, k, 0)
    move(0, k, 0.05, 0.26, shelfPicture(0), TRAY)
    rename(0, k, 0.05, 0.26, shelfName(0))
    tl.to(q('.st-card-0'), { opacity: 1, duration: D(k, 0.12) }, T(k, 0.06))
    tl.to(q('.st-box'), { y: 0, scale: 1, duration: D(k, 0.22), ease: 'power3.inOut' }, T(k, 0.08))
    tl.to(q('.st-frame'), { opacity: 0, duration: D(k, 0.12) }, T(k, 0.44))
    count(n, PICKS.length, 0, k, 0.05, D(k, 0.2))
    tl.to(q('.st-title-1'), { opacity: 1, duration: D(k, 0.1) }, T(k, 0.28))
    show('.st-doc', k, 0.3, { y: 2 }, 0.12)
    show('.st-cap-reqs', k, 0.34, {}, 0.08)
    show('.st-cap-black', k, 0.34, {}, 0.08)
    q('.st-class').forEach((rect, i) => {
      const t = T(k, 0.43 + 0.042 * i)
      tl.to(q('.st-req')[i]!, { fill: color('ink'), duration: 0.12 }, t)
      tl.to(rect, { drawSVG: '100%', duration: D(k, 0.13), ease: 'power2.inOut' }, t + 0.05)
    })
    const start = T(k, 0.74), span = T(k, 0.88) - start
    dotsOf(1).forEach((dot, i) => light(dot, start + span * (i + 0.5) / CLASSES.length, k))
    count(n, 0, CLASSES.length, k, 0.74, span)
  }

  // 4 structural. The box opens and shows its code; every branch needs an input that reaches it.
  {
    const k = 4
    hide('.st-doc, .st-cap-reqs, .st-cap-black', k, 0)
    lift(1, k, 0)
    move(1, k, 0.05, 0.2, shelfPicture(1), TRAY, 'drop')
    rename(1, k, 0.02, 0.22, shelfName(1))
    tl.to(q('.st-card-1'), { opacity: 1, duration: D(k, 0.12) }, T(k, 0.06))
    count(n, CLASSES.length, 0, k, 0.05, D(k, 0.2))
    tl.to(q('.st-title-2'), { opacity: 1, duration: D(k, 0.1) }, T(k, 0.26))
    hide('.st-io, .st-program-name', k, 0.22, 0.06)
    tl.to(q('.st-program'), { attr: OPEN, fill: color('surface'), duration: D(k, 0.18), ease: 'power3.inOut' }, T(k, 0.26))
    tl.set(q('.st-codes'), { opacity: 1 }, T(k, 0.4))
    // The picture's own rings take the place of the grid's, which the tints would cover.
    tl.set(q('.st-pic-2 .st-copy-rings'), { opacity: 1 }, T(k, 0.45))
    tl.set(q('.st-rings'), { opacity: 0 }, T(k, 0.45))
    show('.st-code-note', k, 0.4, {}, 0.08)
    q('.st-line').forEach((line, i) => tl.to(line, { opacity: 1, duration: D(k, 0.06) }, T(k, 0.41 + 0.02 * i)))
    show('.st-cap-code', k, 0.42, {}, 0.08)
    show('.st-cap-white', k, 0.42, {}, 0.08)
    q('.st-region').forEach((region, i) => {
      const f = 0.49 + 0.145 * i
      tl.to(q('.st-hit')[i]!, { opacity: 1, duration: D(k, 0.06) }, T(k, f))
      tl.to(region, { opacity: 1, duration: D(k, 0.08) }, T(k, f + 0.045))
      light(dotsOf(2)[i]!, T(k, f + 0.09), k)
      tl.set(n, { textContent: i + 1 }, T(k, f + 0.1))
    })
  }

  // 5 compare. The tray rises into three columns; the open box becomes the mark of its column.
  {
    const k = 5
    hide('.st-codes', k, 0, 0.05)
    hide('.st-cap-code, .st-cap-white, .st-headline, .st-count, .st-total', k, 0, 0.08)
    tl.to(q('.st-card-2'), { opacity: 1, duration: D(k, 0.1) }, T(k, 0.04))
    // Shrinks to the right before it comes down, so that it passes beside the tray.
    tl.to(q('.st-program'), { attr: { x: CARD.x[2]! + 3, width: 3, height: 3, rx: 0.4 }, strokeWidth: 0.3, autoRound: false, duration: D(k, 0.17), ease: 'power3.out' }, T(k, 0.05))
    tl.to(q('.st-program'), { attr: { y: ROWS_AT.box - 2.75 }, fill: color('sheen'), duration: D(k, 0.17), ease: 'power2.in' }, T(k, 0.05))
    tl.to(q('.st-frame'), { opacity: 1, duration: D(k, 0.12) }, T(k, 0.2))
    rename(2, k, 0.13, 0.18, columnName(2))
    lift(2, k, 0.12)
    tl.set(q('.st-rings'), { opacity: 1 }, T(k, 0.18))
    move(2, k, 0.18, 0.24, columnPicture(2), COLUMNS, 'cross')
    ;[0, 1].forEach(i => {
      const f = 0.38 + 0.04 * i
      tl.to(q(`.st-card-${i}`), { attr: { y: COLUMN.y, height: COLUMN.h }, duration: D(k, 0.2), ease: 'power3.inOut' }, T(k, f))
      move(i, k, f, 0.2, columnPicture(i), COLUMNS)
      rename(i, k, f + 0.07, 0.17, columnName(i))
    })
    // Only 1.8 units are free below the grid, less than a line of text: it draws in by 5% towards its top for the label.
    tl.to(q('.st-rings, .st-frame'), { scale: 0.95, svgOrigin: `${CENTRE.x} ${gridBox.y}`, duration: D(k, 0.16), ease: 'power3.inOut' }, T(k, 0.45))
    show('.st-infeasible', k, 0.62, {}, 0.06)
    ;(['goal', 'box', 'stage'] as const).forEach((id, i) => show(`.st-row-${id}`, k, 0.66 + 0.105 * i, { y: 1.5 }, 0.11))
  }
  return tl
})
