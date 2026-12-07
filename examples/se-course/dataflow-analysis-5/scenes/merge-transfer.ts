import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, chip, frame, group, halo, line, node, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, mark, trace } from './lattice.ts'

// Page `merge-transfer`: OUT[s1] = {a} and OUT[s3] = {b} join into IN[s2] = {a,b}; f₂ gives OUT[s2] = {a,b,c}.
// The same values are marked in the powerset lattice on the right.
const S1 = [22, 10], S3 = [54, 10], S2 = [38, 37]

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 72, 70) +
    node(S1[0]!, S1[1]!, 's1', '', { w: 16, h: 8, mono: true }) + node(S3[0]!, S3[1]!, 's3', '', { w: 16, h: 8, mono: true }) +
    group('mt-s2-f', halo(S2[0]!, S2[1]!, '', ROLE.ok, 18, 11) + text(S2[0]! - 11, S2[1]! + 1.6, 'f₂', 'df5-ok df5-heavy', TYPE.lead, 'end')) +
    node(S2[0]!, S2[1]!, 's2', '', { w: 16, h: 9, mono: true }) +
    line(S1[0]!, 14, S2[0]! - 3, 32.3, '', ROLE.line, .45) + line(S3[0]!, 14, S2[0]! + 3, 32.3, '', ROLE.line, .45) +
    line(S2[0]!, 41.5, S2[0]!, 49, '', ROLE.line, .45) +
    text(S2[0]!, 22.5, '⊔ = ∪', 'df5-accent df5-heavy', TYPE.body, 'middle') +
    group('mt-lbl', text(5, 27.8, 'OUT[s1]', 'df5-mono df5-muted', TYPE.small) + text(73, 27.8, 'OUT[s3]', 'df5-mono df5-muted', TYPE.small, 'end')) +
    chip(5, 15, '{a}', 'mt-a', ROLE.first, 12) + chip(61, 15, '{b}', 'mt-b', ROLE.second, 12) +
    text(49, 33.5, 'IN[s2]', 'df5-mono df5-muted', TYPE.small) + chip(49, 36, '{a,b}', 'mt-in', ROLE.accent, 20) +
    text(S2[0]!, 64, 'OUT[s2]', 'df5-mono df5-muted', TYPE.small, 'middle') + chip(S2[0]! - 12, 51, '{a,b,c}', 'mt-out', ROLE.ok, 24) +
    lattice('mt', { under: mark(1, 'mt-m-a', ROLE.first) + mark(2, 'mt-m-b', ROLE.second) + mark(4, 'mt-m-ab', ROLE.accent) + mark(7, 'mt-m-abc', ROLE.ok) }) +
    trace(1, 4, 'mt-t-a', ROLE.first) + trace(2, 4, 'mt-t-b', ROLE.second) + trace(4, 7, 'mt-t-f', ROLE.ok),
  )
  const { tl, hideAtStart, show, hide, move, draw } = tools(ctx)
  hideAtStart('.mt-in,.mt-out,.mt-s2-f,.mt-m-a,.mt-m-b,.mt-m-ab,.mt-m-abc')
  // inputs: the two predecessor values, and where they sit in the lattice
  show('.mt-m-a', 0, .3); show('.mt-m-b', 0, .5)
  // join: the values travel to IN[s2]; their join is {a,b}
  hide('.mt-lbl', 1, 0); move('.mt-a', 44, 21, 1, .22); move('.mt-b', -1, 21, 1, .36)
  draw('.mt-t-a', 1, .5); draw('.mt-t-b', 1, .5)
  hide('.mt-a,.mt-b', 1, .66); show('.mt-in', 1, .78); show('.mt-m-ab', 1, .78)
  // transfer: f₂ acts on IN[s2]
  show('.mt-s2-f', 2, .1); draw('.mt-t-f', 2, .45)
  // output: OUT[s2] = {a,b,c}
  show('.mt-out', 3, .1, { y: -3 }); show('.mt-m-abc', 3, .35)
  return tl
})
