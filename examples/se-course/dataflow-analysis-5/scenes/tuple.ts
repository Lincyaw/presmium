import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, node, rect, ROLE, text, tools, TYPE } from './kit.ts'

// Page `tuple`: k node values become one k-tuple X ∈ Vᵏ; one iteration is F : Vᵏ → Vᵏ.
const XS = [26, 58, 90, 122]
const NODES = ['n₁', 'n₂', '⋯', 'nₖ']
const OUTS = ['OUT[n₁]', 'OUT[n₂]', '⋯', 'OUT[nₖ]']
const VS = ['V₁', 'V₂', '⋯', 'Vₖ']
const ROLES = [ROLE.first, ROLE.second, ROLE.muted, ROLE.compare]
const SOFTS = [ROLE.firstSoft, ROLE.secondSoft, ROLE.sunk, ROLE.compareSoft]
const DROP = 20

export default gsapScene(ctx => {
  const value = (i: number) => i === 2
    ? group(`tp-v tp-v-${i}`, text(XS[i]!, 22, '⋯', 'df5-muted', TYPE.lead, 'middle'))
    : group(`tp-v tp-v-${i}`, node(XS[i]!, 20.5, OUTS[i]!, '', { w: 26, h: 8, role: ROLES[i], fill: SOFTS[i], sw: .6 }))
  frame(ctx.root,
    group('tp-cfg', card(4, 3, 142, 25) + text(150, 9, 'k nodes', 'df5-muted', TYPE.small, 'middle') +
      NODES.map((s, i) => i === 2 ? text(XS[i]!, 10.5, s, 'df5-muted', TYPE.lead, 'middle') : node(XS[i]!, 9.5, s, '', { w: 14, h: 7 })).join('')) +
    group('tp-slots', text(6, 43.5, '(', '', TYPE.big) + text(137, 43.5, ')', '', TYPE.big) +
      XS.map((x, i) => i === 2 ? '' : rect(x - 13.5, 36, 27, 9, '', 'none', ROLE.faint, .4)).join('') +
      [42, 74, 106].map(x => text(x, 43, ',', '', TYPE.lead, 'middle')).join('')) +
    group('tp-x', text(148, 43, 'X', 'df5-heavy', TYPE.lead, 'middle')) +
    XS.map((_, i) => value(i)).join('') +
    group('tp-domain', VS.map((s, i) => text(XS[i]!, 52, s, i === 2 ? 'df5-muted' : '', TYPE.body, 'middle')).join('') +
      [42, 74, 106].map(x => text(x, 52, '×', 'df5-muted', TYPE.body, 'middle')).join('') + text(137, 52, '= Vᵏ', 'df5-heavy', TYPE.body)) +
    group('tp-map', node(24, 65, 'X', '', { w: 18, h: 9, size: TYPE.lead, weight: true })) +
    line(34, 65, 90, 65, 'tp-arrow', ROLE.accent, .6) +
    group('tp-f', text(62, 62, 'F', 'df5-accent df5-heavy', TYPE.lead, 'middle') + text(62, 70.5, 'one iteration', 'df5-muted', TYPE.small, 'middle')) +
    group('tp-next', node(101, 65, 'X′', '', { w: 18, h: 9, size: TYPE.lead, weight: true, role: ROLE.accent, fill: ROLE.accentSoft, sw: .6 })) +
    group('tp-type', text(116, 66.6, 'F : Vᵏ → Vᵏ', 'df5-accent df5-heavy', TYPE.lead)),
  )
  const { hideAtStart, show, move, draw, tl } = tools(ctx)
  hideAtStart('.tp-v,.tp-slots,.tp-x,.tp-domain,.tp-map,.tp-f,.tp-next,.tp-type')
  // nodes: each node's OUT value appears under it
  ;[0, 1, 2, 3].forEach(i => show(`.tp-v-${i}`, 0, .15 + i * .17))
  // collect: the values drop into the slots of one tuple, then the tuple is named X
  show('.tp-slots', 1, 0)
  ;[0, 1, 2, 3].forEach(i => move(`.tp-v-${i}`, 0, DROP, 1, .1 + i * .17))
  show('.tp-x', 1, .86)
  // map: one iteration maps X to X′
  show('.tp-map', 2, .05); draw('.tp-arrow', 2, .25); show('.tp-f', 2, .3); show('.tp-next', 2, .62)
  // domain: the slots' domains multiply to Vᵏ, so F maps Vᵏ into itself
  show('.tp-domain', 3, .08); show('.tp-type', 3, .5)
  return tl
})
