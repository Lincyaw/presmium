import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE } from './theme.ts'

// Page 11, `test-steps`: the chain of four decisions behind a test, each with its questions.
// A box stays once it has arrived; only the current one is accented. Beats are fractions of their state (`T`),
// every move is at most 0.9 s (`D`).

const BOX = { x: 2, w: 54, h: 14, first: 2, stride: 18.6 }
const CALL = { x: 62, w: 96 }
const PIC = { x: 142 } // centre of the pictogram at the right end of a callout
const STEPS = [
  { title: ['Select what will', 'be tested'], asks: ['Which parts of the system?', 'Which aspects of the system?'] },
  { title: ['Select test', 'strategy'], asks: ['Which integration strategy?', 'How is the test data determined?'] },
  { title: ['Define test', 'cases'], asks: ['What are the test data?', 'How is the test carried out?'] },
  { title: ['Create test', 'oracle'], asks: ['What are the expected results?', 'Defined before executing tests'] },
]
const top = (i: number) => BOX.first + i * BOX.stride
const mid = (i: number) => top(i) + BOX.h / 2
const centre = BOX.x + BOX.w / 2

const t = (x: number, y: number, body: string, cls: string) => `<text class="${cls}" x="${x}" y="${y}">${body}</text>`

/** Small pictures at the right end of the callouts, drawn around (0, 0), 24 x 11. */
const PARTS = [[-9.5, -5], [-3, -5], [3.5, -5], [-9.5, 1.2], [-3, 1.2], [3.5, 1.2]].map(([x, y], i) =>
  `<rect class="tp-part tp-part-${i}" x="${x! + 0.3}" y="${y}" width="5.4" height="4.6" rx="0.5"/>`).join('')
const PIC_MARKUP = [
  `<rect class="tp-line" x="-11" y="-6.4" width="22" height="12.8" rx="1.4"/>${PARTS}`,
  `<path class="tp-edge" d="M0 -3.6L-7 3.4M0 -3.6L7 3.4"/><circle class="tp-node" cx="0" cy="-4" r="2.2"/><circle class="tp-node" cx="-7" cy="4" r="2.2"/><circle class="tp-node" cx="7" cy="4" r="2.2"/>`,
  `<rect class="tp-line" x="-3" y="-4" width="8.6" height="8" rx="1"/><path class="tp-edge" d="M-11 0H-4.4M5.8 0H11"/><circle class="tp-dot" cx="-11" cy="0" r="1.5"/>`,
  `<path class="tp-edge" d="M-10 5.8V-5.6"/><path class="tp-flag" d="M-10 -5.6H-2.4L-4.6 -2.8L-2.4 0H-10Z"/><path class="tp-play" d="M4 -4.4L11 0L4 4.4Z"/>`,
]

