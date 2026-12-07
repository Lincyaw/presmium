import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, node, ROLE, text, tools, TYPE } from './kit.ts'

// Page `framework`: a data flow analysis framework (D, L, 𝓕): direction, lattice, transfer functions.
const ROWS = [
  { cls: 'fw-d', letter: 'D', what: 'direction of data flow', detail: 'forwards or backwards', y: 3 },
  { cls: 'fw-l', letter: 'L', what: 'lattice: domain V of values', detail: 'and a meet ⊓ or join ⊔', y: 23 },
  { cls: 'fw-f', letter: '𝓕', what: 'family of transfer functions', detail: 'from V to V', y: 43 },
]
const box = (x: number, y: number, s: string) => node(x, y, s, '', { w: 14, h: 8, mono: true })

export default gsapScene(ctx => {
  frame(ctx.root,
    ROWS.map(r => group(r.cls, card(3, r.y, 154, 17) + text(11, r.y + 12, r.letter, 'df5-accent df5-heavy df5-serif', TYPE.big, 'middle') +
      text(21, r.y + 7.5, r.what, 'df5-heavy', TYPE.lead) + text(21, r.y + 13.5, r.detail, 'df5-muted', TYPE.body))).join('') +
    // D: one edge, two directions
    group('fw-d-pic', box(104, 11.5, 's1') + box(140, 11.5, 's2') +
      line(112, 9.5, 132, 9.5, '', ROLE.first, .55) + text(122, 7, 'forward', 'df5-first', TYPE.small, 'middle') +
      line(132, 13.5, 112, 13.5, '', ROLE.second, .55) + text(122, 18.6, 'backward', 'df5-second', TYPE.small, 'middle')) +
    // L: the running lattice and its merge
    group('fw-l-pic', text(100, 30.5, 'P({a,b,c}), ⊆', 'df5-heavy', TYPE.lead) + text(100, 37.5, '⊔ = ∪', 'df5-accent df5-heavy', TYPE.lead)) +
    // F: one function per node
    group('fw-f-pic', text(100, 51, 'f₂ : V → V', 'df5-heavy', TYPE.lead) + text(100, 57.5, 'one per node', 'df5-muted', TYPE.body)) +
    group('fw-all', card(3, 63, 154, 11) +
      text(80, 71, 'framework  (D, L, 𝓕)', 'df5-ok df5-heavy', TYPE.lead, 'middle')),
  )
  const { tl, hideAtStart, show } = tools(ctx)
  hideAtStart('.fw-d,.fw-l,.fw-f,.fw-d-pic,.fw-l-pic,.fw-f-pic,.fw-all')
  show('.fw-d', 0, .05, { x: -3 }); show('.fw-d-pic', 0, .4)
  show('.fw-l', 1, .05, { x: -3 }); show('.fw-l-pic', 1, .4)
  show('.fw-f', 2, .05, { x: -3 }); show('.fw-f-pic', 2, .4)
  show('.fw-all', 3, .2)
  return tl
})
