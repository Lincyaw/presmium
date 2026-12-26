import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clicks } from './clicks.ts'
import { ROLE, TYPE } from './theme.ts'

// Page 11, `test-steps`: the chain of four decisions behind a test, each with its questions.
// A box stays once it has arrived; only the current one is accented.

const BOX = { x: 2, w: 54, h: 14, first: 2, stride: 18.6 }
const CALL = { x: 62, w: 96 }
const PIC = { x: 142 } // centre of the pictogram at the right end of a callout
const STEPS = [
  { title: ['Select the', 'feature'], asks: ['SavingsAccount', 'Withdrawal from an account'] },
  { title: ['Choose a', 'strategy'], asks: ['Test the withdrawal limit', 'below, at and above the balance'] },
  { title: ['Define the', 'test cases'], asks: ['Deposit 300 in a new account', 'Withdraw 100, 300 or 301'] },
  { title: ['Set the', 'test oracle'], asks: ['Expected balance: 200 or 0', 'Overdraft: withdrawal rejected'] },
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

export default gsapScene(ctx => {
  const { root, gsap, color } = ctx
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
    <svg class="tp" viewBox="0 0 160 76" aria-hidden="true">${arrows}${boxes}${marks}</svg>`

  const { tl, q, move, show } = clicks(ctx)
  gsap.set(q('.tp-part-4'), { fill: color('accent'), stroke: color('accent') })
  const plain = { fill: color('surface'), stroke: color('line-strong') }
  gsap.set(q('.tp-box'), plain)
  STEPS.forEach((_, k) => {
    if (k) move(k, `.tp-item-${k - 1} .tp-box`, plain)
    move(k, `.tp-item-${k} .tp-box`, { fill: color('accent-soft'), stroke: color('accent') })
    show(k, `.tp-call-${k}`)
  })
  return tl
})
