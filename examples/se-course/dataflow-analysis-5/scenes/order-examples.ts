import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, cross, frame, group, halo, line, node, pathArrow, ROLE, text, tick, tools, TYPE } from './kit.ts'

// Page `order-examples`: is (S, ⊑) a poset? Integers with ≤ (yes), with < (no), words with substring (yes, and partial).
const RULES = ['(1) Reflexivity', '(2) Antisymmetry', '(3) Transitivity']
const RY = [27, 39, 51]
const table = (cls: string, set: string, rel: string, evidence: string[]) => group(cls,
  text(7, 12, 'S =', 'df5-muted', TYPE.body) + text(14, 12, set, 'df5-heavy', TYPE.body) +
  text(7, 19, '⊑ =', 'df5-muted', TYPE.body) + text(14, 19, rel, 'df5-heavy df5-accent', TYPE.body) +
  RULES.map((r, i) => text(12, RY[i]!, r, '', TYPE.body) + text(45, RY[i]!, evidence[i] ?? '', 'df5-muted', TYPE.body)).join(''))
const ticks = (cls: string) => RY.map((y, i) => tick(7.5, y - 1.2, `${cls} ${cls}-${i}`)).join('')
// Word diagram from the original example: an element is below another when it is a substring of it.
const W = { singing: [124.5, 12], pin: [101, 38], sin: [117, 38], sing: [133, 38], gin: [148.5, 38], in: [124.5, 63] } as Record<string, [number, number]>
const WE = [['singing', 'sin'], ['singing', 'sing'], ['singing', 'gin'], ['pin', 'in'], ['sin', 'in'], ['sing', 'in'], ['gin', 'in']]

export default gsapScene(ctx => {
  frame(ctx.root,
    card(3, 3, 86, 70) +
    table('oe-t-int', 'integers', '≤ (less than or equal)', ['1 ≤ 1, 2 ≤ 2', 'x ≤ y ∧ y ≤ x ⟹ x = y', '1 ≤ 2 ∧ 2 ≤ 3 ⟹ 1 ≤ 3']) + ticks('oe-tk-int') +
    table('oe-t-lt', 'integers', '< (less than)', ['1 < 1 ?']) + group('oe-x-lt', cross(7.5, RY[0]! - 1.2)) +
    group('oe-x-note', text(12, 64, 'not a partial order', 'df5-danger df5-heavy', TYPE.body)) +
    table('oe-t-word', 'English words', 'substring', ['in ⊑ in', '', 'in ⊑ sin ⊑ singing']) + ticks('oe-tk-word') +
    // integers on a line
    group('oe-line', `<path d="M94 42H154" stroke="${ROLE.line}" stroke-width=".45"/>` +
      [[106, '1'], [124, '2'], [142, '3']].map(([x, s]) => `<circle cx="${x}" cy="42" r=".9" fill="${ROLE.ink}"/>` + text(x as number, 50, s as string, '', TYPE.lead, 'middle')).join('') +
      text(97, 50, '…', 'df5-muted', TYPE.lead, 'middle') + text(152, 50, '…', 'df5-muted', TYPE.lead, 'middle')) +
    pathArrow('M107 38C111 30 119 30 123 38', 121.5, 35.6, 123, 38, 'oe-le-a', ROLE.accent, .55) +
    pathArrow('M125 38C129 30 137 30 141 38', 139.5, 35.6, 141, 38, 'oe-le-b', ROLE.accent, .55) +
    group('oe-le-label', text(124, 27, '≤', 'df5-accent df5-heavy', TYPE.lead, 'middle')) +
    pathArrow('M104 39.5C99 30 113 30 107.8 39.4', 108.6, 37.8, 107.8, 39.5, 'oe-lt-loop', ROLE.danger, .55) +
    group('oe-lt-mark', cross(106, 27.5, '', 1.2) + text(106, 21, '1 < 1', 'df5-danger df5-heavy', TYPE.body, 'middle')) +
    // words
    group('oe-words', card(92, 3, 65, 70) + WE.map(([u, v]) => `<path d="M${W[u]![0]} ${W[u]![1] + 4}L${W[v]![0]} ${W[v]![1] - 4}" stroke="${ROLE.line}" stroke-width=".4" fill="none"/>`).join('') +
      halo(W.pin![0], W.pin![1], 'oe-h-pin', ROLE.warn, 14, 8) + halo(W.sin![0], W.sin![1], 'oe-h-sin', ROLE.warn, 14, 8) +
      Object.entries(W).map(([s, [x, y]]) => text(x, y + 1.3, s, '', TYPE.body, 'middle')).join('')) +
    group('oe-incomparable', text(7, 61, 'pin ⋢ sin,  sin ⋢ pin', 'df5-warn df5-heavy', TYPE.body) +
      text(7, 68.5, 'partial: some pairs incomparable', 'df5-muted', TYPE.body)),
  )
  const { tl, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.oe-tk-int,.oe-t-lt,.oe-x-lt,.oe-x-note,.oe-t-word,.oe-tk-word,.oe-lt-loop,.oe-lt-mark,.oe-words,.oe-h-pin,.oe-h-sin,.oe-incomparable')
  // integers with ≤: the three properties hold
  draw('.oe-le-a', 0, .05); draw('.oe-le-b', 0, .2)
  ;[0, 1, 2].forEach(i => show(`.oe-tk-int-${i}`, 0, .4 + i * .18))
  // strict <: the question first, then reflexivity fails on 1
  hide('.oe-t-int,.oe-tk-int,.oe-le-a,.oe-le-b,.oe-le-label', 1, 0)
  show('.oe-t-lt', 1, .2); show('.oe-lt-loop', 1, .45); draw('.oe-lt-loop', 1, .45)
  show('.oe-lt-mark,.oe-x-lt', 1, .72); show('.oe-x-note', 1, .82)
  // substring on words: a poset again
  hide('.oe-t-lt,.oe-x-lt,.oe-x-note,.oe-line,.oe-lt-loop,.oe-lt-mark', 2, 0)
  show('.oe-t-word', 2, .2); show('.oe-words', 2, .25)
  ;[0, 1, 2].forEach(i => show(`.oe-tk-word-${i}`, 2, .5 + i * .14))
  // pin and sin: neither is a substring of the other
  show('.oe-h-pin', 3, .1); show('.oe-h-sin', 3, .3); show('.oe-incomparable', 3, .58)
  return tl
})
