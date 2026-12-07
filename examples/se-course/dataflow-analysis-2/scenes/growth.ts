import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, rect, card, chip, arrow, edge, group, tools, TYPE, ROLE } from './kit.ts'
import { PASSES, GEN, KILL, bits } from './data.ts'

// B3 between pass 1 and pass 2: its input gains D5 and D6 (10110000 -> 10111100).
// gen and kill stay fixed; D5 is killed, D6 survives. Below, OUT[B3] over three passes.
const col = (i: number) => 62 + i * 7.5
const ROWS = [1, 2, 3].map(k => bits(PASSES[k]!.outgoing.B3))
const newFacts = PASSES[2]!.incoming.B3.filter(d => !PASSES[1]!.incoming.B3.includes(d))
export default gsapScene(ctx => {
  const { root, color } = ctx
  const [d5, d6] = newFacts as [number, number]
  frame(root,
    `${text(4, 9, 'more facts in IN[B3]', 'rd-fact rd-heavy', TYPE.body)}${arrow('M34 22H50', 50, 22, '', 'right')}` +
    `${card(50, 12, 32, 20)}${text(66, 30.5, 'B3', 'rd-heavy', TYPE.body, 'middle')}` +
    `${arrow('M82 22H98', 98, 22, '', 'right')}${text(100, 9, 'OUT[B3]', 'rd-heavy', TYPE.body)}` +
    group('gr-fixed', `${text(66, 38, `gen D${GEN.B3[0]} · kill ${KILL.B3.map(d => `D${d}`).join(', ')}`, 'rd-mono', TYPE.body, 'middle')}${text(66, 8, 'fixed', 'rd-muted', TYPE.small, 'middle')}`) +
    chip(120, 18, `D${GEN.B3[0]}`, 'gr-gen', ROLE.ok) +
    chip(5, 18, `D${d5}`, 'gr-d5') + chip(20, 18, `D${d6}`, 'gr-d6') +
    group('gr-cross', edge('M54.5 22H69.5', '', ROLE.danger)) +
    group('gr-killed', text(61.5, 45, `D${d5} killed`, 'rd-danger', TYPE.small, 'middle')) +
    group('gr-survivor', text(106.5, 31, 'survivor', 'rd-ok', TYPE.small, 'middle')) +
    group('gr-table', `${Array.from({ length: 8 }, (_, i) => text(col(i), 50, `D${i + 1}`, 'rd-muted rd-mono', TYPE.small, 'middle')).join('')}${rect(col(d6 - 1) - 3.2, 51.5, 6.4, 22.5, 'gr-col', ROLE.ok)}` +
      ROWS.map((r, k) => group(`gr-row gr-row-${k}`, `${text(30, 57 + k * 7.5, `pass ${k + 1}`, 'rd-muted', TYPE.small)}${[...r].map((v, i) => text(col(i), 57.5 + k * 7.5, v, `rd-mono ${i === d6 - 1 && k > 0 ? 'rd-ok rd-heavy' : ''}`, TYPE.lead, 'middle')).join('')}`)).join('') +
      `${text(4, 57, 'OUT[B3]', 'rd-heavy', TYPE.body)}`) +
    group('gr-never', `${text(126, 57.5, '0 → 1 or 1 → 1', 'rd-ok', TYPE.body)}${text(126, 64, 'never shrinks', 'rd-muted', TYPE.small)}`) +
    group('gr-finite', `${card(118, 67, 40, 8.5, '', ROLE.ok)}${text(138, 72.8, 'finite: 8 facts', 'rd-ok rd-heavy', TYPE.body, 'middle')}`)
  )
  const { tl, q, T, D, hideAtStart, show, move } = tools(ctx)
  hideAtStart('.gr-d5,.gr-d6,.gr-cross,.gr-killed,.gr-survivor,.gr-table,.gr-row,.gr-col,.gr-never,.gr-finite')
  // survive: the two new facts enter B3 one after the other.
  show('.gr-d5,.gr-d6', 1, .04)
  // D6 (in front) goes first and survives; only then does D5 enter and get killed.
  move('.gr-d6', 80, 0, 1, .10, .85)
  show('.gr-survivor', 1, .30)
  move('.gr-d5', 50.5, 0, 1, .40, .7)
  tl.to(q('.gr-d5 rect'), { stroke: color('danger'), duration: .25 }, T(1, .55))
  show('.gr-cross,.gr-killed', 1, .57)
  tl.to(q('.gr-d5'), { opacity: .55, duration: D(1, .06) }, T(1, .61))
  // grow: OUT[B3] after each pass, then the column that changed.
  show('.gr-table', 2, .04)
  ROWS.forEach((_, k) => show(`.gr-row-${k}`, 2, .10 + k * .12))
  show('.gr-col', 2, .50)
  show('.gr-never', 2, .58)
  show('.gr-finite', 3, .12)
  return tl
})
