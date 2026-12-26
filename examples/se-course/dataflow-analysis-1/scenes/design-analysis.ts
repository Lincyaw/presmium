import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, card, frame, group, ROLE, sign, text, tools, TYPE } from './kit.ts'

// The question of dataflow analysis as keywords on top; under each keyword, the design choice that answers it.
const KEYS = [
  { x: 4, w: 40, head: 'Data', sub: 'application-specific' },
  { x: 68, w: 30, head: 'Nodes', sub: 'statements' },
  { x: 102, w: 30, head: 'Edges', sub: 'control flow' },
  { x: 140, w: 16, head: 'CFG', sub: 'program' },
]
const ANSWERS = [
  { x: 4, title: '1  Abstraction' },
  { x: 57, title: '2  Transfer function' },
  { x: 110, title: '3  Control-flow handling' },
]
const AW = 46, AY = 31, AH = 32
const keyCard = (k: typeof KEYS[number]) => card(k.x, 4, k.w, 14, '', ROLE.surface, ROLE.accent, .45) +
  text(k.x + k.w / 2, 10.4, k.head, 'df-accent df-heavy', TYPE.body, 'middle') + text(k.x + k.w / 2, 15.6, k.sub, 'df-muted', TYPE.small, 'middle')
const answer = (i: number) => group(`da-answer da-answer-${i}`, card(ANSWERS[i]!.x, AY, AW, AH, `da-box-${i}`) +
  text(ANSWERS[i]!.x + 3, AY + 6.4, ANSWERS[i]!.title, 'df-heavy', TYPE.body) + group(`da-q-${i}`, text(ANSWERS[i]!.x + AW / 2, AY + 22, '?', 'df-muted', TYPE.big, 'middle')))

export default gsapScene(ctx => {
  frame(ctx.root,
    KEYS.map(keyCard).join('') +
    text(56, 12.6, 'flows through', 'df-muted', TYPE.small, 'middle') + text(136, 12.6, 'of', 'df-muted', TYPE.small, 'middle') +
    arrow(`M24 19V${AY - 1}`, 24, AY - 1, 'da-link-0', ROLE.accent) +
    arrow(`M83 19L80 ${AY - 1}`, 80, AY - 1, 'da-link-1', ROLE.accent) +
    arrow(`M117 19L133 ${AY - 1}`, 133, AY - 1, 'da-link-2', ROLE.accent) +
    [0, 1, 2].map(answer).join('') +
    group('da-fill-0', ['+', '−', '0', '⊥', '⊤'].map((s, i) => sign(6.5 + i * 8.6, AY + 13, s, '', s === '⊥' ? ROLE.danger : ROLE.abstract, 7.4, 8, TYPE.body)).join('') +
      text(27, AY + 28.5, 'signs', 'df-muted', TYPE.small, 'middle')) +
    group('da-fill-1', text(60, AY + 17, '(+) + (−) → ⊤', 'df-mono', TYPE.lead) + text(60, AY + 26, '(+) / (−) → −', 'df-mono', TYPE.lead)) +
    group('da-fill-2', text(113, AY + 15, 'One sign must cover', '', TYPE.small) + text(113, AY + 20.5, 'both paths', '', TYPE.small) + text(113, AY + 28, 'merge(+, −) = ⊤', 'df-mono', TYPE.body)) +
    group('da-other', text(80, 72, 'other applications: other data, other rules', 'df-accent df-heavy', TYPE.body, 'middle')))
  const { tl, q, T, D, hideAtStart, show, hide, draw } = tools(ctx)
  hideAtStart('.da-fill-0, .da-fill-1, .da-fill-2, .da-other')
  // Each answer: its keyword points down to the card, the question mark leaves, the answer fills in.
  ;[0, 1, 2].forEach(i => {
    const k = i + 1
    draw(`.da-link-${i}`, k, .04)
    tl.to(q(`.da-box-${i}`), { stroke: ctx.color('accent'), duration: D(k, .1) }, T(k, .2))
    hide(`.da-q-${i}`, k, .24)
    show(`.da-fill-${i}`, k, .32, { y: 2 })
    if (i > 0) tl.to(q(`.da-box-${i - 1}`), { stroke: ctx.color('line-strong'), duration: D(k, .1) }, T(k, .02))
  })
  show('.da-other', 3, .74)
  return tl
})
