import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'
import { GEO, lattice, mark, pos } from './lattice.ts'

// Page `missing-bound`: the poset {{a},{c},{a,c},{a,b,c}} has no glb for {a},{c}; a glb that exists is unique.
const E = pos(0), A = pos(1), C = pos(3)
const down = (x: number, y: number, cls: string) => `<g class="${cls}"><path class="df5-shaft" d="M${x} ${y + GEO.h / 2}L${E.x} ${E.y - GEO.h / 2}" fill="none" stroke="${ROLE.warn}" stroke-width=".8" stroke-dasharray="1.4 1"/></g>`

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 71, 70) +
    text(7, 11, 'P = {{a}, {c}, {a,c}, {a,b,c}}', 'df5-heavy', TYPE.body) + text(7, 18, '⊑ = ⊆', 'df5-muted', TYPE.body) +
    group('mb-q', text(7, 28, '{a} ⊓ {c} = ?', 'df5-heavy', TYPE.lead)) +
    group('mb-none', text(7, 35, 'no lower bound in P: no glb', 'df5-warn df5-heavy', TYPE.body)) +
    group('mb-proof', `<path d="M7 40.5H70" stroke="${ROLE.faint}" stroke-width=".3"/>` + text(7, 46.5, 'If a glb exists, it is unique', 'df5-heavy', TYPE.body) +
      text(7, 53, 'assume g₁, g₂ are both glbs', '', TYPE.body)) +
    group('mb-def', text(7, 59.5, 'g₁ ⊑ g₂ = ⊓P,   g₂ ⊑ g₁ = ⊓P', '', TYPE.body)) +
    group('mb-equal', text(7, 68.5, 'antisymmetry ⟹ g₁ = g₂', 'df5-accent df5-heavy', TYPE.lead)) +
    lattice('mb', { omit: [0, 2, 4, 6], under: mark(1, 'mb-m-a', ROLE.first) + mark(3, 'mb-m-c', ROLE.first) }) +
    group('mb-ghost', rect(E.x - GEO.w / 2, E.y - GEO.h / 2, GEO.w, GEO.h, '', 'none', ROLE.warn, .5).replace('/>', ' stroke-dasharray="1.2 .8"/>') +
      text(E.x, E.y + 1.2, '∅ ∉ P', 'df5-warn', TYPE.body, 'middle')) +
    down(A.x, A.y, 'mb-d-a') + down(C.x, C.y, 'mb-d-c'),
  )
  const { tl, hideAtStart, show, draw } = tools(ctx)
  hideAtStart('.mb-q,.mb-none,.mb-proof,.mb-def,.mb-equal,.mb-m-a,.mb-m-c,.mb-ghost')
  // subposet: only four elements, ordered by ⊆
  ;[7, 5, 1, 3].forEach((i, k) => { hideAtStart(`.mb-n-${i}`); show(`.mb-n-${i}`, 0, .08 + k * .14) })
  // missing: ask, search below both, find nothing in P
  show('.mb-m-a,.mb-m-c', 1, 0); show('.mb-q', 1, .1)
  draw('.mb-d-a', 1, .3); draw('.mb-d-c', 1, .3); show('.mb-ghost', 1, .58); show('.mb-none', 1, .78)
  // assume: two greatest lower bounds
  show('.mb-proof', 2, .1); show('.mb-def', 2, .5)
  // unique: antisymmetry makes them equal
  show('.mb-equal', 3, .2)
  return tl
})
