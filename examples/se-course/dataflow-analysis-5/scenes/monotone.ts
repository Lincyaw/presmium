import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  example: 'Mathematical example', rule: 'g(S) = S ∪ {c}', x: 'x', y: 'y', a: '{a}', ab: '{a,b}',
  ac: '{a,c}', abc: '{a,b,c}', inputOrder: 'x ⊆ y', outputOrder: 'g(x) ⊆ g(y)',
  definition: 'x ⊑ y  ⇒  g(x) ⊑ g(y)', label: 'Order preserved',
}

export default gsapScene(ctx => {
  frame(ctx.root,
    text(80, 6, WORDS.example, 'df5-muted', TYPE.small, 'middle') + text(80, 15, WORDS.rule, 'df5-heavy', TYPE.lead, 'middle') +
    rect(66, 22, 28, 35, '', ROLE.sunk) +
    text(5, 35, WORDS.x, 'df5-first', TYPE.body) + text(5, 53, WORDS.y, 'df5-second', TYPE.body) +
    group('mo-input-order', text(28, 66, WORDS.inputOrder, 'df5-heavy', TYPE.lead, 'middle')) +
    group('mo-output-order', text(131, 66, WORDS.outputOrder, 'df5-ok', TYPE.body, 'middle')) +
    group('mo-definition', text(80, 74, WORDS.definition, 'df5-accent', TYPE.body, 'middle')) +
    arrow('M49 33H65', 65, 33, 'mo-in-a', ROLE.first, 'right') + arrow('M49 51H65', 65, 51, 'mo-in-b', ROLE.second, 'right') +
    arrow('M95 33H113', 113, 33, 'mo-out-a', ROLE.first, 'right') + arrow('M95 51H113', 113, 51, 'mo-out-b', ROLE.second, 'right') +
    chip(25, 29, WORDS.a, 'mo-x-token', ROLE.first) + chip(25, 47, WORDS.ab, 'mo-y-token', ROLE.second) +
    group('mo-preserved', text(132, 23, WORDS.label, 'df5-ok', TYPE.small, 'middle')))
  const { tl, q, T, hideAtStart, show, move, draw } = tools(ctx)
  hideAtStart('.mo-input-order,.mo-output-order,.mo-definition,.mo-preserved')
  show('.mo-input-order', 0, .25)
  draw('.mo-in-a', 1, .04); draw('.mo-in-b', 1, .07)
  move('.mo-x-token', 43, 0, 1, .20); move('.mo-y-token', 43, 0, 1, .52)
  // Both objects cross the same function; identity is retained in their row and border.
  tl.set(q('.mo-x-token text'), { textContent: WORDS.ac }, T(2, .06))
  tl.set(q('.mo-y-token text'), { textContent: WORDS.abc }, T(2, .06))
  draw('.mo-out-a', 2, .12); draw('.mo-out-b', 2, .14)
  move('.mo-x-token', 91, 0, 2, .26); move('.mo-y-token', 91, 0, 2, .54)
  show('.mo-preserved,.mo-output-order', 2, .82)
  show('.mo-definition', 3, .24)
  return tl
})
