import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, node, pathArrow, rect, ROLE, text, tools, TYPE } from './kit.ts'

// Page `iteration`: the iterative algorithm for may & forward analysis, its while loop, and the three questions.
const CODE = [
  'OUT[entry] = ∅;',
  'for (each basic block B∖entry)',
  '    OUT[B] = ∅;',
  'while (changes to any OUT occur)',
  '  for (each basic block B∖entry) {',
  '    IN[B] = ⋃ OUT[P];',
  '    OUT[B] = genB ∪ (IN[B] − killB);',
  '  }',
]
const Y = (i: number) => 11 + i * 8.2
const QUESTIONS = ['Does it stop?', 'Which solution?', 'When?']
const CX = 123

export default gsapScene(ctx => {
  frame(ctx.root,
    group('it-code', card(3, 3, 79, 70) + CODE.map((s, i) => i === 3 ? '' : text(8, Y(i), s, 'df5-mono', 3.1)).join('') +
      text(47, Y(5), '// P: pred. of B', 'df5-mono df5-muted', TYPE.small)) +
    group('it-while', rect(5.5, Y(3) - 4.6, 75, 6.6, '', ROLE.warnSoft, ROLE.warn, .5)) +
    group('it-while-text', text(8, Y(3), CODE[3]!, 'df5-mono', 3.1)) +
    group('it-bracket', `<path d="M6 ${Y(3) + 2.6}V${Y(7) + 1}H8" fill="none" stroke="${ROLE.accent}" stroke-width=".7"/>`) +
    group('it-out', node(CX, 8, 'OUT', '', { w: 30, h: 9, role: ROLE.first, fill: ROLE.firstSoft, sw: .6, mono: true, weight: true })) +
    line(CX, 12.5, CX, 17, 'it-a1', ROLE.line) +
    group('it-pass', node(CX, 22, 'one pass over all B', '', { w: 46, h: 9 })) +
    line(CX, 26.5, CX, 31, 'it-a2', ROLE.line) +
    group('it-next', node(CX, 36, 'OUT′', '', { w: 30, h: 9, role: ROLE.second, fill: ROLE.secondSoft, sw: .6, mono: true, weight: true })) +
    pathArrow(`M${CX + 15} 36H152V8H${CX + 16.5}`, CX + 19, 8, CX + 16, 8, 'it-loop', ROLE.accent, .6) +
    group('it-repeat', text(CX, 47, 'changed → repeat', 'df5-accent', TYPE.body, 'middle')) +
    QUESTIONS.map((s, i) => group(`it-q it-q-${i}`, text(92, 59 + i * 7.3, `${i + 1}`, 'df5-heavy df5-warn', TYPE.lead) + text(98, 59 + i * 7.3, s, 'df5-heavy', TYPE.lead))).join(''),
  )
  const { tl, hideAtStart, show, draw } = tools(ctx)
  hideAtStart('.it-while,.it-bracket,.it-out,.it-pass,.it-next,.it-repeat,.it-q')
  // question: the algorithm, its stopping test, the first question
  show('.it-while', 0, .3); show('.it-q-0', 0, .62)
  // repeat: one pass turns OUT into OUT′; if anything changed, the loop runs again
  show('.it-bracket', 1, 0)
  show('.it-out', 1, .08); draw('.it-a1', 1, .2); show('.it-pass', 1, .3); draw('.it-a2', 1, .44); show('.it-next', 1, .54)
  draw('.it-loop', 1, .66); show('.it-repeat', 1, .86)
  // goal: two more questions
  show('.it-q-1', 2, .12); show('.it-q-2', 2, .45)
  return tl
})
