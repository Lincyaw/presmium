import { arrow, card, group, ROLE, sign, text, TYPE } from './kit.ts'
import type { tools } from './kit.ts'

// A rule table on the left and one operation on the right. A rule is applied by carrying copies of its two operands
// from the table into the operation; the result appears in the operation and a copy of it lands in the table row.
// The last operation stays in place until the next one starts, so every rest frame shows the rule just applied.
export interface Rule { a: string, op: string, b: string, r: string, danger?: boolean }
const TOK = { w: 9, h: 8 }
const ROW = (i: number) => 14 + i * 11.5
const COL = { a: 9, op: 22.5, b: 27, eq: 40.5, r: 46 }
const SLOT = { a: 76, b: 104, r: 135, y: 22, w: 14, h: 12 }
const inSlot = (x: number) => ({ x: x + (SLOT.w - TOK.w) / 2, y: SLOT.y + (SLOT.h - TOK.h) / 2 })

export const rulesFrame = (prefix: string, rules: Rule[], head: string, op: string, labels: [string, string, string]) =>
  card(4, 4, 58, 70, '', ROLE.sunk, ROLE.sunk) +
  rules.map((r, i) => group(`${prefix}-row ${prefix}-row-${i}`,
    sign(COL.a, ROW(i), r.a, '', ROLE.abstract, TOK.w, TOK.h) + text(COL.op, ROW(i) + 5.8, r.op, 'df-mono', TYPE.lead, 'middle') +
    sign(COL.b, ROW(i), r.b, '', ROLE.abstract, TOK.w, TOK.h) + text(COL.eq, ROW(i) + 5.8, '=', 'df-mono', TYPE.lead, 'middle') +
    `<rect x="${COL.r}" y="${ROW(i)}" width="${TOK.w}" height="${TOK.h}" rx="1.4" fill="none" stroke="${ROLE.line}" stroke-width=".35" stroke-dasharray="1 .8"/>`)).join('') +
  group(`${prefix}-machine`, text(110, 11, head, 'df-mono df-heavy', TYPE.lead, 'middle') +
    `<rect class="${prefix}-slot-a" x="${SLOT.a}" y="${SLOT.y}" width="${SLOT.w}" height="${SLOT.h}" rx="2" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width=".35"/>` +
    `<rect class="${prefix}-slot-b" x="${SLOT.b}" y="${SLOT.y}" width="${SLOT.w}" height="${SLOT.h}" rx="2" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width=".35"/>` +
    text(97, SLOT.y + 8.4, op, 'df-mono', TYPE.big, 'middle') +
    arrow(`M120 ${SLOT.y + 6}H132`, 132, SLOT.y + 6, `${prefix}-evaluate`, ROLE.accent, 'right') +
    `<rect class="${prefix}-slot-r" x="${SLOT.r}" y="${SLOT.y}" width="${SLOT.w}" height="${SLOT.h}" rx="2" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width=".35"/>` +
    text(SLOT.a + SLOT.w / 2, 41, labels[0], 'df-muted', TYPE.small, 'middle') + text(SLOT.b + SLOT.w / 2, 41, labels[1], 'df-muted', TYPE.small, 'middle') + text(SLOT.r + SLOT.w / 2, 41, labels[2], 'df-muted', TYPE.small, 'middle')) +
  rules.map((r, i) => {
    const role = r.danger ? ROLE.danger : ROLE.abstract, s = inSlot(SLOT.r)
    return sign(COL.a, ROW(i), r.a, `${prefix}-mover ${prefix}-ma-${i}`, ROLE.abstract, TOK.w, TOK.h) + sign(COL.b, ROW(i), r.b, `${prefix}-mover ${prefix}-mb-${i}`, ROLE.abstract, TOK.w, TOK.h) +
      sign(s.x, s.y, r.r, `${prefix}-out ${prefix}-out-${i}`, role, TOK.w, TOK.h) + sign(COL.r, ROW(i), r.r, `${prefix}-res ${prefix}-res-${i}`, role, TOK.w, TOK.h)
  }).join('')

type Tools = ReturnType<typeof tools>
/** Prepare the hidden copies; call once before any `apply`. */
export const rulesSetup = (prefix: string, rules: Rule[], t: Tools, root: HTMLElement, gsap: { set: (targets: Element[], vars: object) => unknown }) => {
  root.querySelectorAll(`.${prefix}-mover, .${prefix}-res`).forEach(el => el.setAttribute('data-behind', ''))
  t.hideAtStart(`.${prefix}-mover, .${prefix}-out, .${prefix}-res`)
  const s = inSlot(SLOT.r)
  rules.forEach((_, i) => gsap.set(t.q(`.${prefix}-res-${i}`), { x: s.x - COL.r, y: s.y - ROW(i) }))
}

/**
 * Apply rule `i` in state `k`, starting at fraction `f` of the state. `pause` delays the result after the operands
 * arrive (room for a cause shown in between). Returns the fraction at which the result has landed.
 */
export const apply = (prefix: string, i: number, k: number, f: number, t: Tools, previous?: number, pause = 0) => {
  const { tl, q, T, D } = t
  if (previous !== undefined) t.hide(`.${prefix}-ma-${previous}, .${prefix}-mb-${previous}, .${prefix}-out-${previous}`, k, f)
  const a = inSlot(SLOT.a), b = inSlot(SLOT.b)
  tl.set(q(`.${prefix}-ma-${i}, .${prefix}-mb-${i}`), { opacity: 1 }, T(k, f + .03))
  tl.to(q(`.${prefix}-ma-${i}`), { x: a.x - COL.a, y: a.y - ROW(i), duration: D(k, .13), ease: 'power2.inOut' }, T(k, f + .03))
  tl.to(q(`.${prefix}-mb-${i}`), { x: b.x - COL.b, y: b.y - ROW(i), duration: D(k, .13), ease: 'power2.inOut' }, T(k, f + .06))
  const g = f + .2 + pause
  tl.to(q(`.${prefix}-out-${i}`), { opacity: 1, duration: D(k, .07) }, T(k, g))
  tl.set(q(`.${prefix}-res-${i}`), { opacity: 1 }, T(k, g + .1))
  tl.to(q(`.${prefix}-res-${i}`), { x: 0, y: 0, duration: D(k, .14), ease: 'power2.inOut' }, T(k, g + .1))
  return g + .24
}
export const SLOTS = SLOT
