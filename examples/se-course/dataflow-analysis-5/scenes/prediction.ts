import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, ring } from './lattice.ts'

const WORDS = {
  example: 'Mathematical example', rule: 'g(S) = S ∪ {c}', question: 'Start at ∅. Where do we stop?',
  first: 'g(∅) = {c}', stable: 'g({c}) = {c}', least: 'Least: {c}', greatest: 'Greatest: {a,b,c}',
  top: 'g({a,b,c}) = {a,b,c}',
}

export default gsapScene(ctx => {
  frame(ctx.root,
    lattice('pr-ps') + text(6, 8, WORDS.example, 'df5-muted', TYPE.small) + text(6, 19, WORDS.rule, 'df5-heavy', TYPE.lead) +
    group('pr-question', text(6, 34, WORDS.question, '', TYPE.small)) +
    group('pr-first', text(6, 35, WORDS.first, 'df5-accent', TYPE.lead)) +
    group('pr-stable', text(6, 46, WORDS.stable, 'df5-ok', TYPE.lead)) +
    group('pr-least', text(6, 58, WORDS.least, 'df5-accent', TYPE.body)) +
    group('pr-greatest', text(6, 68, WORDS.greatest, 'df5-compare', TYPE.body)) +
    group('pr-top-eq', text(116, 74, WORDS.top, 'df5-compare', TYPE.small, 'middle')) +
    ring(7, 'pr-top-ring', ROLE.compare) +
    group('pr-loop', `<path d="M151 44C159 37 159 58 151 52" stroke="${ROLE.ok}" stroke-width=".65" fill="none"/>`) +
    ring(0, 'pr-current', ROLE.accent))
  const { tl, hideAtStart, show, hide, move } = tools(ctx)
  hideAtStart('.pr-first,.pr-stable,.pr-least,.pr-greatest,.pr-top-eq,.pr-top-ring,.pr-loop')
  hide('.pr-question', 1, .01)
  move('.pr-current', 28, -18, 1, .20)
  show('.pr-first', 1, .61)
  show('.pr-loop', 2, .19); show('.pr-stable,.pr-least', 2, .52)
  show('.pr-top-ring', 3, .12); show('.pr-top-eq', 3, .40); show('.pr-greatest', 3, .68)
  return tl
})
