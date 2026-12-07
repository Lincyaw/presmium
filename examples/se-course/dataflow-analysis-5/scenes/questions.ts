import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, node, ROLE, text, tools, TYPE } from './kit.ts'

// Page `questions`: the three questions about the iterative algorithm, then the route to the answers.
const X0 = [4, 56, 108], W = 48
const head = (i: number, title: string, sub: string) => card(X0[i]!, 3, W, 54) +
  `<circle cx="${X0[i]! + 6}" cy="10" r="3" fill="${ROLE.warnSoft}" stroke="${ROLE.warn}" stroke-width=".5"/>` +
  text(X0[i]! + 6, 11.3, String(i + 1), 'df5-heavy', TYPE.body, 'middle') +
  text(X0[i]! + 11.5, 11.4, title, 'df5-heavy', TYPE.lead) + text(X0[i]! + 4, 19, sub, 'df5-muted', TYPE.body)

export default gsapScene(ctx => {
  const c1 = X0[0]!, c2 = X0[1]!, c3 = X0[2]!
  frame(ctx.root,
    group('qu-1', head(0, 'Terminate?', 'reach a fixed point?') +
      ['X₀', 'X₁', 'X₂', '⋯'].map((s, i) => text(c1 + 7 + i * 11, 33, s, i === 3 ? 'df5-muted' : '', TYPE.lead, 'middle')).join('') +
      [0, 1, 2].map(i => line(c1 + 10.5 + i * 11, 31.5, c1 + 14.5 + i * 11, 31.5, '', ROLE.line, .4)).join('') +
      text(c1 + W / 2, 48, 'X = F(X) ?', 'df5-accent df5-heavy', TYPE.lead, 'middle')) +
    group('qu-2', head(1, 'Only one?', 'how many fixed points?') +
      ['F(X) = X', 'F(Y) = Y', 'F(Z) = Z'].map((s, i) => node(c2 + W / 2, 27 + i * 8.5, s, `qu-fp-${i}`, { w: 30, h: 7.5, role: ROLE.compare, fill: ROLE.compareSoft, sw: .5 })).join('')) +
    group('qu-best', text(c2 + W / 2, 53.5, 'the best (most precise)?', 'df5-accent df5-heavy', TYPE.body, 'middle')) +
    group('qu-3', head(2, 'When?', 'reach the fixed point?') +
      ['iter 1', 'iter 2', '⋮'].map((s, i) => text(c3 + 14, 29 + i * 7, s, i === 2 ? 'df5-muted' : '', TYPE.body)).join('') +
      text(c3 + 14, 50, 'iter ?', 'df5-accent df5-heavy', TYPE.lead)) +
    group('qu-route',
      node(19, 67.5, 'Partial order', 'qu-r-0', { w: 30, h: 9 }) + line(35, 67.5, 42, 67.5, 'qu-ra-0', ROLE.accent) +
      node(56, 67.5, 'Lattice', 'qu-r-1', { w: 26, h: 9 }) + line(70, 67.5, 77, 67.5, 'qu-ra-1', ROLE.accent) +
      node(94, 67.5, 'Monotonicity', 'qu-r-2', { w: 32, h: 9 }) + line(111, 67.5, 118, 67.5, 'qu-ra-2', ROLE.accent) +
      node(138, 67.5, 'Fixed-point theorem', 'qu-r-3', { w: 38, h: 9, role: ROLE.accent, fill: ROLE.accentSoft, sw: .6, weight: true })),
  )
  const { tl, hideAtStart, show } = tools(ctx)
  hideAtStart('.qu-1,.qu-2,.qu-best,.qu-3,.qu-r-0,.qu-r-1,.qu-r-2,.qu-r-3,.qu-ra-0,.qu-ra-1,.qu-ra-2')
  show('.qu-1', 0, .1, { y: 2 })
  show('.qu-2', 1, .1, { y: 2 })
  show('.qu-best', 2, .2)
  show('.qu-3', 3, .1, { y: 2 })
  ;['.qu-r-0', '.qu-ra-0', '.qu-r-1', '.qu-ra-1', '.qu-r-2', '.qu-ra-2', '.qu-r-3'].forEach((s, i) => show(s, 4, .05 + i * .11))
  return tl
})
