import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  other: 'Arbitrary fixed point', fixed: 'x = f(x)', top: '⊤', first: 'f(⊤)', iterate: 'fⁱ(⊤)', limit: 'u',
  start: 'x ⊑ ⊤', chain: 'f(⊤) ⊑ ⊤', descending: 'Descending iterates', bound: 'x = fⁱ(x) ⊑ fⁱ(⊤)',
  conclusion: 'x ⊑ u', greatest: 'u is the greatest fixed point', finite: 'Finite L: the chain stabilizes',
}

export default gsapScene(ctx => {
  frame(ctx.root,
    text(104, 73, WORDS.other, 'df5-muted', TYPE.small, 'middle') +
    group('gr-comparator', `<circle cx="104" cy="60" r="5.5" fill="${ROLE.surface}" stroke="${ROLE.compare}" stroke-width=".7"/>` + text(104, 61.5, 'x', 'df5-compare', TYPE.body, 'middle') + text(123, 61.5, WORDS.fixed, 'df5-compare', TYPE.body)) +
    `<path d="M42 12V60H97" fill="none" stroke="${ROLE.line}" stroke-width=".45"/>` +
    [12, 27, 42].map((y, i) => `<path d="M38 ${y}H46" fill="none" stroke="${ROLE.line}" stroke-width=".45"/>` + text(7, y + 1.5, [WORDS.top, WORDS.first, WORDS.iterate][i]!, 'df5-muted', TYPE.small)).join('') +
    group('gr-current', `<circle cx="42" cy="12" r="3.4" fill="${ROLE.surface}" stroke="${ROLE.accent}" stroke-width=".9"/>`) +
    group('gr-start', text(66, 17, WORDS.start, '', TYPE.lead)) +
    group('gr-descend', text(66, 17, WORDS.chain, 'df5-accent', TYPE.lead) + text(66, 27, WORDS.descending, 'df5-muted', TYPE.small)) +
    group('gr-bound', text(66, 38, WORDS.bound, 'df5-compare', TYPE.body)) +
    group('gr-end', text(66, 17, WORDS.conclusion, 'df5-heavy', TYPE.big) + text(47, 43.5, WORDS.limit, 'df5-accent', TYPE.body) +
      text(66, 29, WORDS.greatest, 'df5-ok', TYPE.body) + text(66, 41, WORDS.finite, 'df5-muted', TYPE.small)))
  const { tl, hideAtStart, show, hide, move } = tools(ctx)
  hideAtStart('.gr-descend,.gr-bound,.gr-end')
  hide('.gr-start', 1, .01); move('.gr-current', 0, 15, 1, .17); show('.gr-descend', 1, .48)
  show('.gr-bound', 2, .18)
  hide('.gr-descend,.gr-bound', 3, .01); move('.gr-current', 0, 30, 3, .20); show('.gr-end', 3, .57)
  return tl
})
