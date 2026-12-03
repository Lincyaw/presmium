import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  tuple: 'X = (OUT[n₁], …, OUT[nₖ])', domain: 'X ∈ Lᵏ', update: 'F', next: 'F(X)',
  operations: 'Merge + transfer', finite: 'Finite product lattice', monotone: 'Monotone update F', verify: 'Verify both for the chosen analysis',
  condition: 'When both conditions hold', bottom: '⊥ → least fixed point', top: '⊤ → greatest fixed point',
}

export default gsapScene(ctx => {
  frame(ctx.root,
    rect(4, 12, 51, 20) + text(29.5, 7, WORDS.tuple, '', TYPE.small, 'middle') + text(29.5, 38, WORDS.domain, 'df5-accent', TYPE.body, 'middle') +
    group('br5-function', rect(70, 12, 21, 20) + text(80.5, 7, WORDS.update, 'df5-heavy', TYPE.lead, 'middle') + text(80.5, 38, WORDS.operations, 'df5-muted', TYPE.small, 'middle')) +
    group('br5-next', rect(115, 12, 41, 20)) +
    arrow('M56 22H69', 69, 22, 'br5-in', ROLE.accent, 'right') + arrow('M92 22H114', 114, 22, 'br5-out', ROLE.accent, 'right') +
    chip(18, 17.5, 'X', 'br5-current', ROLE.accent) +
    group('br5-finite', rect(6, 46, 67, 12) + text(39.5, 53.5, WORDS.finite, '', TYPE.body, 'middle')) +
    group('br5-monotone', rect(86, 46, 68, 12) + text(120, 53.5, WORDS.monotone, '', TYPE.body, 'middle')) +
    group('br5-verify', text(80, 69, WORDS.verify, 'df5-muted', TYPE.small, 'middle')) +
    group('br5-answer', text(80, 63, WORDS.condition, 'df5-muted', TYPE.small, 'middle') + text(8, 73, WORDS.bottom, 'df5-accent', TYPE.body) + text(91, 73, WORDS.top, 'df5-compare', TYPE.body)))
  const { tl, q, T, hideAtStart, show, hide, move, draw } = tools(ctx)
  hideAtStart('.br5-function,.br5-next,.br5-current,.br5-finite,.br5-monotone,.br5-verify,.br5-answer')
  show('.br5-function,.br5-next', 1, .02); show('.br5-current', 1, .06)
  draw('.br5-in', 1, .22); move('.br5-current', 51, 0, 1, .39)
  tl.set(q('.br5-current text'), { textContent: WORDS.next }, T(1, .64))
  draw('.br5-out', 1, .62); move('.br5-current', 106, 0, 1, .74)
  show('.br5-finite', 2, .31); show('.br5-monotone', 2, .58); show('.br5-verify', 2, .82)
  hide('.br5-verify', 3, .01); show('.br5-answer', 3, .25)
  return tl
})
