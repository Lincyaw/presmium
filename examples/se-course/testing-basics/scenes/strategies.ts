import { gsapScene } from '@lincyaw/addon-motion/scene'
import { CLASSES, COLS, GRID, REPRESENTATIVES, ROWS, TOTAL, classBox, cx, cy, gridBox, randomPicks } from './space.ts'
import type { InputClass } from './space.ts'
import { clicks } from './clicks.ts'
import { ROLE, TYPE } from './theme.ts'

// One input space, four ways to choose from it.
// The main grid stays put. The tray keeps a miniature of each selection, in comparison order.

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
const ROWS_AT = { goal: 17, box: 30, stage: 39 }

const COMPARE = [
  { goal: ['sample', 'uniformly'], box: 'black box', stage: 'all test stages' },
  { goal: ['check', 'requirements'], box: 'black box', stage: 'all test stages' },
  { goal: ['exercise', 'branches'], box: 'white box', stage: 'unit testing' },
]
const NAMES = ['Random', 'Functional', 'Structural']

/** Where a strategy's picture goes when it is fitted to height `h` with its corner at (x, y): the move of its centre. */
const CENTRE = { x: gridBox.x + gridBox.w / 2, y: gridBox.y + gridBox.h / 2 }
const fit = (x: number, y: number, h: number) => {
  const scale = h / gridBox.h
  return { x: x + gridBox.w * scale / 2 - CENTRE.x, y: y + h / 2 - CENTRE.y, scale }
}
const shelfPicture = (k: number) => fit(CARD.x[k]! + 2, SHELF.y + 2, SHELF.h - 4)
const columnPicture = (k: number) => fit(CARD.x[k]! + 6.7, 44, 27.6)

const at2 = ([r, c]: Cell) => `cx="${cx(c)}" cy="${cy(r)}"`
const every = (f: (r: number, c: number) => string) => Array.from({ length: TOTAL }, (_, i) => f(Math.floor(i / COLS), i % COLS)).join('')
const dots = (cells: Cell[]) => cells.map(p => `<g><circle class="st-disc" ${at2(p)} r="1.6"/></g>`).join('')
const outline = (k: { rows: Cell, cols: Cell }, cls: string, style = '') => {
  const b = classBox(k as InputClass)
  return `<rect class="${cls}" style="${style}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="1.4"/>`
}
const frameRect = (cls: string) => `<rect class="${cls}" x="${gridBox.x}" y="${gridBox.y}" width="${gridBox.w}" height="${gridBox.h}" rx="2"/>`
const RINGS = every((r, c) => `M${cx(c) - 1.35} ${cy(r)}a1.35 1.35 0 1 0 2.7 0a1.35 1.35 0 1 0 -2.7 0`)

const picture = (k: number, body: string, cells: Cell[]) => {
  const marks = `${body}<path class="st-ring" d="${RINGS}"/>${dots(cells)}`
  return `<g class="st-pic-${k}">${marks}</g><g class="st-mini-${k}">${frameRect('st-copy-frame')}${marks}</g>`
}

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