export default gsapScene(({ root, gsap, at, durations, color }) => {
  const ghosts = STEPS.map((_, i) => `
    <rect class="tp-ghost" x="${BOX.x}" y="${top(i)}" width="${BOX.w}" height="${BOX.h}" rx="1.6"/>`).join('')
  // A number stands in its slot from the start and stays there: the card arrives under it.
  const marks = STEPS.map((_, i) => `<g class="tp-mark tp-mark-${i}"><circle class="tp-badge" cx="${BOX.x + 7}" cy="${mid(i)}" r="3.4"/>${t(BOX.x + 7, mid(i) + 1.5, String(i + 1), 'tp-num tp-mid')}</g>`).join('')
  const boxes = STEPS.map((s, i) => `
    <g class="tp-item tp-item-${i}">
      <rect class="tp-box" x="${BOX.x}" y="${top(i)}" width="${BOX.w}" height="${BOX.h}" rx="1.6"/>
      ${t(BOX.x + 15, mid(i) - 0.6, s.title[0]!, 'tp-title')}
      ${t(BOX.x + 15, mid(i) + 4.6, s.title[1]!, 'tp-title')}
    </g>
    <g class="tp-call tp-call-${i}">
      <path class="tp-callout" d="M${CALL.x} ${top(i) + 2}Q${CALL.x} ${top(i)} ${CALL.x + 2} ${top(i)}H${CALL.x + CALL.w - 2}Q${CALL.x + CALL.w} ${top(i)} ${CALL.x + CALL.w} ${top(i) + 2}V${top(i) + BOX.h - 2}Q${CALL.x + CALL.w} ${top(i) + BOX.h} ${CALL.x + CALL.w - 2} ${top(i) + BOX.h}H${CALL.x + 2}Q${CALL.x} ${top(i) + BOX.h} ${CALL.x} ${top(i) + BOX.h - 2}V${mid(i) + 2.2}L${BOX.x + BOX.w + 1} ${mid(i)}L${CALL.x} ${mid(i) - 2.2}Z"/>
      ${s.asks.map((a, j) => t(CALL.x + 4, mid(i) - 0.5 + j * 5.2, a, `tp-ask tp-ask-${i}-${j}`)).join('')}
      <g class="tp-wrap" transform="translate(${PIC.x} ${mid(i)}) scale(0.82)"><g class="tp-pic tp-pic-${i}">${PIC_MARKUP[i]}</g></g>
    </g>`).join('')
  const arrows = [1, 2, 3].map(i => {
    const y0 = top(i - 1) + BOX.h, y1 = top(i)
    return `<g class="tp-arrow tp-arrow-${i}"><path class="tp-edge tp-run" d="M${centre} ${y0}V${y1 - 1.6}"/><path class="tp-head" d="M${centre} ${y1 - 0.1}l-1.5 -2.4h3z"/></g>`
  }).join('')

  root.innerHTML = `
    <style>
      .tp { display: block; width: 100%; height: 100%; max-width: none; font-family: var(--pm-font-sans); }
      .tp text { fill: ${ROLE.ink}; }
      .tp .tp-title { font-size: ${TYPE.lead}px; font-weight: 600; }
      .tp .tp-ask { font-size: ${TYPE.lead}px; }
      .tp .tp-num { font-size: ${TYPE.lead}px; font-weight: 600; }
      .tp .tp-mid { text-anchor: middle; }
      .tp-box { stroke-width: 0.4; }
      .tp-ghost { fill: none; stroke: var(--pm-color-line); stroke-width: 0.4; stroke-dasharray: 1.2 1.2; }
      .tp-badge { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.35; }
      .tp-callout { fill: ${ROLE.sunk}; stroke: ${ROLE.input}; stroke-width: 0.3; stroke-linejoin: round; }
      .tp-edge { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.45; stroke-linecap: round; }
      .tp-head { fill: ${ROLE.ink}; }
      .tp-line { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.35; }
      .tp-part { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.3; }
      .tp-node { fill: ${ROLE.surface}; stroke: ${ROLE.ink}; stroke-width: 0.45; }
      .tp-dot { fill: ${ROLE.chosen}; }
      .tp-flag { fill: ${ROLE.chosen}; stroke: ${ROLE.chosen}; stroke-width: 0.3; stroke-linejoin: round; }
      .tp-play { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.5; stroke-linejoin: round; }
    </style>
    <svg class="tp" viewBox="0 0 160 76" aria-hidden="true">${ghosts}${arrows}${boxes}${marks}</svg>`

  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f: number) => Math.min(0.9, f * durations[k]! / 1000)
  const tl = gsap.timeline()

  const plain = { fill: color('surface'), stroke: color('line-strong') }
  const current = { fill: color('accent-soft'), stroke: color('accent') }
  gsap.set(q('.tp-item'), { opacity: 0 })
  gsap.set(q('.tp-mark circle'), { stroke: color('line') })
  gsap.set(q('.tp-mark text'), { fill: color('muted') })
  gsap.set(q('.tp-box'), current)
  gsap.set(q('.tp-call > *:not(.tp-wrap)'), { opacity: 0 })
  gsap.set(q('.tp-pic'), { opacity: 0 })
  gsap.set(q('.tp-run'), { drawSVG: '0%' })
  gsap.set(q('.tp-arrow .tp-head'), { opacity: 0 })
  gsap.set(q('.tp-pic > *'), { opacity: 0 }) // each piece waits for its own beat

  /** An element appears from a small offset. */
  const show = (s: string, k: number, f: number, from: { x?: number, y?: number } = {}, d = 0.14) =>
    tl.fromTo(q(s), { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: D(k, d), ease: 'power2.out', immediateRender: false }, T(k, f))
  /** Draws a pictogram piece. */
  const pop = (s: string, k: number, f: number, d = 0.06) =>
    tl.fromTo(q(s), { opacity: 0 }, { opacity: 1, duration: D(k, d), ease: 'power1.out', immediateRender: false }, T(k, f))

  STEPS.forEach((s, k) => {
    const start = k === 0 ? 0.04 : 0.22 // after the arrow has arrived
    if (k > 0) {
      // The previous decision settles, the arrow reaches the next one.
      tl.to(q(`.tp-item-${k - 1} .tp-box`), { ...plain, duration: D(k, 0.1), ease: 'none' }, T(k, 0.02))
      tl.to(q(`.tp-arrow-${k} .tp-run`), { drawSVG: '100%', duration: D(k, 0.16), ease: 'power1.inOut' }, T(k, 0.04))
      tl.to(q(`.tp-arrow-${k} .tp-head`), { opacity: 1, duration: D(k, 0.04), ease: 'none' }, T(k, 0.18))
    }
    show(`.tp-item-${k}`, k, start, {}, 0.16) // in place: beside its slot or the arrowhead, its outline would look double
    tl.to(q(`.tp-mark-${k} circle`), { stroke: color('line-strong'), duration: D(k, 0.16), ease: 'power2.out' }, T(k, start))
    tl.to(q(`.tp-mark-${k} text`), { fill: color('ink'), duration: D(k, 0.16), ease: 'power2.out' }, T(k, start))
    // The callout opens, then each question.
    show(`.tp-call-${k} .tp-callout`, k, start + 0.12, { x: -3 }, 0.14)
    s.asks.forEach((_, j) => show(`.tp-ask-${k}-${j}`, k, start + 0.22 + 0.1 * j, { x: -2 }, 0.1))
    const p = start + 0.42
    tl.set(q(`.tp-pic-${k}`), { opacity: 1 }, T(k, p - 0.02))
    if (k === 0) {
      q('.tp-pic-0 .tp-line').forEach(el => tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: D(k, 0.08), immediateRender: false }, T(k, p)))
      q('.tp-part').forEach((el, i) => tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: D(k, 0.06), ease: 'power1.out', immediateRender: false }, T(k, p + 0.03 * i)))
      tl.to(q('.tp-part-4'), { fill: color('accent'), stroke: color('accent'), duration: D(k, 0.1) }, T(k, p + 0.24))
    } else if (k === 1) {
      pop('.tp-pic-1 .tp-edge', k, p)
      q('.tp-node').forEach((el, i) => tl.fromTo(el, { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: D(k, 0.08), ease: 'back.out(2)', immediateRender: false }, T(k, p + 0.04 * i)))
    } else if (k === 2) {
      pop('.tp-pic-2 .tp-line', k, p)
      pop('.tp-pic-2 .tp-edge', k, p)
      tl.fromTo(q('.tp-pic-2 .tp-dot'), { x: 0, opacity: 0 }, { x: 0, opacity: 1, duration: D(k, 0.05), immediateRender: false }, T(k, p + 0.04))
      tl.to(q('.tp-pic-2 .tp-dot'), { x: 22, duration: D(k, 0.24), ease: 'power1.inOut' }, T(k, p + 0.1))
    } else {
      pop('.tp-pic-3 .tp-edge', k, p)
      pop('.tp-pic-3 .tp-flag', k, p + 0.03)
      pop('.tp-pic-3 .tp-play', k, p + 0.14, 0.1)
    }
  })
  return tl
})
