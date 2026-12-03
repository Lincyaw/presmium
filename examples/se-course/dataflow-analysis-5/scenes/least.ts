import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  other: 'Arbitrary fixed point', fixed: 'x = f(x)', bottom: '⊥', first: 'f(⊥)', iterate: 'fⁱ(⊥)', limit: 'ℓ',
  base: '⊥ ⊑ x', induct: 'fⁱ(⊥) ⊑ x', step: 'fⁱ⁺¹(⊥) ⊑ f(x) = x', conclusion: 'ℓ ⊑ x', least: 'ℓ is the least fixed point',
  invariant: 'Every iterate stays below x',
}

export default gsapScene(ctx => {
  frame(ctx.root,
    text(104, 6, WORDS.other, 'df5-muted', TYPE.small, 'middle') +
    group('le-comparator', `<circle cx="104" cy="19" r="5.5" fill="${ROLE.surface}" stroke="${ROLE.compare}" stroke-width=".7"/>` + text(104, 20.5, 'x', 'df5-compare', TYPE.body, 'middle') + text(123, 20.5, WORDS.fixed, 'df5-compare', TYPE.body)) +
    group('le-ladder', `<path d="M42 64V20H97" fill="none" stroke="${ROLE.line}" stroke-width=".45"/>` +
      [64, 49, 34].map((y, i) => `<path d="M38 ${y}H46" fill="none" stroke="${ROLE.line}" stroke-width=".45"/>` + text(7, y + 1.5, [WORDS.bottom, WORDS.first, WORDS.iterate][i]!, 'df5-muted', TYPE.small)).join('')) +
    group('le-current', `<circle cx="42" cy="64" r="3.4" fill="${ROLE.surface}" stroke="${ROLE.accent}" stroke-width=".9"/>`) +
    group('le-base', text(66, 40, WORDS.base, '', TYPE.lead)) +
    group('le-induction', text(66, 40, WORDS.induct, '', TYPE.lead) + text(66, 51, WORDS.step, 'df5-accent', TYPE.body)) +
    group('le-limit', text(66, 40, WORDS.conclusion, 'df5-heavy', TYPE.big) + text(46, 35.5, WORDS.limit, 'df5-accent', TYPE.body)) +
    group('le-invariant', text(80, 65, WORDS.invariant, 'df5-muted', TYPE.small, 'middle')) +
    group('le-least', text(80, 74, WORDS.least, 'df5-ok', TYPE.lead, 'middle')))
  const { tl, hideAtStart, show, hide, move } = tools(ctx)
  hideAtStart('.le-ladder,.le-current,.le-base,.le-induction,.le-limit,.le-invariant,.le-least')
  show('.le-ladder,.le-current', 1, .06); show('.le-base', 1, .38)
  hide('.le-base', 2, .01)
  move('.le-current', 0, -15, 2, .15)
  show('.le-induction,.le-invariant', 2, .46)
  // The comparator's x=f(x) never moves; only the current iterate advances.
  hide('.le-induction', 3, .01)
  move('.le-current', 0, -30, 3, .22)
  show('.le-limit', 3, .57)
  show('.le-least', 4, .24)
  return tl
})
