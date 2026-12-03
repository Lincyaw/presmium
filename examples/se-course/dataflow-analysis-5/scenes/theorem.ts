import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  finite: 'Finite complete lattice L', monotone: 'Monotone f : L → L', bottom: 'Start at ⊥', least: 'Least fixed point ℓ',
  top: 'Start at ⊤', greatest: 'Greatest fixed point u', lower: 'f(ℓ) = ℓ', upper: 'f(u) = u',
  comparison: 'ℓ ⊑ x ⊑ u', every: 'for every fixed point x', order: 'Order chains',
}
const token = (cls: string, x: number, y: number, s: string, role: string) => group(cls,
  `<circle cx="${x}" cy="${y}" r="5" fill="${ROLE.surface}" stroke="${role}" stroke-width=".7"/>` + text(x, y + 1.5, s, '', TYPE.body, 'middle'))

export default gsapScene(ctx => {
  frame(ctx.root,
    text(7, 12, WORDS.finite, 'df5-heavy', TYPE.lead) + text(7, 23, WORDS.monotone, '', TYPE.lead) +
    group('th-bottom-words', text(7, 39, WORDS.bottom, 'df5-muted', TYPE.body) + text(7, 48, WORDS.least, 'df5-accent', TYPE.lead)) +
    group('th-top-words', text(7, 59, WORDS.top, 'df5-muted', TYPE.body) + text(7, 68, WORDS.greatest, 'df5-compare', TYPE.lead)) +
    group('th-rails', `<path d="M106 12V65M145 12V65" stroke="${ROLE.line}" stroke-width=".4"/>` + text(125, 5, WORDS.order, 'df5-muted', TYPE.small, 'middle')) +
    token('th-bottom-token', 106, 65, '⊥', ROLE.accent) + token('th-top-token', 145, 12, '⊤', ROLE.compare) +
    arrow('M106 58V42', 106, 42, 'th-rise', ROLE.accent, 'up') + arrow('M145 19V25', 145, 25, 'th-fall', ROLE.compare) +
    group('th-least-equation', text(106, 49, WORDS.lower, 'df5-accent', TYPE.small, 'middle')) +
    group('th-greatest-equation', text(145, 43, WORDS.upper, 'df5-compare', TYPE.small, 'middle')) +
    group('th-compare', text(125, 61, WORDS.comparison, 'df5-heavy', TYPE.body, 'middle') + text(125, 72, WORDS.every, 'df5-muted', TYPE.small, 'middle')))
  const { tl, q, T, hideAtStart, show, move, draw } = tools(ctx)
  hideAtStart('.th-bottom-words,.th-top-words,.th-rails,.th-bottom-token,.th-top-token,.th-least-equation,.th-greatest-equation,.th-compare')
  show('.th-rails,.th-bottom-words,.th-bottom-token', 1, .04)
  draw('.th-rise', 1, .25); move('.th-bottom-token', 0, -30, 1, .47)
  tl.set(q('.th-bottom-token text'), { textContent: 'ℓ' }, T(1, .73))
  show('.th-least-equation', 1, .78)
  show('.th-top-words,.th-top-token', 2, .05)
  draw('.th-fall', 2, .24); move('.th-top-token', 0, 17, 2, .45)
  tl.set(q('.th-top-token text'), { textContent: 'u' }, T(2, .72))
  show('.th-greatest-equation', 2, .79)
  show('.th-compare', 3, .30)
  return tl
})
