import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// Page `least`: every iterate from ⊥ stays below an arbitrary fixed point x, so the reached X is the least.
// Right: the ascending ladder under a fixed ceiling x; the iterate carries its "⊑ x" with it.
const AX = 128, CEIL = 10
const RUNGS = [{ y: 67, s: '⊥' }, { y: 54, s: 'f(⊥)' }, { y: 41, s: 'f²(⊥)' }, { y: 21, s: 'X = fᵏ(⊥)' }]
const proof = (cls: string, y: number, f: string, why: string, fcls = 'df5-heavy') => group(cls, text(7, y, f, fcls, TYPE.lead) + text(98, y, why, 'df5-muted', TYPE.body, 'end'))

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 98, 70) +
    proof('le-1', 11, 'x = f(x)', 'another fixed point', 'df5-compare df5-heavy') +
    proof('le-2', 22, '⊥ ⊑ x', 'definition of ⊥') +
    proof('le-3', 33, 'f(⊥) ⊑ f(x) = x', 'f monotone') +
    group('le-3b', text(7, 43, 'fⁱ(⊥) ⊑ x  ⟹  fⁱ⁺¹(⊥) ⊑ f(x) = x', '', TYPE.lead)) +
    proof('le-4', 55, 'X = fᵏ(⊥) ⊑ x', 'induction') +
    group('le-5', text(7, 67, 'x arbitrary:  X is the least fixed point', 'df5-ok df5-heavy', TYPE.body)) +
    group('le-ceil', `<path d="M106 ${CEIL}H157" stroke="${ROLE.compare}" stroke-width=".7" stroke-dasharray="1.6 1"/>` + text(157, CEIL - 2, 'x = f(x)', 'df5-compare df5-heavy', TYPE.body, 'end')) +
    `<path d="M${AX} 70V15" stroke="${ROLE.line}" stroke-width=".45"/>` +
    RUNGS.map((r, i) => group(`le-r le-r-${i}`, `<path d="M${AX - 3} ${r.y}H${AX + 3}" stroke="${ROLE.line}" stroke-width=".45"/>` + text(AX - 6, r.y + 1.3, r.s, '', TYPE.body, 'end'))).join('') +
    group('le-dots', text(AX - 6, 31.5, '⋮', 'df5-muted', TYPE.lead, 'end')) +
    group('le-tok', `<circle cx="${AX}" cy="${RUNGS[0]!.y}" r="2.4" fill="${ROLE.accentSoft}" stroke="${ROLE.accent}" stroke-width=".8"/>` +
      text(AX + 5, RUNGS[0]!.y + 1.3, '⊑ x', 'df5-compare df5-heavy', TYPE.body)) +
    group('le-least', text(AX + 5, RUNGS[3]!.y + 8, 'least', 'df5-ok df5-heavy', TYPE.body)),
  )
  const { tl, hideAtStart, show, move } = tools(ctx)
  hideAtStart('.le-2,.le-3,.le-3b,.le-4,.le-5,.le-r-1,.le-r-2,.le-r-3,.le-dots,.le-tok,.le-least')
  const to = (i: number, k: number, f: number) => move('.le-tok', 0, RUNGS[i]!.y - RUNGS[0]!.y, k, f)
  // other: an arbitrary fixed point x, held fixed above
  // base: ⊥ is below x
  show('.le-tok', 1, .1); show('.le-2', 1, .45)
  // induction: one rung at a time, each still below x
  show('.le-r-1', 2, .05); to(1, 2, .12); show('.le-3', 2, .35); show('.le-r-2', 2, .5); to(2, 2, .55); show('.le-3b', 2, .78)
  // limit: the reached value is below x too
  show('.le-dots,.le-r-3', 3, .05); to(3, 3, .2); show('.le-4', 3, .6)
  // least
  show('.le-least', 4, .15); show('.le-5', 4, .4)
  return tl
})
