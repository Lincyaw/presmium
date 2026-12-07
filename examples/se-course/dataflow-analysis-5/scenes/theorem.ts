import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, node, ROLE, text, tools, TYPE } from './kit.ts'

// Page `theorem`: the fixed-point theorem. Left: its statement; right: a schematic order axis from ⊥ to ⊤ with the
// fixed points in between, an ascending run from ⊥ and a descending run from ⊤. Heights show order only.
const AX = 122, YB = 69, YT = 7
const FP = [{ y: 48, s: 'least fixed point' }, { y: 38, s: 'fixed point' }, { y: 28, s: 'greatest fixed point' }]
const up = [YB, 62, 55], down = [YT, 14, 21]

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 81, 70) +
    group('th-a', text(7, 11, 'complete lattice (L, ⊑)', 'df5-heavy', TYPE.body) + text(7, 18.5, '(1) f : L → L monotone', '', TYPE.body) + text(7, 25, '(2) L finite', '', TYPE.body)) +
    group('th-l', text(7, 36, 'least fixed point:', 'df5-accent df5-heavy', TYPE.body) + text(7, 43, 'f(⊥), f(f(⊥)), …, fᵏ(⊥)', '', TYPE.body)) +
    group('th-g', text(7, 53, 'greatest fixed point:', 'df5-compare df5-heavy', TYPE.body) + text(7, 60, 'f(⊤), f(f(⊤)), …, fᵏ(⊤)', '', TYPE.body)) +
    group('th-c', text(7, 69.5, 'both: until a fixed point is reached', 'df5-muted', TYPE.body)) +
    group('th-axis', `<path d="M${AX} ${YB}V${YT}" stroke="${ROLE.line}" stroke-width=".45"/>` +
      node(AX, YB, '⊥', '', { w: 10, h: 7, size: TYPE.lead }) + node(AX, YT, '⊤', '', { w: 10, h: 7, size: TYPE.lead }) +
      FP.map((f, i) => `<circle class="th-fp th-fp-${i}" cx="${AX}" cy="${f.y}" r="1.8" fill="${ROLE.surface}" stroke="${ROLE.ok}" stroke-width=".6"/>`).join('') +
      text(AX + 4, FP[1]!.y + 1.2, 'fixed point', 'df5-ok', TYPE.small)) +
    group('th-up', up.map((y, i) => `<circle cx="${AX - 8}" cy="${y - (i ? 0 : 3.5)}" r="1.1" fill="${ROLE.accent}"/>`).join('') +
      line(AX - 8, YB - 5, AX - 8, FP[0]!.y + 2.5, '', ROLE.accent, .55) + text(AX - 11, 63, 'f(⊥)', 'df5-accent', TYPE.small, 'end') + text(AX - 11, 56, 'f²(⊥)', 'df5-accent', TYPE.small, 'end')) +
    group('th-lfp', `<circle cx="${AX}" cy="${FP[0]!.y}" r="2.2" fill="${ROLE.accentSoft}" stroke="${ROLE.accent}" stroke-width=".8"/>` + text(AX - 11, FP[0]!.y + 1.2, 'least', 'df5-accent df5-heavy', TYPE.body, 'end')) +
    group('th-down', down.map((y, i) => `<circle cx="${AX + 8}" cy="${y + (i ? 0 : 3.5)}" r="1.1" fill="${ROLE.compare}"/>`).join('') +
      line(AX + 8, YT + 5, AX + 8, FP[2]!.y - 2.5, '', ROLE.compare, .55) + text(AX + 11, 15, 'f(⊤)', 'df5-compare', TYPE.small) + text(AX + 11, 22, 'f²(⊤)', 'df5-compare', TYPE.small)) +
    group('th-gfp', `<circle cx="${AX}" cy="${FP[2]!.y}" r="2.2" fill="${ROLE.compareSoft}" stroke="${ROLE.compare}" stroke-width=".8"/>` + text(AX + 11, FP[2]!.y + 1.2, 'greatest', 'df5-compare df5-heavy', TYPE.body)) +
    group('th-may', text(AX - 11, 39.2, 'may differ', 'df5-heavy', TYPE.body, 'end') +
      `<path d="M${AX - 3.5} ${FP[0]!.y - 1}V${FP[2]!.y + 1}" stroke="${ROLE.ink}" stroke-width=".4"/>`),
  )
  const { tl, hideAtStart, show } = tools(ctx)
  hideAtStart('.th-l,.th-g,.th-c,.th-up,.th-lfp,.th-down,.th-gfp,.th-may')
  // assumptions: statement and the lattice from ⊥ to ⊤ with its fixed points
  show('.th-axis', 0, .4)
  // bottom: iterate upward from ⊥
  show('.th-l', 1, .05); show('.th-up', 1, .25); show('.th-lfp', 1, .6)
  // top: iterate downward from ⊤
  show('.th-g', 2, .05); show('.th-down', 2, .25); show('.th-gfp', 2, .6)
  // compare: two extrema, possibly different
  show('.th-may', 3, .15); show('.th-c', 3, .45)
  return tl
})
