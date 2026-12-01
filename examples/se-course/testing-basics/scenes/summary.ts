import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE } from './theme.ts'

// Page 14, `summary`: the flow from requirements to test cases. It is one picture: every state adds its boxes to it
// and nothing is taken away; the last state adds the claim next to it. Only the newest box is accented.

const BOX = { w: 48, h: 15 }
const COL = { left: 2, mid: 56, right: 114 }
const ROW = [3, 27, 51]
const CLAIM_X = 114
const CLAIM = ['Testing tries a few', 'inputs out of very', 'many, so the skill', 'is choosing inputs', 'that stand', 'for the rest.']
const READING = 'https://andrewbegel.com/info461/readings/index.html'

interface Box { id: string, x: number, y: number, w: number, lines: string[] }
const box = (id: string, x: number, row: number, w: number, lines: string[]): Box => ({ id, x, y: ROW[row]!, w, lines })
const BOXES = [
  box('req', COL.left, 0, 44, ['Functional', 'Requirements']),
  box('feature', COL.mid, 0, BOX.w, ['Independently', 'Testable Feature']),
  box('values', COL.mid, 1, BOX.w, ['Representative', 'Values']),
  box('spec', COL.mid, 2, BOX.w, ['Test Case', 'Specification']),
  box('cases', COL.right, 2, 44, ['Test Cases']),
]
const NOTES = [
  { id: 'values', row: 1, lines: ['Equivalence classes,', 'boundary testing'] },
  { id: 'spec', row: 2, lines: ['Exhaustive enumeration,', 'semantic constraints,', 'pairwise combinations'] },
]

const t = (x: number, y: number, body: string, cls: string) => `<text class="${cls}" x="${x}" y="${y}">${body}</text>`
const mark = (b: Box) => {
  const cy = b.y + BOX.h / 2
  return `<rect class="sm-ghost" x="${b.x}" y="${b.y}" width="${b.w}" height="${BOX.h}" rx="1.6"/><g class="sm-box sm-box-${b.id}"><rect class="sm-frame sm-frame-${b.id}" x="${b.x}" y="${b.y}" width="${b.w}" height="${BOX.h}" rx="1.6"/>
    ${b.lines.map((l, i) => t(b.x + b.w / 2, cy + 1.5 + (i - (b.lines.length - 1) / 2) * 5.2, l, 'sm-title sm-center')).join('')}</g>`
}
// A callout hangs to the left of its box; its pointer reaches the box.
const note = (n: typeof NOTES[number]) => {
  const tall = n.lines.length === 3
  const y = ROW[n.row]! + (tall ? -0.6 : 0.5), x = COL.left, w = 44, h = BOX.h + (tall ? 1.2 : -1), cy = y + h / 2, r = COL.left + w
  const step = n.lines.length === 3 ? 4.3 : 4.8
  return `<g class="sm-note sm-note-${n.id}">
    <path class="sm-callout" d="M${x + 1.6} ${y}H${r - 1.6}Q${r} ${y} ${r} ${y + 1.6}V${cy - 2}L${COL.mid - 1} ${cy}L${r} ${cy + 2}V${y + h - 1.6}Q${r} ${y + h} ${r - 1.6} ${y + h}H${x + 1.6}Q${x} ${y + h} ${x} ${y + h - 1.6}V${y + 1.6}Q${x} ${y} ${x + 1.6} ${y}Z"/>
    ${n.lines.map((l, i) => t(x + 3, cy + 1.1 + (i - (n.lines.length - 1) / 2) * step, l, `sm-body sm-line sm-line-${n.id}-${i}`)).join('')}</g>`
}
/** An arrow with its own head; `tag` names it for the timeline. */
const arrow = (tag: string, d: string, head: string) => `<g class="sm-arrow sm-arrow-${tag}"><path class="sm-run" d="${d}"/><path class="sm-head" d="${head}"/></g>`
const midX = COL.mid + BOX.w / 2
const cy = (row: number) => ROW[row]! + BOX.h / 2
const down = (tag: string, row: number) => {
  const y0 = ROW[row]! + BOX.h, y1 = ROW[row + 1]!
  return arrow(tag, `M${midX} ${y0 + 0.4}V${y1 - 2}`, `M${midX} ${y1 - 0.3}l-1.5 -2.4h3z`)
}
const right = (tag: string, row: number, x0: number, x1: number) =>
  arrow(tag, `M${x0 + 0.4} ${cy(row)}H${x1 - 2}`, `M${x1 - 0.3} ${cy(row)}l-2.4 -1.5v3z`)

