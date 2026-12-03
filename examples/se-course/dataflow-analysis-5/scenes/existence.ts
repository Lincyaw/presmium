import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  base: '⊥ ⊑ f(⊥)', why: '⊥ is least', lift: 'f(⊥) ⊑ f²(⊥)', monotone: 'Apply monotonicity',
  chain: '⊥ ⊑ f(⊥) ⊑ f²(⊥) ⊑ ⋯', finite: 'Finite L: adjacent iterates become equal',
  equality: 'fᵏ(⊥) = fᵏ⁺¹(⊥)', fixed: 'X = f(X)', x0: 'X₀', x1: 'X₁', x2: 'X₂', xk: 'Xₖ',
}

export default gsapScene(ctx => {
  frame(ctx.root,
    group('ex-base', text(7, 12, WORDS.base, 'df5-heavy', TYPE.lead) + text(65, 12, WORDS.why, 'df5-muted', TYPE.small)) +
    group('ex-lift', text(7, 25, WORDS.lift, '', TYPE.lead) + text(65, 25, WORDS.monotone, 'df5-muted', TYPE.small)) +
    group('ex-chain', text(7, 39, WORDS.chain, 'df5-accent', TYPE.lead)) +
    group('ex-finite', text(7, 51, WORDS.finite, 'df5-muted', TYPE.small) + text(7, 61, WORDS.equality, 'df5-heavy', TYPE.lead)) +
    group('ex-fixed', text(67, 73, WORDS.fixed, 'df5-ok', TYPE.big, 'middle')) +
    `<path d="M139 65V12" stroke="${ROLE.line}" stroke-width=".45"/>` +
    [65, 48, 31, 14].map((y, i) => `<path d="M134 ${y}H144" stroke="${ROLE.line}" stroke-width=".45"/>` + text(124, y + 1.5, [WORDS.x0, WORDS.x1, WORDS.x2, WORDS.xk][i]!, 'df5-muted', TYPE.small, 'end')).join('') +
    group('ex-current', `<circle cx="139" cy="65" r="3.1" fill="${ROLE.surface}" stroke="${ROLE.accent}" stroke-width=".9"/>`) +
    arrow('M148 14C157 14 157 25 148 25', 148, 25, 'ex-same', ROLE.ok, 'down'))
  const { tl, hideAtStart, show, move, draw } = tools(ctx)
  hideAtStart('.ex-lift,.ex-chain,.ex-finite,.ex-fixed')
  show('.ex-lift', 1, .18); move('.ex-current', 0, -17, 1, .41)
  show('.ex-chain', 2, .08); move('.ex-current', 0, -34, 2, .27); move('.ex-current', 0, -51, 2, .61)
  show('.ex-finite', 3, .15); draw('.ex-same', 3, .51)
  show('.ex-fixed', 4, .20)
  return tl
})
