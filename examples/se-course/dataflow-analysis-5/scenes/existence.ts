import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, pathArrow, ROLE, text, tools, TYPE } from './kit.ts'

// Page `existence`: proof that iterating from ⊥ reaches a fixed point. Left: the proof lines; right: the ascending chain.
const AX = 132
const RUNGS = [{ y: 67, s: '⊥' }, { y: 54, s: 'f(⊥)' }, { y: 41, s: 'f²(⊥)' }, { y: 15, s: 'fᵏ(⊥)' }]
const proof = (cls: string, y: number, f: string, why: string, fcls = '') => group(cls, text(7, y, f, fcls || 'df5-heavy', TYPE.lead) + text(98, y, why, 'df5-muted', TYPE.body, 'end'))

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 98, 70) +
    proof('ex-1', 12, '⊥ ⊑ f(⊥)', 'definition of ⊥') +
    proof('ex-2', 24, 'f(⊥) ⊑ f(f(⊥)) = f²(⊥)', 'f monotone') +
    proof('ex-3', 36, '⊥ ⊑ f(⊥) ⊑ f²(⊥) ⊑ … ⊑ fⁱ(⊥)', '', 'df5-accent df5-heavy') + group('ex-3b', text(98, 42.5, 'ascending chain', 'df5-muted', TYPE.body, 'end')) +
    proof('ex-4', 54, 'X = fᵏ(⊥) = fᵏ⁺¹(⊥)', 'L finite') +
    proof('ex-5', 67, 'f(X) = X:  a fixed point exists', '', 'df5-ok df5-heavy') +
    `<path d="M${AX} 70V10" stroke="${ROLE.line}" stroke-width=".45"/>` +
    RUNGS.map((r, i) => group(`ex-r ex-r-${i}`, `<path d="M${AX - 3} ${r.y}H${AX + 3}" stroke="${ROLE.line}" stroke-width=".45"/>` + text(AX - 6, r.y + 1.3, r.s, '', TYPE.body, 'end'))).join('') +
    group('ex-dots', text(AX - 6, 29.5, '⋮', 'df5-muted', TYPE.lead, 'end')) +
    line(AX + 5, 64, AX + 5, 57, 'ex-s-0', ROLE.accent, .55) + line(AX + 5, 51, AX + 5, 44, 'ex-s-1', ROLE.accent, .55) + line(AX + 5, 38, AX + 5, 18, 'ex-s-2', ROLE.accent, .55) +
    group('ex-tok', `<circle cx="${AX}" cy="${RUNGS[0]!.y}" r="2.4" fill="${ROLE.accentSoft}" stroke="${ROLE.accent}" stroke-width=".8"/>`) +
    pathArrow(`M${AX + 3} 13C${AX + 14} 7 ${AX + 14} 23 ${AX + 3.4} 17`, AX + 5, 18, AX + 3.2, 16.8, 'ex-loop', ROLE.ok, .6) +
    group('ex-f', text(AX + 13, 16.3, 'f', 'df5-ok df5-heavy', TYPE.lead)),
  )
  const { tl, hideAtStart, show, move, draw } = tools(ctx)
  hideAtStart('.ex-2,.ex-3,.ex-3b,.ex-4,.ex-5,.ex-r-1,.ex-r-2,.ex-r-3,.ex-dots,.ex-f')
  // base: ⊥ is below its image
  show('.ex-r-1', 0, .3); draw('.ex-s-0', 0, .45)
  // lift: monotonicity carries the comparison one rung up
  show('.ex-2', 1, .05); move('.ex-tok', 0, RUNGS[1]!.y - RUNGS[0]!.y, 1, .3); show('.ex-r-2', 1, .55); draw('.ex-s-1', 1, .65)
  // chain: repeating gives an ascending chain
  show('.ex-3', 2, .05); show('.ex-3b', 2, .15); move('.ex-tok', 0, RUNGS[2]!.y - RUNGS[0]!.y, 2, .3); show('.ex-dots', 2, .55)
  // stop: a finite lattice forces equal neighbours
  show('.ex-r-3', 3, .05); draw('.ex-s-2', 3, .15); move('.ex-tok', 0, RUNGS[3]!.y - RUNGS[0]!.y, 3, .35); show('.ex-4', 3, .7)
  // fixed: the repeated value maps to itself
  draw('.ex-loop', 4, .1); show('.ex-f', 4, .3); show('.ex-5', 4, .5)
  return tl
})
