import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, sign, text, tools, TYPE } from './kit.ts'
import { code } from './data.ts'

// Two results for the same branch, compared row by row: what each says about x, and what it costs.
const CODE = ['if (input)', '  x = 1;', 'else', '  x = 0;']
const TAGS = [['sound', 'precise', 'expensive'], ['sound', 'imprecise', 'cheap']]
const tags = (cls: string, y: number, words: string[]) => group(cls, card(124, y, 32, 21, '', ROLE.sunk, ROLE.sunk) +
  words.map((w, i) => text(140, y + 6 + i * 6.2, w, i === 0 ? 'df-ok df-heavy' : '', TYPE.small, 'middle')).join(''))
const value = (x: number, y: number, v: string, cls: string, role: string) => sign(x, y, v, cls, role, 8, 7, TYPE.body)

export default gsapScene(ctx => {
  frame(ctx.root,
    group('pr-code', card(4, 8, 46, 56) + code(CODE, 9, 19, 9, '', TYPE.lead) + text(9, 57, '→ x = ?', 'df-mono df-accent df-heavy', TYPE.lead)) +
    group('pr-question', `<rect x="56" y="8" width="100" height="56" rx="2" fill="none" stroke="${ROLE.line}" stroke-width=".35" stroke-dasharray="1.4 1"/>` + text(106, 41, '?', 'df-accent', TYPE.big, 'middle')) +
    group('pr-one', card(56, 8, 66, 25) + text(60, 14, '1', 'df-muted df-heavy', TYPE.small) +
      text(64, 20.5, 'input true', '', TYPE.body) + text(91, 20.5, '→  x =', 'df-mono', TYPE.body) +
      text(64, 29, 'input false', '', TYPE.body) + text(91, 29, '→  x =', 'df-mono', TYPE.body)) +
    value(108, 15.5, '1', 'pr-v1', ROLE.concrete) + value(108, 24, '0', 'pr-v0', ROLE.concrete) +
    tags('pr-tags-1', 10, TAGS[0]!) +
    group('pr-two', card(56, 39, 66, 25) + text(60, 45, '2', 'df-muted df-heavy', TYPE.small) +
      text(64, 54.6, 'x =', 'df-mono', TYPE.body) + text(85.5, 54.6, 'or', '', TYPE.body) + text(93, 54.6, 'x =', 'df-mono', TYPE.body)) +
    value(108, 15.5, '1', 'pr-m1', ROLE.concrete) + value(108, 24, '0', 'pr-m0', ROLE.concrete) +
    tags('pr-tags-2', 41, TAGS[1]!) +
    group('pr-tradeoff', text(80, 72.5, 'keep soundness · trade precision against speed', 'df-accent', TYPE.body, 'middle')))
  // The copies leave from the first result's values, which stay where they are.
  ctx.root.querySelectorAll('.pr-m1, .pr-m0').forEach(el => el.setAttribute('data-behind', ''))
  const { tl, hideAtStart, show, hide, move } = tools(ctx)
  hideAtStart('.pr-code,.pr-question,.pr-one,.pr-v1,.pr-v0,.pr-tags-1,.pr-two,.pr-m1,.pr-m0,.pr-tags-2,.pr-tradeoff')
  show('.pr-code', 0, .04); show('.pr-question', 0, .25)
  // result 1: each condition keeps its own value
  hide('.pr-question', 1, 0)
  show('.pr-one', 1, .06)
  show('.pr-v1', 1, .26, { x: -3 }); show('.pr-v0', 1, .4, { x: -3 })
  show('.pr-tags-1', 1, .6)
  // result 2: the two values are carried down together and their conditions are left behind
  show('.pr-two', 2, .04)
  show('.pr-m1, .pr-m0', 2, .14)
  move('.pr-m1', -32, 33, 2, .18); move('.pr-m0', -5, 24.5, 2, .34)
  show('.pr-tags-2', 2, .6)
  show('.pr-tradeoff', 2, .78)
  return tl
})