const CY = 2 // top of the claim text block
export default gsapScene(({ root, gsap, at, durations, color }) => {
  root.innerHTML = `
    <style>
      .sm { display: block; width: 100%; height: 100%; max-width: none; font-family: var(--pm-font-sans); }
      .sm text { fill: ${ROLE.ink}; }
      .sm .sm-title { font-size: ${TYPE.lead}px; font-weight: 600; }
      .sm .sm-body { font-size: ${TYPE.body}px; }
      .sm .sm-center { text-anchor: middle; }
      .sm .sm-claim { font-size: ${TYPE.lead}px; font-weight: 600; }
      .sm .sm-small { font-size: ${TYPE.small}px; fill: ${ROLE.muted}; }
      .sm .sm-link { font-size: ${TYPE.small}px; fill: ${ROLE.chosen}; }
      .sm-frame { stroke-width: 0.45; fill: ${ROLE.surface}; stroke: ${ROLE.input}; }
      .sm-ghost { fill: none; stroke: var(--pm-color-line); stroke-width: 0.4; stroke-dasharray: 1.2 1.2; }
      .sm-callout { fill: ${ROLE.sunk}; stroke: ${ROLE.input}; stroke-width: 0.3; stroke-linejoin: round; }
      .sm-run { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.45; }
      .sm-head { fill: ${ROLE.ink}; }
      .sm-bar { fill: ${ROLE.chosen}; }
    </style>
    <svg class="sm" viewBox="0 0 160 76" aria-hidden="true">
      ${right('feature', 0, COL.left + 44, COL.mid)}${down('values', 0)}${down('spec', 1)}${right('cases', 2, COL.mid + BOX.w, COL.right)}
      ${BOXES.map(mark).join('')}
      ${NOTES.map(note).join('')}
      <rect class="sm-bar" x="${CLAIM_X - 3}" y="${CY + 1}" width="0.9" height="0" rx="0.4"/>
      ${CLAIM.map((l, i) => t(CLAIM_X, CY + 4.4 + i * 5.4, l, `sm-claim sm-claim-${i}`)).join('')}
      <g class="sm-reading">${t(2, 74.4, 'Recommended reading', 'sm-small')}${t(33, 74.4, READING, 'sm-link')}</g>
    </svg>`

  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f: number) => Math.min(0.9, f * durations[k]! / 1000)
  const tl = gsap.timeline()
  gsap.set(q('.sm-box, .sm-note'), { opacity: 0 })
  gsap.set(q('.sm-arrow .sm-head, .sm-reading, .sm-claim, .sm-line'), { opacity: 0 })
  gsap.set(q('.sm-run'), { drawSVG: '0%' })

  const show = (s: string, k: number, f: number, from: { x?: number, y?: number } = {}, d = 0.14) =>
    tl.fromTo(q(s), { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: D(k, d), ease: 'power2.out', immediateRender: false }, T(k, f))
  /** The newest box is accented; the one before it becomes plain. */
  const accent = (id: string, k: number, f: number, prev?: string) => {
    tl.to(q(`.sm-frame-${id}`), { fill: color('accent-soft'), stroke: color('accent'), duration: D(k, 0.1) }, T(k, f))
    if (prev) tl.to(q(`.sm-frame-${prev}`), { fill: color('surface'), stroke: color('line-strong'), duration: D(k, 0.1) }, T(k, f))
  }
  const draw = (tag: string, k: number, f: number) => {
    tl.to(q(`.sm-arrow-${tag} .sm-run`), { drawSVG: '100%', duration: D(k, 0.16), ease: 'power1.inOut' }, T(k, f))
    tl.to(q(`.sm-arrow-${tag} .sm-head`), { opacity: 1, duration: D(k, 0.04) }, T(k, f + 0.14))
  }
  const callout = (id: string, lines: number, k: number, f: number) => {
    show(`.sm-note-${id}`, k, f, { x: -3 }, 0.16)
    for (let i = 0; i < lines; i++) show(`.sm-line-${id}-${i}`, k, f + 0.12 + 0.1 * i, { x: -2 }, 0.12)
  }

  // feature: requirements, the arrow, the feature.
  show('.sm-box-req', 0, 0.06, { x: -3 }, 0.18)
  draw('feature', 0, 0.28)
  show('.sm-box-feature', 0, 0.46, { x: -3 }, 0.18)
  accent('feature', 0, 0.5)

  // values
  draw('values', 1, 0.04)
  show('.sm-box-values', 1, 0.24, { y: -2 }, 0.18)
  accent('values', 1, 0.26, 'feature')
  callout('values', 2, 1, 0.46)

  // spec
  draw('spec', 2, 0.04)
  show('.sm-box-spec', 2, 0.24, { y: -2 }, 0.18)
  accent('spec', 2, 0.26, 'values')
  callout('spec', 3, 2, 0.46)

  // cases
  draw('cases', 3, 0.04)
  show('.sm-box-cases', 3, 0.28, { x: -3 }, 0.18)
  accent('cases', 3, 0.3, 'spec')

  // claim: the flow settles, the claim and the reading appear beside it.
  tl.to(q('.sm-frame-cases'), { fill: color('surface'), stroke: color('line-strong'), duration: D(4, 0.1) }, T(4, 0.02))
  tl.fromTo(q('.sm-bar'), { attr: { height: 0 } }, { attr: { height: CLAIM.length * 5.4 - 1 }, duration: D(4, 0.16), ease: 'power2.out', immediateRender: false }, T(4, 0.1))
  CLAIM.forEach((_, i) => show(`.sm-claim-${i}`, 4, 0.18 + 0.09 * i, { x: 2 }, 0.14))
  show('.sm-reading', 4, 0.82, { y: 1 }, 0.14)
  return tl
})
