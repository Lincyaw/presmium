import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clicks } from './clicks.ts'
import { ROLE, TYPE } from './theme.ts'

// Keep the same program and row labels as the two descriptions become a comparison.

const PROG = { w: 30, h: 34 }
const HOME = { x: 2, y: 21 }
const INTENT = { x: 127, y: 38, rx: 21, ry: 15 }

const WAYS = [
  { name: 'Testing', lines: ['Run the program', 'Observe the result'], row: 'empirical', tone: 5, cells: [['manual', 'testing'], ['automated', 'testing']] },
  { name: 'Analysis', lines: ['Reason about', 'the code'], row: 'analytical', tone: 7, cells: [['inspection'], ['program', 'analysis']] },
]
const CARD = { x: 50 }
const HEADW = 43
const ROW = { h: 26, y: [12, 48] }
const CELL = { x: [101, 130.8], w: 27.2 }
const COLS = ['manual', 'automatic']

const text = (x: number, y: number, body: string, cls = '') => `<text class="${cls}" x="${x}" y="${y}">${body}</text>`
const head = (x: number, y: number, turn = 0) => `<path class="ta-head" transform="translate(${x} ${y}) rotate(${turn})" d="M0 0l-2.4 -1.2v2.4z"/>`
const person = (x: number, y: number) => `<g transform="translate(${x} ${y})"><circle class="ta-icon" cx="0" cy="-1.9" r="1.5"/><path class="ta-icon" d="M-2.9 2.8C-2.9 -0.2 2.9 -0.2 2.9 2.8Z"/></g>`
const gear = (x: number, y: number) => `<g transform="translate(${x} ${y})">${Array.from({ length: 8 }, (_, i) => `<path class="ta-icon" transform="rotate(${i * 45})" d="M0 -2.2V-3.1"/>`).join('')}<circle class="ta-icon" r="2.1"/><circle class="ta-icon" r="0.7"/></g>`

// What stands for each way: the program runs and an eye watches; a decision is followed through its branches.
const RUN = `<path class="ta-play" d="M-13 -5L-4.4 0L-13 5Z"/><path class="ta-arrow" d="M-2 0H5.4"/>${head(7, 0)}
  <g class="ta-eye"><path class="ta-icon" d="M9 0C11.8 -5 20.2 -5 23 0C20.2 5 11.8 5 9 0Z"/><circle class="ta-pupil" cx="16" cy="0" r="2"/></g>`
const LOGIC = `<path class="ta-node" d="M-9 -5.6l4.4 3.6l-4.4 3.6l-4.4 -3.6z"/>
  <path class="ta-branch" d="M-4.6 -2H5.4V-6.2H10.6"/><path class="ta-branch" d="M-9 1.6V6.2H10.6"/>
  <rect class="ta-leaf" x="11" y="-8.6" width="11" height="4.8" rx="0.9"/><rect class="ta-leaf" x="11" y="3.8" width="11" height="4.8" rx="0.9"/>`