export default gsapScene(ctx => {
  const { root, gsap, color } = ctx
  const reqs = CLASSES.map((_, i) => {
    const y = 23.3 + i * 2.65
    return `<g class="st-req"><circle cx="74.2" cy="${y}" r="0.6"/><rect x="76.4" y="${y - 0.5}" width="${[15, 12.5, 15.5, 11, 14, 15, 12][i]}" height="1" rx="0.5"/></g>`
  }).join('')
  const bits = (y: number) => Array.from({ length: 32 }, (_, i) => `<rect class="st-bit" x="${L + i * 2.65}" y="${y}" width="2.1" height="4.6" rx="0.4"/>`).join('')
  const code = BRANCHES.map((b, i) => {
    const y = CODE_LINE(i)
    const head = b.head.replace(/^(else if|if|else)/, '<tspan class="st-kw">$1</tspan>').replace(' < ', ' &lt; ')
    return `<g class="st-line st-line-${i}">
      <g class="st-hit" ><rect x="${L + 1.5}" y="${y - 4.6}" width="${R - L - 3}" height="6.2" rx="0.8" style="fill:var(--pm-color-category-${b.tone}-soft)"/><rect x="${L + 1.5}" y="${y - 4.6}" width="1.1" height="6.2" rx="0.4" style="fill:var(--pm-color-category-${b.tone})"/></g>
      <text class="st-code" x="${L + 5}" y="${y}">${head} <tspan class="st-kw">return</tspan> ${b.call}(x)</text></g>`
  }).join('')
  const cells = COMPARE.map((k, i) => {
    const x = CARD.x[i]! + 3
    const mark = `<rect class="st-mark" x="${x}" y="${ROWS_AT.box - 2.75}" width="3" height="3" rx="0.4" style="fill:${i < 2 ? 'var(--pm-color-shadow)' : ROLE.surface}"/>`
    return {
      goal: text(x, ROWS_AT.goal, k.goal[0]!, 'st-body') + text(x, ROWS_AT.goal + 4.2, k.goal[1]!, 'st-body'),
      box: mark + text(x + 4.6, ROWS_AT.box, k.box, 'st-body'),
      stage: text(x, ROWS_AT.stage, k.stage, 'st-body'),
    }
  })
  const row = (id: 'goal' | 'box' | 'stage') => `<g class="st-row st-row-${id}">${text(58, ROWS_AT[id], id, 'st-small st-end')}
    ${cells.map(c => c[id]).join('')}</g>`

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
      .st-frame { fill: none; stroke: ${ROLE.input}; stroke-width: 0.25; }
      .st-copy-frame { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.25; }
      .st-copy-rings { fill: none; stroke: ${ROLE.input}; stroke-width: 0.32; }
      .st-class { fill: none; stroke: ${ROLE.outline}; stroke-width: 0.42; }
      .st-region { stroke-width: 0.42; }
      .st-card { fill: ${ROLE.sunk}; }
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
      <g class="st-rings">${every((r, c) => `<circle class="st-ring" cx="${cx(c)}" cy="${cy(r)}" r="${GRID.r}"/>`)}</g>
      <g class="st-exhaustive-grid">${every((r, c) => `<circle class="st-disc st-all" cx="${cx(c)}" cy="${cy(r)}" r="0"/>`)}</g>

      <g class="st-one-tip"><circle class="st-zoom" cx="${ZOOM.x}" cy="${cy(ONE[0])}" r="${ZOOM.r}"/>${text(87, cy(ONE[0]) + 1.5, 'one input', 'st-lead')}</g>
      <g class="st-space"><path class="st-lead-line" d="M${gridBox.x + gridBox.w} 14.5H58"/>${text(L, 16, 'Input space', 'st-name')}</g>
      <g class="st-possible">${text(87, 33.4, 'possible inputs', 'st-lead')}</g>
      <g class="st-total"><text class="st-name">${TOTAL}</text></g>

      <g class="st-full">${text(CENTRE.x, 74.1, `Exhaustive: all ${TOTAL}`, 'st-body st-mid')}</g>

      <g class="st-count">${text(R, HEAD, 'chosen', 'st-small st-end')}<circle class="st-disc" cx="146.6" cy="${HEAD - 1.2}" r="1.6"/>${text(132.6, HEAD, String(TOTAL), 'st-name st-accent st-end st-n')}${text(133.4, HEAD, `/ ${TOTAL}`, 'st-lead st-muted')}</g>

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
      ${NAMES.map((n, k) => text(L, HEAD, n, `st-name st-title-${k}`) +
        text(CARD.x[k]! + 3, HEAD, n, 'st-name st-column-name') +
        (k < 2 ? text(CARD.x[k]! + 14.6, SHELF.y + 11.6, n, `st-small st-shelf-${k}`) : '')).join('')}
    </svg>`

  const { tl, q, show, hide, move, swap } = clicks(ctx)
  gsap.set(q('.st-total'), { svgOrigin: '0 0', x: L - 0.4, y: 33.4, scale: 3 })
  gsap.set(q('.st-program'), { fill: color('shadow') })
  const exhaustive = '.st-exhaustive, .st-int, .st-strip, .st-2-64, .st-rate, .st-years'
  const random = '.st-title-0, .st-die, .st-cap-uniform, .st-cap-blind'
  const functional = '.st-title-1, .st-doc, .st-cap-reqs, .st-cap-black'
  const structural = '.st-title-2, .st-codes, .st-cap-code, .st-cap-white'
  NAMES.forEach((_, i) => {
    const mini = `.st-mini-${i}`
    gsap.set(q(mini), { svgOrigin: `${CENTRE.x} ${CENTRE.y}`, ...shelfPicture(i) })
    gsap.set(q(`${mini} .st-disc`), { attr: { r: 2.3 } })
    gsap.set(q(`${mini} .st-ring`), { strokeWidth: 0.55, autoRound: false })
    move(5, mini, columnPicture(i))
  })
  // Keep each denominator and count exact, including during a change of strategy.
  ;[TOTAL, PICKS.length, REPRESENTATIVES.length, BRANCHES.length].forEach((count, i) => {
    tl.set(q('.st-n'), { textContent: count }, (ctx.at(i + 1) + ctx.durations[i + 1]! / 2) / 1000)
  })
  swap(1, '.st-one, .st-one-tip, .st-space, .st-possible, .st-total', `${exhaustive}, .st-count`)
  move(1, '.st-all', { attr: { r: 1.6 } })
  move(2, '.st-all', { attr: { r: 0 } })
  swap(2, exhaustive, `${random}, .st-box`)
  show(2, '.st-pic-0')
  swap(3, `${random}, .st-pic-0`, `${functional}, .st-pic-1`)
  show(3, '.st-card-0, .st-shelf-0, .st-mini-0')
  swap(4, `${functional}, .st-pic-1, .st-program-name, .st-io`, `${structural}, .st-pic-2`)
  show(4, '.st-card-1, .st-shelf-1, .st-mini-1')
  move(4, '.st-program', { attr: OPEN, fill: color('surface') })
  swap(5, `${structural}, .st-pic-2, .st-shelf-0, .st-shelf-1, .st-count`, '.st-row, .st-column-name, .st-mini-2')
  hide(5, '.st-box')
  show(5, '.st-full, .st-card-2')
  move(5, '.st-all', { attr: { r: GRID.r } })
  move(5, '.st-rings, .st-frame, .st-exhaustive-grid', { scale: 0.94, svgOrigin: `${CENTRE.x} ${gridBox.y}` })
  move(5, '.st-card-0, .st-card-1', { attr: { y: COLUMN.y, height: COLUMN.h } })
  return tl
})
