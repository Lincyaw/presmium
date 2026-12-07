import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, cross, frame, group, halo, node, ROLE, text, tick, tools, TYPE } from './kit.ts'
import { type Geo, lattice, mark } from './lattice.ts'

// Page `lattice`: every pair has a join and a meet. Integers with ≤ (yes), words with substring (no), powerset with ⊆ (yes).
const CX = 118
const SMALL: Geo = { cx: CX, y: [68, 48.5, 29, 9.5], dx: 22, w: 19, h: 8, size: TYPE.body }
const W = { singing: [CX, 12], pin: [94, 38], sin: [110, 38], sing: [126, 38], gin: [142, 38], in: [CX, 63] } as Record<string, [number, number]>
const WE = [['singing', 'sin'], ['singing', 'sing'], ['singing', 'gin'], ['pin', 'in'], ['sin', 'in'], ['sing', 'in'], ['gin', 'in']]
const ROWS = [
  { cls: 'ld-r-int', name: 'integers, ≤', ops: '⊔ = max,  ⊓ = min', ok: true, y: 33 },
  { cls: 'ld-r-word', name: 'words, substring', ops: 'pin ⊔ sin = ?', ok: false, y: 47 },
  { cls: 'ld-r-set', name: 'P({a,b,c}), ⊆', ops: '⊔ = ∪,  ⊓ = ∩', ok: true, y: 61 },
]
const edge = (a: [number, number], b: [number, number], h = 4) => `<path d="M${a[0]} ${a[1] + h}L${b[0]} ${b[1] - h}" stroke="${ROLE.line}" stroke-width=".4" fill="none"/>`

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 71, 70) +
    group('ld-def', text(7, 11, 'lattice (P, ⊑):', 'df5-heavy', TYPE.body) + text(7, 18.5, '∀a, b ∈ P:  a ⊔ b and a ⊓ b exist', '', TYPE.body)) +
    ROWS.map(r => group(r.cls, `<path d="M7 ${r.y - 6}H70" stroke="${ROLE.faint}" stroke-width=".3"/>` +
      (r.ok ? tick(9, r.y - 1.2) : cross(9, r.y - 1.2)) + text(14, r.y, r.name, 'df5-heavy', TYPE.body) +
      text(14, r.y + 6.5, r.ops, r.ok ? '' : 'df5-warn df5-heavy', TYPE.body))).join('') +
    // the definition: a pair and its two bounds
    group('ld-pic-def', `<path d="M${CX - 16} 33.5L${CX - 2} 20.5M${CX + 16} 33.5L${CX + 2} 20.5M${CX - 16} 42.5L${CX - 2} 55.5M${CX + 16} 42.5L${CX + 2} 55.5" stroke="${ROLE.line}" stroke-width=".4" fill="none"/>` +
      node(CX - 16, 38, 'a', '', { w: 12, h: 9, size: TYPE.lead, role: ROLE.first, fill: ROLE.firstSoft, sw: .6 }) +
      node(CX + 16, 38, 'b', '', { w: 12, h: 9, size: TYPE.lead, role: ROLE.first, fill: ROLE.firstSoft, sw: .6 }) +
      node(CX, 16, 'a ⊔ b', '', { w: 20, h: 9, size: TYPE.lead, role: ROLE.accent, fill: ROLE.accentSoft, sw: .6 }) +
      node(CX, 60, 'a ⊓ b', '', { w: 20, h: 9, size: TYPE.lead, role: ROLE.compare, fill: ROLE.compareSoft, sw: .6 })) +
    // integers
    group('ld-pic-int', `<path d="M86 40H152" stroke="${ROLE.line}" stroke-width=".45"/>` +
      [[100, '1'], [136, '3']].map(([x, s]) => `<circle cx="${x}" cy="40" r=".9" fill="${ROLE.ink}"/>` + text(x as number, 48, s as string, '', TYPE.lead, 'middle')).join('') +
      text(CX, 25, '1 ⊔ 3 = max = 3', 'df5-accent df5-heavy', TYPE.lead, 'middle') + text(CX, 61, '1 ⊓ 3 = min = 1', 'df5-compare df5-heavy', TYPE.lead, 'middle')) +
    // words
    group('ld-pic-word', WE.map(([u, v]) => edge(W[u]!, W[v]!)).join('') +
      halo(W.pin![0], W.pin![1], '', ROLE.warn, 14, 8) + halo(W.sin![0], W.sin![1], '', ROLE.warn, 14, 8) +
      Object.entries(W).map(([s, [x, y]]) => text(x, y + 1.3, s, '', TYPE.body, 'middle')).join('') +
      `<path d="M94 33.5L99 25M110 33.5L103 25" stroke="${ROLE.warn}" stroke-width=".6" stroke-dasharray="1.2 .8" fill="none"/>` +
      text(101, 23, '?', 'df5-warn df5-heavy', TYPE.lead, 'middle')) +
    // powerset
    group('ld-pic-set', lattice('ld-ps', { g: SMALL, under: mark(1, '', ROLE.first, SMALL) + mark(2, '', ROLE.first, SMALL) + mark(4, '', ROLE.accent, SMALL) + mark(0, '', ROLE.compare, SMALL) })),
  )
  const { tl, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.ld-r-int,.ld-r-word,.ld-r-set,.ld-pic-int,.ld-pic-word,.ld-pic-set')
  // definition
  show('.ld-pic-def', 0, .3)
  // integers: max and min
  hide('.ld-pic-def', 1, 0); show('.ld-pic-int', 1, .2); show('.ld-r-int', 1, .6)
  // words: pin and sin have no common upper element
  hide('.ld-pic-int', 2, 0); show('.ld-pic-word', 2, .2); show('.ld-r-word', 2, .62)
  // powerset: union and intersection
  hide('.ld-pic-word', 3, 0); show('.ld-pic-set', 3, .2); show('.ld-r-set', 3, .6)
  return tl
})
