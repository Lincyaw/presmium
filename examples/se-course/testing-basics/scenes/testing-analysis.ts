import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE } from './theme.ts'

// Page `testing-analysis`: an intent becomes a program, and the program is checked in two ways. The two ways are cards
// that stay: in `matrix` they shrink to the two row heads of a table, and every head leads to both columns.
// Beats are fractions of their state (`T`); every move is at most 0.9 s (`D`).

// The program, where the page opens and where it stays from `ways` on.
const PROG = { w: 30, h: 34 }
const OPENING = { x: 116, y: 26 }
const HOME = { x: 2, y: 21 }
const INTENT = { x: 24, y: 43, rx: 21, ry: 15 }

// The two ways: a wide card in `ways`, a row head in `matrix`.
const WAYS = [
  { name: 'Testing', lines: ['run it, see with', 'your own eyes'], row: 'empirical', tone: 5, cells: [['manual', 'testing'], ['automated', 'testing']] },
  { name: 'Analysis', lines: ['analyze it,', 'use logic'], row: 'analytical', tone: 7, cells: [['inspection'], ['program', 'analysis']] },
]
const CARD = { x: 50, w: 108, h: 34 }
const HEADW = 43
const CARD_Y = [2, 40]
const ROW = { h: 26, y: [12, 48] }
const CELL = { x: [101, 130.8], w: 27.2 }
const NAME = TYPE.lead / TYPE.big // a name in the matrix, against its size in `ways`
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

