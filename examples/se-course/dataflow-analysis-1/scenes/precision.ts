import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'
import { code } from './data.ts'

const LABEL = { code:['if (input)','  x = 1;','else','  x = 0;'], question:'x after the branch?', paths:'Keep the conditions', t:'input = true', f:'input = false', more:'More precision', effort:'More effort', merged:'Merge the values', less:'Less precision', cheaper:'Less effort', sound:'Sound', query:'x = ?' }

export default gsapScene(ctx => {
  frame(ctx.root,
    group('pr-code', rect(5, 12, 56, 44) + code(LABEL.code, 10, 21, 9) + text(33, 66, LABEL.query, 'df-mono', TYPE.lead, 'middle')) +
    group('pr-question', text(116, 35, '?', 'df-accent', TYPE.big, 'middle') + text(116, 56, LABEL.question, '', TYPE.body, 'middle')) +
    group('pr-path-label', text(79, 9, LABEL.paths, 'df-heavy', TYPE.body)) +
    group('pr-conditions', text(79, 25, LABEL.t, '', TYPE.body) + text(79, 45, LABEL.f, '', TYPE.body)) +
    arrow('M112 23H130', 130, 23, 'pr-true-edge', ROLE.abstract, 'right') +
    arrow('M112 43H130', 130, 43, 'pr-false-edge', ROLE.negative, 'right') +
    chip(133, 18, '1', 'pr-one', ROLE.abstract) + chip(133, 38, '0', 'pr-zero', ROLE.negative) +
    group('pr-more', text(79, 58, LABEL.more, '', TYPE.body) + text(79, 67, LABEL.effort, 'df-muted', TYPE.body)) +
    group('pr-merged-label', text(79, 19, LABEL.merged, 'df-heavy', TYPE.body)) +
    group('pr-braces', text(99, 42, '{', '', TYPE.big) + text(119, 41.5, ',', '', TYPE.lead) + text(140, 42, '}', '', TYPE.big)) +
    group('pr-less', text(79, 58, LABEL.less, '', TYPE.body) + text(79, 67, LABEL.cheaper, 'df-muted', TYPE.body) + text(150, 67, LABEL.sound, 'df-ok', TYPE.small, 'end')))
  const { tl, q, T, D, hideAtStart, show, hide, draw, move } = tools(ctx)
  hideAtStart('.pr-code,.pr-question,.pr-path-label,.pr-conditions,.pr-one,.pr-zero,.pr-more,.pr-merged-label,.pr-braces,.pr-less')
  draw('.pr-true-edge', 1, .24); draw('.pr-false-edge', 1, .45)
  show('.pr-code', 0, .04); show('.pr-question', 0, .25)
  hide('.pr-question', 1, 0)
  show('.pr-path-label,.pr-conditions', 1, .05)
  show('.pr-one', 1, .42); show('.pr-zero', 1, .64); show('.pr-more', 1, .79)
  hide('.pr-path-label,.pr-conditions,.pr-true-edge,.pr-false-edge,.pr-more', 2, 0)
  show('.pr-merged-label', 2, .13)
  move('.pr-zero', -28, -3, 2, .2); move('.pr-one', -9, 17, 2, .2)
  show('.pr-braces', 2, .47); show('.pr-less', 2, .63)
  // Keep the source question visible while the right-hand representation changes its precision.
  tl.to(q('.pr-code > rect'), {stroke:ctx.color('accent'),duration:D(2,.12)},T(2,.64))
  return tl
})
