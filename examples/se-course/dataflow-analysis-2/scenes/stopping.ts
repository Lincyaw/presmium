import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, arrow, group, tools, TYPE, ROLE } from './kit.ts'

// The loop of the algorithm, with the two reasons it can stop written beside
// the two lines they explain.
const LINES = [
  ['OUT[entry] = ∅', 0],
  ['for B ≠ entry: OUT[B] = ∅', 0],
  ['while (changes to any OUT occur)', 0],
  ['for B ≠ entry {', 1],
  ['IN[B] = ⋃ OUT[P]', 2],
  ['OUT[B] = genB ∪ (IN[B] − killB)', 2],
  ['}', 1],
] as const
const Y = (i: number) => 9 + i * 9.2
export default gsapScene(ctx => {
  const { color } = ctx
  frame(ctx.root,
    card(2, 2, 82, 66) +
    LINES.map(([s, indent], i) => text(5 + indent * 4, Y(i) + 1.2, s, `sp-line sp-line-${i} rd-mono`, TYPE.body)).join('') +
    group('sp-out', `${card(92, Y(2) - 5.5, 66, 9, '', ROLE.ok)}${text(125, Y(2) + .6, 'no OUT changed', 'rd-ok rd-heavy', TYPE.lead, 'middle')}`) +
    group('sp-in', `${arrow(`M90 ${Y(4)}H72`, 72, Y(4), '', 'left')}${text(92, Y(4) - 1, 'IN’s will not change', 'rd-ok', TYPE.body)}${text(92, Y(4) + 4.2, 'if OUT’s do not change', 'rd-muted', TYPE.small)}`) +
    group('sp-again', `${text(92, Y(5) + 4, 'OUT’s will not change', 'rd-ok', TYPE.body)}${text(92, Y(5) + 9.2, 'if IN’s do not change', 'rd-muted', TYPE.small)}`) +
    group('sp-fixed', `${card(30, 68.5, 100, 7.5, '', ROLE.ok)}${text(80, 74, 'Reach a fixed point', 'rd-ok rd-heavy', TYPE.lead, 'middle')}`)
  )
  const { tl, q, T, hideAtStart, show } = tools(ctx)
  hideAtStart('.sp-out,.sp-in,.sp-again,.sp-fixed')
  // out: the loop condition is the claim under test.
  tl.to(q('.sp-line-2'), { fill: color('accent'), duration: .3 }, T(0, .08))
  show('.sp-out', 0, .30)
  // in: the union line depends only on predecessor OUTs.
  tl.to(q('.sp-line-4'), { fill: color('accent'), duration: .3 }, T(1, .08))
  show('.sp-in', 1, .24)
  // fixed: the transfer line depends only on IN and fixed gen/kill.
  tl.to(q('.sp-line-5'), { fill: color('accent'), duration: .3 }, T(2, .08))
  show('.sp-again', 2, .24)
  show('.sp-fixed', 2, .56)
  return tl
})