export default gsapScene(ctx => {
  const { root } = ctx
  const bars = [20, 14, 17, 11, 19, 8].map((w, i) => `<rect class="ta-bar" x="${4 + (i % 3 === 1 ? 2.4 : i % 3 === 2 ? 4.8 : 0)}" y="${9.6 + i * 3.7}" width="${w}" height="1.3" rx="0.65"/>`).join('')
  const card = (k: number) => {
    const w = WAYS[k]!
    const mid = ROW.y[k]! + ROW.h / 2
    return `<g class="ta-way ta-way-${k}">
      <rect class="ta-card ta-tone-${w.tone}" x="${CARD.x}" y="${ROW.y[k]}" width="${HEADW}" height="${ROW.h}" rx="1.6"/>
      ${text(CARD.x + 21.6, mid - 1.8, w.name, 'ta-name')}
      ${text(CARD.x + 21.6, mid + 5.2, w.row, 'ta-lead ta-muted')}
      <g class="ta-desc">${text(101, mid - 1.6, w.lines[0]!, 'ta-lead')}${text(101, mid + 5, w.lines[1]!, 'ta-lead')}</g>
      <g transform="translate(${CARD.x + 8.2} ${mid}) scale(0.45)">${k === 0 ? RUN : LOGIC}</g></g>`
  }
  const cells = WAYS.flatMap((w, k) => w.cells.map((lines, c) => {
    const x = CELL.x[c]!, y = ROW.y[k]!, mid = y + ROW.h / 2
    return `<g class="ta-cell"><rect class="ta-card ta-tone-${w.tone}" x="${x}" y="${y}" width="${CELL.w}" height="${ROW.h}" rx="1.6"/>
      ${lines.map((l, i) => text(x + CELL.w / 2, mid + 1.5 + (i - (lines.length - 1) / 2) * 5.8, l, 'ta-name ta-mid')).join('')}</g>`
  })).join('')
  // Each row head leads to both cells of its row: one arrow straight on, one that passes over the first cell.
  const leads = WAYS.map((_, k) => {
    const y = ROW.y[k]!, mid = y + ROW.h / 2, from = CARD.x + HEADW, over = k === 0 ? y + ROW.h + 3.4 : y - 3.4
    const edge = k === 0 ? y + ROW.h + 0.4 : y - 0.4
    return `<g class="ta-leadto"><path class="ta-link" d="M${from} ${mid}H${CELL.x[0]! - 1.6}"/><g class="ta-tip">${head(CELL.x[0]! - 0.3, mid)}</g></g>
      <g class="ta-leadto"><path class="ta-link" d="M${from + 3} ${mid}V${over}H${CELL.x[1]! + CELL.w / 2}V${k === 0 ? edge + 1.8 : edge - 1.8}"/><g class="ta-tip">${head(CELL.x[1]! + CELL.w / 2, edge, k === 0 ? -90 : 90)}</g></g>`
  }).join('')

  root.innerHTML = `
    <style>
      .ta { display: block; width: 100%; height: 100%; max-width: none; font-family: var(--pm-font-sans); text-rendering: geometricPrecision; }
      .ta text { fill: ${ROLE.ink}; }
      .ta .ta-lead { font-size: ${TYPE.lead}px; }
      .ta .ta-name { font-size: ${TYPE.lead}px; font-weight: 600; }
      .ta .ta-big { font-size: ${TYPE.big}px; font-weight: 600; }
      .ta .ta-mid { text-anchor: middle; }
      .ta .ta-muted { fill: ${ROLE.muted}; }
      .ta-cloud { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.5; }
      .ta-panel { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.5; }
      .ta-title-bar { fill: none; stroke: ${ROLE.input}; stroke-width: 0.3; }
      .ta-bar { fill: ${ROLE.input}; }
      .ta-arrow, .ta-link { fill: none; stroke: ${ROLE.muted}; stroke-width: 0.5; stroke-linejoin: round; }
      .ta-head { fill: ${ROLE.muted}; }
      .ta-card { stroke-width: 0.4; }
      .ta-tone-5 { fill: var(--pm-color-category-5-soft); stroke: var(--pm-color-category-5); }
      .ta-tone-7 { fill: var(--pm-color-category-7-soft); stroke: var(--pm-color-category-7); }
      .ta-icon { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.6; stroke-linecap: round; stroke-linejoin: round; }
      .ta-play, .ta-pupil { fill: ${ROLE.ink}; }
      .ta-node, .ta-leaf { fill: ${ROLE.surface}; stroke: ${ROLE.ink}; stroke-width: 0.6; stroke-linejoin: round; }
      .ta-branch { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.6; stroke-linejoin: round; }
    </style>
    <svg class="ta" viewBox="0 0 160 76" aria-hidden="true">
      <g class="ta-ask">${text(80, 10, 'Verification', 'ta-big ta-mid')}</g>
      <g class="ta-intent"><ellipse class="ta-cloud" cx="${INTENT.x + 2}" cy="${INTENT.y}" rx="${INTENT.rx}" ry="${INTENT.ry}"/>
        <circle class="ta-cloud" cx="${INTENT.x - 12}" cy="${INTENT.y + 17}" r="2"/><circle class="ta-cloud" cx="${INTENT.x - 17}" cy="${INTENT.y + 21.4}" r="1.1"/>
        ${text(INTENT.x + 2, INTENT.y + 1.5, 'requirement', 'ta-name ta-mid')}</g>
      <g class="ta-express"><path class="ta-arrow" d="M${INTENT.x - INTENT.rx} ${INTENT.y}H${HOME.x + PROG.w + 4}"/>${head(HOME.x + PROG.w + 1.4, INTENT.y, 180)}</g>
      <g class="ta-question"><circle class="ta-panel" cx="82" cy="${INTENT.y}" r="6.4"/>${text(82, INTENT.y + 2.6, '?', 'ta-big ta-mid')}</g>

      <g transform="translate(${HOME.x} ${HOME.y})"><rect class="ta-panel" x="0" y="0" width="${PROG.w}" height="${PROG.h}" rx="1.6"/><path class="ta-title-bar" d="M0 6.4H${PROG.w}"/>
        ${bars}<g class="ta-prog-name">${text(PROG.w / 2, PROG.h + 6, 'program', 'ta-name ta-mid')}</g></g>

      ${[0, 1].map(k => `<g class="ta-to2"><path class="ta-link" d="M${HOME.x + PROG.w + 1} 38H41V${ROW.y[k]! + ROW.h / 2}H${CARD.x - 1.6}"/><g class="ta-tip2">${head(CARD.x - 0.3, ROW.y[k]! + ROW.h / 2)}</g></g>`).join('')}
      ${card(0)}${card(1)}
      ${COLS.map((c, i) => `<g class="ta-col">${i === 0 ? person(CELL.x[i]! + 3.2, 6) : gear(CELL.x[i]! + 3.2, 6)}${text(CELL.x[i]! + 8, 7.4, c, 'ta-lead')}</g>`).join('')}
      ${leads}${cells}
    </svg>`

  const { tl, swap, show } = clicks(ctx)
  swap(1, '.ta-ask, .ta-intent, .ta-express, .ta-question', '.ta-to2, .ta-way')
  swap(2, '.ta-desc', '.ta-col, .ta-cell')
  show(2, '.ta-leadto')
  return tl
})
