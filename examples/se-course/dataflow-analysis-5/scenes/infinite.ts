import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cross, frame, group, line, node, ROLE, text, tools, TYPE } from './kit.ts'

// Page `infinite`: (ℤ, ≤) is a lattice, but S⁺ = all positive integers has no ⊔S⁺ in ℤ.
const Y = 30
const XS: [number, string][] = [[14, '−1'], [30, '0'], [46, '1'], [62, '2'], [78, '3'], [94, '4'], [110, '5']]
const U = 130, U1 = 148
const point = (x: number, s: string, cls = '') => group(cls, `<circle cx="${x}" cy="${Y}" r=".9" fill="${ROLE.ink}"/>` + text(x, Y + 8, s, '', TYPE.lead, 'middle'))

export default gsapScene(ctx => {
  frame(ctx.root,
    text(4, 8, '(ℤ, ≤)', 'df5-heavy', TYPE.lead) +
    group('if-s', `<rect x="${XS[2]![0] - 4}" y="${Y - 4}" width="${U1 + 8 - XS[2]![0]}" height="8" rx="4" fill="${ROLE.firstSoft}"/>` +
      `<path d="M${XS[2]![0]} ${Y - 9}V${Y - 11}H157" fill="none" stroke="${ROLE.first}" stroke-width=".5"/>` + text(XS[2]![0] + 2, Y - 13, 'S⁺ = {1, 2, 3, …}', 'df5-first df5-heavy', TYPE.body)) +
    `<path d="M4 ${Y}H156" stroke="${ROLE.line}" stroke-width=".45"/>` + line(150, Y, 157, Y, '', ROLE.line, .45) +
    XS.map(([x, s]) => point(x, s)).join('') + text(120, Y + 8, '…', 'df5-muted', TYPE.lead, 'middle') +
    group('if-pair', `<circle cx="46" cy="${Y}" r="2.2" fill="none" stroke="${ROLE.accent}" stroke-width=".6"/><circle cx="78" cy="${Y}" r="2.2" fill="none" stroke="${ROLE.accent}" stroke-width=".6"/>` +
      text(4, 52, '1 ⊔ 3 = max = 3,   1 ⊓ 3 = min = 1', '', TYPE.body)) +
    group('if-q', text(4, 59.5, '⊔S⁺ = ?', 'df5-heavy', TYPE.body)) +
    group('if-u', node(U, Y - 0.5, 'u', '', { w: 8, h: 8, size: TYPE.lead, role: ROLE.warn, fill: ROLE.warnSoft, sw: .6 }) + text(U, Y + 15, 'upper bound?', 'df5-warn', TYPE.body, 'middle')) +
    group('if-u1', `<circle cx="${U1}" cy="${Y}" r="1.2" fill="${ROLE.first}"/>` + text(U1, Y + 8.5, 'u+1', 'df5-first df5-heavy', TYPE.body, 'middle')) +
    group('if-fail', text(4, 67, 'u + 1 ∈ S⁺,  u + 1 > u', '', TYPE.body) + cross(53, 65.8)) +
    group('if-end', text(70, 59.5, 'no ⊔S⁺ in ℤ   (+∞ ∉ ℤ)', 'df5-danger df5-heavy', TYPE.body) +
      text(70, 67, '(ℤ, ≤): lattice, not complete', 'df5-heavy', TYPE.body)),
  )
  const { tl, hideAtStart, show } = tools(ctx)
  hideAtStart('.if-s,.if-q,.if-u,.if-u1,.if-fail,.if-end')
  // pair: a pair has max and min
  show('.if-pair', 0, .2)
  // positive: select all positive integers; ask for their join
  show('.if-s', 1, .1); show('.if-q', 1, .55)
  // challenge: any proposed u is beaten by u + 1
  show('.if-u', 2, .08); show('.if-u1', 2, .42); show('.if-fail', 2, .7)
  // conclusion
  show('.if-end', 3, .2)
  return tl
})
