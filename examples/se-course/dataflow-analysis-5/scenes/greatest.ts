import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// Page `greatest`: the dual proof. Iterates from ⊤ descend and stay above an arbitrary fixed point x (a fixed floor).
const AX = 128, FLOOR = 66
const RUNGS = [{ y: 9, s: '⊤' }, { y: 22, s: 'f(⊤)' }, { y: 35, s: 'f²(⊤)' }, { y: 55, s: 'Y = fᵏ(⊤)' }]
const proof = (cls: string, y: number, f: string, why: string, fcls = 'df5-heavy') => group(cls, text(7, y, f, fcls, TYPE.lead) + text(98, y, why, 'df5-muted', TYPE.body, 'end'))

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 98, 70) +
    proof('gr-1', 11, 'x ⊑ ⊤,   f(⊤) ⊑ ⊤', 'definition of ⊤') +
    proof('gr-2', 23, '⊤ ⊒ f(⊤) ⊒ f²(⊤) ⊒ …', 'f monotone', 'df5-accent df5-heavy') +
    proof('gr-3', 35, 'Y = fᵏ(⊤) = fᵏ⁺¹(⊤)', 'L finite') +
    group('gr-4', text(7, 47, 'x = f(x) ⊑ fⁱ(⊤)  ⟹  x ⊑ fⁱ⁺¹(⊤)', '', TYPE.lead)) +
    proof('gr-5', 57, 'x ⊑ Y', 'induction') +
    group('gr-6', text(7, 68, 'x arbitrary:  Y is the greatest fixed point', 'df5-ok df5-heavy', TYPE.body)) +
    `<path d="M${AX} 6V61" stroke="${ROLE.line}" stroke-width=".45"/>` +
    group('gr-floor', `<path d="M106 ${FLOOR}H157" stroke="${ROLE.compare}" stroke-width=".7" stroke-dasharray="1.6 1"/>` + text(157, FLOOR + 5, 'x = f(x)', 'df5-compare df5-heavy', TYPE.body, 'end')) +
    RUNGS.map((r, i) => group(`gr-r gr-r-${i}`, `<path d="M${AX - 3} ${r.y}H${AX + 3}" stroke="${ROLE.line}" stroke-width=".45"/>` + text(AX - 6, r.y + 1.3, r.s, '', TYPE.body, 'end'))).join('') +
    group('gr-dots', text(AX - 6, 46, '⋮', 'df5-muted', TYPE.lead, 'end')) +
    group('gr-tok', `<circle cx="${AX}" cy="${RUNGS[0]!.y}" r="2.4" fill="${ROLE.accentSoft}" stroke="${ROLE.accent}" stroke-width=".8"/>` +
      text(AX + 5, RUNGS[0]!.y + 1.3, '⊒ x', 'df5-compare df5-heavy', TYPE.body)) +
    group('gr-greatest', text(AX + 5, RUNGS[3]!.y - 5, 'greatest', 'df5-ok df5-heavy', TYPE.body)),
  )
  const { tl, hideAtStart, show, move } = tools(ctx)
  hideAtStart('.gr-2,.gr-3,.gr-4,.gr-5,.gr-6,.gr-r-1,.gr-r-2,.gr-r-3,.gr-dots,.gr-greatest')
  const to = (i: number, k: number, f: number) => move('.gr-tok', 0, RUNGS[i]!.y - RUNGS[0]!.y, k, f)
  // top: start at ⊤, above the fixed point x
  // descend: monotone iterates descend; finiteness stops them
  show('.gr-r-1', 1, .05); to(1, 1, .12); show('.gr-r-2', 1, .3); to(2, 1, .35); show('.gr-2', 1, .55)
  show('.gr-dots,.gr-r-3', 1, .7); to(3, 1, .72); show('.gr-3', 1, .88)
  // bound: x stays below every iterate
  show('.gr-4', 2, .15)
  // greatest
  show('.gr-5', 3, .05); show('.gr-greatest', 3, .3); show('.gr-6', 3, .5)
  return tl
})
