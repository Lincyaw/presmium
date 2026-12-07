import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, node, ROLE, text, tools, TYPE } from './kit.ts'

// Page `semilattice`: every pair has a join (join semilattice) or a meet (meet semilattice); both make a lattice.
const L = 41, R = 119
const dot = (x: number, y: number, cls: string, role: string) => `<circle class="${cls}" cx="${x}" cy="${y}" r="1.4" fill="${role}"/>`
const pair = (cx: number, y: number) => node(cx - 17, y, 'a', '', { w: 12, h: 9, size: TYPE.lead, role: ROLE.first, fill: ROLE.firstSoft, sw: .6 }) +
  node(cx + 17, y, 'b', '', { w: 12, h: 9, size: TYPE.lead, role: ROLE.first, fill: ROLE.firstSoft, sw: .6 })

export default gsapScene(ctx => {
  frame(ctx.root,
    group('sl-join', card(4, 3, 74, 56) + text(L, 11.5, 'join semilattice', 'df5-accent df5-heavy', TYPE.lead, 'middle') +
      `<path d="M${L - 17} 38.5L${L - 4} 26.5M${L + 17} 38.5L${L + 4} 26.5" stroke="${ROLE.line}" stroke-width=".4" fill="none"/>` +
      pair(L, 43) + text(L, 55, '∀a, b ∈ P:  a ⊔ b exists', '', TYPE.body, 'middle')) +
    group('sl-jr', node(L, 22, 'a ⊔ b', '', { w: 20, h: 9, size: TYPE.lead, role: ROLE.accent, fill: ROLE.accentSoft, sw: .6 })) +
    dot(L - 15, 36.5, 'sl-ja', ROLE.accent) + dot(L + 15, 36.5, 'sl-jb', ROLE.accent) +
    group('sl-meet', card(82, 3, 74, 56) + text(R, 11.5, 'meet semilattice', 'df5-compare df5-heavy', TYPE.lead, 'middle') +
      `<path d="M${R - 17} 26.5L${R - 4} 38.5M${R + 17} 26.5L${R + 4} 38.5" stroke="${ROLE.line}" stroke-width=".4" fill="none"/>` +
      pair(R, 22) + text(R, 55, '∀a, b ∈ P:  a ⊓ b exists', '', TYPE.body, 'middle')) +
    group('sl-mr', node(R, 43, 'a ⊓ b', '', { w: 20, h: 9, size: TYPE.lead, role: ROLE.compare, fill: ROLE.compareSoft, sw: .6 })) +
    dot(R - 15, 28.5, 'sl-ma', ROLE.compare) + dot(R + 15, 28.5, 'sl-mb', ROLE.compare) +
    group('sl-both', `<path d="M8 62V64.5H152V62" fill="none" stroke="${ROLE.ok}" stroke-width=".6"/>` +
      text(80, 72, 'both ⟹ lattice', 'df5-ok df5-heavy', TYPE.lead, 'middle')),
  )
  const { hideAtStart, show, hide, move, tl } = tools(ctx)
  hideAtStart('.sl-jr,.sl-meet,.sl-mr,.sl-both,.sl-ja,.sl-jb,.sl-ma,.sl-mb')
  // join: two inputs climb to their join
  show('.sl-ja,.sl-jb', 0, .12); move('.sl-ja', 9, -8.5, 0, .25); move('.sl-jb', -9, -8.5, 0, .25)
  hide('.sl-ja,.sl-jb', 0, .55); show('.sl-jr', 0, .62)
  // meet: two inputs descend to their meet
  show('.sl-meet', 1, .04); show('.sl-ma,.sl-mb', 1, .22); move('.sl-ma', 9, 8.5, 1, .32); move('.sl-mb', -9, 8.5, 1, .32)
  hide('.sl-ma,.sl-mb', 1, .62); show('.sl-mr', 1, .7)
  // both
  show('.sl-both', 2, .2)
  return tl
})
