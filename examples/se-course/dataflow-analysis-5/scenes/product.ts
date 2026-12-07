import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, cross, frame, group, node, ROLE, text, tick, tools, TYPE } from './kit.ts'

// Page `product`: tuples ordered and combined coordinate by coordinate. Example in P({a,b,c}) × P({a,b,c}).
const C1 = 106, C2 = 138, RX = 20, RY = 32, RJ = 51, RM = 63
const cell = (x: number, y: number, s: string, cls: string, role = ROLE.line, fill = ROLE.surface) => node(x, y, s, cls, { w: 24, h: 8.5, size: TYPE.lead, role, fill, sw: role === ROLE.line ? .35 : .6 })

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 73, 70) +
    text(7, 11, 'product lattice  Lⁿ = (P, ⊑)', 'df5-heavy', TYPE.body) + text(7, 18, 'P = P₁ × … × Pₙ', '', TYPE.body) +
    group('pr-d-order', text(7, 28.5, '(x₁,…,xₙ) ⊑ (y₁,…,yₙ)', '', TYPE.body) + text(7, 35, '⟺  x₁ ⊑ y₁ ∧ … ∧ xₙ ⊑ yₙ', '', TYPE.body)) +
    group('pr-d-join', text(7, 45, '(x₁,…,xₙ) ⊔ (y₁,…,yₙ)', 'df5-accent', TYPE.body) + text(7, 51.5, '= (x₁ ⊔ y₁, …, xₙ ⊔ yₙ)', 'df5-accent', TYPE.body)) +
    group('pr-d-meet', text(7, 59.5, '⊓:  (x₁ ⊓ y₁, …, xₙ ⊓ yₙ)', 'df5-compare', TYPE.body)) +
    group('pr-d-complete', text(7, 68.5, 'complete factors ⟹ complete', 'df5-ok df5-heavy', TYPE.body)) +
    // the example
    text(C1, 10, 'coord 1', 'df5-muted', TYPE.body, 'middle') + text(C2, 10, 'coord 2', 'df5-muted', TYPE.body, 'middle') +
    text(91, RX + 1.6, 'x', 'df5-heavy', TYPE.lead, 'end') + text(91, RY + 1.6, 'y', 'df5-heavy', TYPE.lead, 'end') +
    cell(C1, RX, '{a}', 'pr-x1', ROLE.first, ROLE.firstSoft) + cell(C2, RX, '∅', 'pr-x2', ROLE.first, ROLE.firstSoft) +
    cell(C1, RY, '{b}', 'pr-y1', ROLE.second, ROLE.secondSoft) + cell(C2, RY, '{c}', 'pr-y2', ROLE.second, ROLE.secondSoft) +
    group('pr-c1', cross(C1 - 10, 41.6, '', .8) + text(C1 - 6.5, 43, '{a} ⋢ {b}', 'df5-danger', TYPE.body)) +
    group('pr-c2', tick(C2 - 10, 41.6, '', .8) + text(C2 - 6.5, 43, '∅ ⊑ {c}', 'df5-ok', TYPE.body)) +
    group('pr-incomp', text((C1 + C2) / 2, RJ + 1.5, 'x ⋢ y,  y ⋢ x', 'df5-warn df5-heavy', TYPE.lead, 'middle')) +
    group('pr-j', text(91, RJ + 1.4, 'x ⊔ y', 'df5-accent df5-heavy', TYPE.body, 'end')) +
    cell(C1, RJ, '{a,b}', 'pr-j1', ROLE.accent, ROLE.accentSoft) + cell(C2, RJ, '{c}', 'pr-j2', ROLE.accent, ROLE.accentSoft) +
    group('pr-m', text(91, RM + 1.4, 'x ⊓ y', 'df5-compare df5-heavy', TYPE.body, 'end')) +
    cell(C1, RM, '∅', 'pr-m1', ROLE.compare, ROLE.compareSoft) + cell(C2, RM, '∅', 'pr-m2', ROLE.compare, ROLE.compareSoft) +
    `<g class="pr-hl1"><rect x="${C1 - 14}" y="${RX - 6}" width="28" height="${RY - RX + 12}" rx="2.4" fill="none" stroke="${ROLE.accent}" stroke-width=".6"/></g>` +
    `<g class="pr-hl2"><rect x="${C2 - 14}" y="${RX - 6}" width="28" height="${RY - RX + 12}" rx="2.4" fill="none" stroke="${ROLE.accent}" stroke-width=".6"/></g>`,
  )
  const { tl, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.pr-d-order,.pr-d-join,.pr-d-meet,.pr-d-complete,.pr-c1,.pr-c2,.pr-incomp,.pr-j,.pr-j1,.pr-j2,.pr-m,.pr-m1,.pr-m2,.pr-hl1,.pr-hl2')
  // tuple: two tuples of P({a,b,c}) × P({a,b,c}) (static)
  // order: compare column by column
  show('.pr-d-order', 1, .02)
  show('.pr-hl1', 1, .14); show('.pr-c1', 1, .3); hide('.pr-hl1', 1, .44)
  show('.pr-hl2', 1, .48); show('.pr-c2', 1, .62); hide('.pr-hl2', 1, .76); show('.pr-incomp', 1, .84)
  // join: column 1 then column 2
  hide('.pr-c1,.pr-c2,.pr-incomp', 2, 0); show('.pr-d-join', 2, .1); show('.pr-j', 2, .2)
  show('.pr-hl1', 2, .2); show('.pr-j1', 2, .36); hide('.pr-hl1', 2, .48)
  show('.pr-hl2', 2, .52); show('.pr-j2', 2, .66); hide('.pr-hl2', 2, .8)
  // meet
  show('.pr-d-meet', 3, .05); show('.pr-m', 3, .15)
  show('.pr-hl1', 3, .15); show('.pr-m1', 3, .32); hide('.pr-hl1', 3, .44)
  show('.pr-hl2', 3, .48); show('.pr-m2', 3, .64); hide('.pr-hl2', 3, .78)
  // complete
  show('.pr-d-complete', 4, .2)
  return tl
})