export default gsapScene(({ root, gsap, at, durations }) => {
  const bars = [20, 14, 17, 11, 19, 8].map((w, i) => `<rect class="ta-bar" x="${4 + (i % 3 === 1 ? 2.4 : i % 3 === 2 ? 4.8 : 0)}" y="${9.6 + i * 3.7}" width="${w}" height="1.3" rx="0.65"/>`).join('')
  const card = (k: number) => {
    const w = WAYS[k]!
    return `<g class="ta-way ta-way-${k}">
      <rect class="ta-card ta-tone-${w.tone}" x="${CARD.x}" y="${CARD_Y[k]}" width="${CARD.w}" height="${CARD.h}" rx="1.6"/>
      <g class="ta-words"><g class="ta-title">${text(0, 0, w.name, 'ta-big')}</g>
        <g class="ta-desc">${text(0, 8.4, w.lines[0]!, 'ta-lead')}${text(0, 14.4, w.lines[1]!, 'ta-lead')}</g>
        <g class="ta-row-name">${text(0, 7, w.row, 'ta-lead ta-muted')}</g></g>
      <g class="ta-sign">${k === 0 ? RUN : LOGIC}</g></g>`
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
      <g class="ta-ask">${text(80, 10, 'Verify: was the intent expressed correctly?', 'ta-big ta-mid')}</g>
      <g class="ta-intent"><ellipse class="ta-cloud" cx="${INTENT.x + 2}" cy="${INTENT.y}" rx="${INTENT.rx}" ry="${INTENT.ry}"/>
        <circle class="ta-cloud" cx="${INTENT.x - 12}" cy="${INTENT.y + 17}" r="2"/><circle class="ta-cloud" cx="${INTENT.x - 17}" cy="${INTENT.y + 21.4}" r="1.1"/>
        ${text(INTENT.x + 2, INTENT.y + 1.5, 'intent', 'ta-name ta-mid')}</g>
      <g class="ta-express"><path class="ta-arrow ta-express-line" d="M${INTENT.x + INTENT.rx + 4} ${INTENT.y}H${OPENING.x - 4}"/><g class="ta-tip-express">${head(OPENING.x - 1.4, INTENT.y)}</g></g>
      <g class="ta-question"><circle class="ta-panel" cx="82" cy="${INTENT.y}" r="6.4"/>${text(82, INTENT.y + 2.6, '?', 'ta-big ta-mid')}</g>

      <g class="ta-prog"><rect class="ta-panel" x="0" y="0" width="${PROG.w}" height="${PROG.h}" rx="1.6"/><path class="ta-title-bar" d="M0 6.4H${PROG.w}"/>
        ${bars}<g class="ta-prog-name">${text(PROG.w / 2, PROG.h + 6, 'program', 'ta-name ta-mid')}</g></g>

      ${[0, 1].map(k => `<g class="ta-to"><path class="ta-link" d="M${HOME.x + PROG.w + 1} 38H41V${CARD_Y[k]! + CARD.h / 2}H${CARD.x - 1.6}"/><g class="ta-tip">${head(CARD.x - 0.3, CARD_Y[k]! + CARD.h / 2)}</g></g>`).join('')}
      ${[0, 1].map(k => `<g class="ta-to2"><path class="ta-link" d="M${HOME.x + PROG.w + 1} 38H41V${ROW.y[k]! + ROW.h / 2}H${CARD.x - 1.6}"/><g class="ta-tip2">${head(CARD.x - 0.3, ROW.y[k]! + ROW.h / 2)}</g></g>`).join('')}
      ${card(0)}${card(1)}
      ${COLS.map((c, i) => `<g class="ta-col">${i === 0 ? person(CELL.x[i]! + 3.2, 6) : gear(CELL.x[i]! + 3.2, 6)}${text(CELL.x[i]! + 8, 7.4, c, 'ta-lead')}</g>`).join('')}
      ${leads}${cells}
    </svg>`

  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f: number) => Math.min(0.9, f * durations[k]! / 1000)
  const tl = gsap.timeline()
  const ease = 'power3.inOut'

  const words = (k: number) => ({ x: CARD.x + 60, y: CARD_Y[k]! + 13.4 })
  const sign = (k: number) => ({ x: CARD.x + 23.6, y: CARD_Y[k]! + CARD.h / 2, scale: 1.3 })
  gsap.set(q('.ta-ask, .ta-intent, .ta-express, .ta-tip-express, .ta-question, .ta-prog, .ta-bar, .ta-prog-name, .ta-to, .ta-to2, .ta-tip, .ta-way, .ta-desc, .ta-row-name, .ta-sign, .ta-col, .ta-leadto, .ta-cell'), { opacity: 0 })
  gsap.set(q('.ta-express-line, .ta-to .ta-link, .ta-leadto .ta-link'), { drawSVG: '0%' })
  gsap.set(q('.ta-prog'), OPENING)
  gsap.set(q('.ta-sign'), { svgOrigin: '0 0' })
  gsap.set(q('.ta-words, .ta-title'), { svgOrigin: '0 0' })
  ;[0, 1].forEach(k => { gsap.set(q(`.ta-way-${k} .ta-words`), words(k)); gsap.set(q(`.ta-way-${k} .ta-sign`), sign(k)) })

  const show = (s: string | SVGElement, k: number, f: number, from: { x?: number, y?: number } = {}, d = 0.14) =>
    tl.fromTo(typeof s === 'string' ? q(s) : s, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: D(k, d), ease: 'power2.out', immediateRender: false }, T(k, f))
  const fade = (s: string | SVGElement | SVGElement[], k: number, f: number, opacity: number, d = 0.1) =>
    tl.to(typeof s === 'string' ? q(s) : s, { opacity, duration: D(k, d), ease: 'power1.inOut' }, T(k, f))
  const draw = (group: SVGElement, k: number, f: number, d: number) => {
    tl.set(group, { opacity: 1 }, T(k, f))
    tl.to(group.querySelector('.ta-link'), { drawSVG: '100%', duration: D(k, d), ease: 'power2.inOut' }, T(k, f))
    tl.to(group.querySelector('.ta-tip'), { opacity: 1, duration: D(k, 0.03) }, T(k, f + d * 0.85))
  }

  // 0 verify. An intent is expressed as a program, bar by bar; then comes the question.
  {
    const k = 0
    show('.ta-intent', k, 0.02, { y: 2 }, 0.2)
    tl.set(q('.ta-express'), { opacity: 1 }, T(k, 0.2))
    tl.to(q('.ta-express-line'), { drawSVG: '100%', duration: D(k, 0.2), ease: 'power2.inOut' }, T(k, 0.2))
    fade('.ta-tip-express', k, 0.36, 1, 0.04)
    fade('.ta-prog', k, 0.38, 1, 0.1)
    fade('.ta-prog-name', k, 0.42, 1, 0.08)
    q('.ta-bar').forEach((bar, i) => fade(bar, k, 0.44 + 0.035 * i, 1, 0.05))
    show('.ta-question', k, 0.68, {}, 0.12)
    show('.ta-ask', k, 0.78, { y: -2 }, 0.2)
  }

  // 1 ways. The program moves to the left; two ways lead from it.
  {
    const k = 1
    fade('.ta-ask, .ta-express, .ta-question, .ta-intent', k, 0, 0, 0.1)
    tl.to(q('.ta-prog'), { ...HOME, duration: D(k, 0.26), ease }, T(k, 0.08))
    ;[0, 1].forEach(i => {
      const f = 0.34 + 0.32 * i, way = `.ta-way-${i}`
      draw(q('.ta-to')[i]!, k, f, 0.14)
      fade(way, k, f + 0.1, 1, 0.1)
      fade(`${way} .ta-sign`, k, f + 0.16, 1, 0.08)
      fade(`${way} .ta-desc`, k, f + 0.24, 1, 0.08)
    })
  }

  // 2 matrix. The cards become row heads; column heads come; the cells fill one by one.
  {
    const k = 2
    fade('.ta-desc, .ta-to', k, 0, 0, 0.07)
    ;[0, 1].forEach(i => {
      const way = `.ta-way-${i}`, mid = ROW.y[i]! + ROW.h / 2
      tl.to(q(`${way} > .ta-card`), { attr: { y: ROW.y[i]!, width: HEADW, height: ROW.h }, duration: D(k, 0.22), ease }, T(k, 0.06))
      tl.to(q(`${way} .ta-sign`), { x: CARD.x + 8.2, y: mid, scale: 0.45, duration: D(k, 0.22), ease }, T(k, 0.06))
      tl.to(q(`${way} .ta-words`), { x: CARD.x + 21.6, y: mid - 1.8, duration: D(k, 0.22), ease }, T(k, 0.06))
      tl.to(q(`${way} .ta-title`), { scale: NAME, duration: D(k, 0.22), ease }, T(k, 0.06))
    })
    fade('.ta-to2', k, 0.24, 1, 0.06)
    fade('.ta-row-name', k, 0.28, 1, 0.07)
    q('.ta-col').forEach((col, i) => show(col, k, 0.36 + 0.05 * i, { y: -2 }, 0.1))
    q('.ta-cell').forEach((cell, i) => {
      const f = 0.48 + 0.125 * i
      draw(q('.ta-leadto')[i]!, k, f, 0.08)
      fade(cell, k, f + 0.07, 1, 0.07)
    })
  }
  return tl
})
