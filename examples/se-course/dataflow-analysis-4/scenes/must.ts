import { gsapScene } from '@lincyaw/addon-motion/scene'
import { DIAMOND, diamond, factChip } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// The same diamond without the recomputation: the left path brings { }, the right path brings the fact, and the
// intersection keeps nothing. Then the source's x = 3 case: same value, but the assignment still kills.
const S = DIAMOND.slot, R = 122, J = DIAMOND.join
export default gsapScene(ctx => {
  frame(ctx.root, diamond('mu') +
    `<path class="mu-strike" d="M28.5 ${DIAMOND.line(1)}H66" fill="none" stroke="${ROLE.danger}" stroke-width=".6"/>` +
    factChip('mu-top', S.top.x, S.top.y) + factChip('mu-mid', S.mid.x, S.mid.y, '{ }', ROLE.danger) +
    factChip('mu-low', S.low.x, S.low.y, '{ }', ROLE.danger) + factChip('mu-right', S.right.x, S.right.y) +
    factChip('mu-meet', S.meet.x, S.meet.y, '{ }', ROLE.danger) +
    group('mu-cap', text(S.meet.x + 11, S.meet.y - 2, '∩', 'df-accent df-heavy', TYPE.lead, 'middle')) +
    group('mu-miss', `<rect x="${J.x - 1.2}" y="${J.y - 1.2}" width="${J.w + 2.4}" height="${J.h + 2.4}" rx="2.6" fill="none" stroke="${ROLE.danger}" stroke-width=".7"/>` +
      text(J.x + J.w + 4, J.y + 7, '✗', 'df-danger df-heavy', TYPE.lead)) +
    group('mu-formula', text(R, 10, 'IN[B] =', 'df-mono', TYPE.lead) + text(R, 18, '∩ OUT[P]', 'df-mono df-accent', TYPE.lead) +
      text(R, 25, 'P: predecessor of B', 'df-muted', TYPE.small) +
      text(R, 40, '{ } ∩ {e¹⁶*x}', 'df-mono', TYPE.body) + text(R, 47, '= { }', 'df-mono df-danger', TYPE.body)) +
    group('mu-tag', `<rect x="100" y="3" width="18" height="8" rx="1.6" fill="${ROLE.surface}" stroke="${ROLE.accent}" stroke-width=".6"/>` +
      text(109, 8.6, 'x = 3', 'df-mono df-accent', TYPE.body, 'middle')) +
    group('mu-three', `<text class="df-mono" x="30" y="${DIAMOND.line(0) + 1.4}" style="font-size:${TYPE.lead}px">x = <tspan class="df-accent df-heavy">3</tspan></text>`) +
    group('mu-same', text(R, 10, 'x stays 3', 'df-accent', TYPE.lead) + text(R, 18, 'same value', 'df-muted', TYPE.body) +
      text(R, 34, 'x = 3 still', 'df-danger', TYPE.lead) + text(R, 42, 'redefines x', 'df-muted', TYPE.body)) +
    group('mu-rule', text(R, 10, 'Truly', 'df-ok', TYPE.body) + text(R, 16, 'available', 'df-ok', TYPE.body) +
      text(R, 27, 'Reported', 'df-danger', TYPE.body) + text(R, 33, 'unavailable', 'df-danger', TYPE.body) +
      text(R, 47, 'must', 'df-accent df-heavy', TYPE.lead) + text(R, 54, '→ under-', 'df-accent', TYPE.lead) + text(R, 61, 'approximation', 'df-accent', TYPE.lead) +
      text(R, 70, 'safe', 'df-muted', TYPE.body)))
  const { tl, q, T, D, hideAtStart, show, hide, move } = tools(ctx)
  hideAtStart('.mu-low,.mu-meet,.mu-cap,.mu-miss,.mu-formula,.mu-tag,.mu-three,.mu-same,.mu-rule')
  const strike = q('.mu-strike'); ctx.gsap.set(strike, { drawSVG: '0%' })
  for (const s of q('.mu-low,.mu-right')) s.setAttribute('data-behind', '')
  // missing: the recomputation is gone, so the left path leaves its block with { }.
  tl.to(strike, { drawSVG: '100%', duration: D(0, .2), ease: 'power2.inOut' }, T(0, .08))
  tl.to(q('.mu-left-1'), { opacity: .45, duration: D(0, .1) }, T(0, .3))
  show('.mu-low', 0, .45, { y: -7 })
  // intersect: the meet rule first, then the two incoming sets meet; nothing survives.
  show('.mu-formula', 1, .02)
  move('.mu-low', S.meet.x - S.low.x, S.meet.y - S.low.y, 1, .18)
  move('.mu-right', S.meet.x - S.right.x, S.meet.y - S.right.y, 1, .4)
  tl.set(q('.mu-meet,.mu-cap'), { opacity: 1 }, T(1, .64)); tl.set(q('.mu-low,.mu-right'), { opacity: 0 }, T(1, .64))
  show('.mu-miss', 1, .72)
  // conservative: the source's x = 3 on top and on the left; the value is the same, the fact still dies.
  hide('.mu-formula', 2, 0)
  show('.mu-tag', 2, .08)
  hide('.mu-left-0', 2, .26); show('.mu-three', 2, .3)
  tl.to(q('.mu-mid rect'), { attr: { 'stroke-width': 1.1 }, duration: D(2, .08) }, T(2, .5))
  show('.mu-same', 2, .56)
  // rule: what the analysis reports against what is true.
  hide('.mu-same', 3, 0)
  show('.mu-rule', 3, .1)
  return tl
})
