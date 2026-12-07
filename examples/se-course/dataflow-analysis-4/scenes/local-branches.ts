import { gsapScene } from '@lincyaw/addon-motion/scene'
import { bitRow, CODES, codeCard, COL, header } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// B3, then B4 one statement at a time: x = 2*y kills e⁷*x before q = e⁷*x generates it again.
const caption = (cls: string, lines: [string, string][]) => group(cls, lines.map(([s, role], i) => text(3, 66 + i * 6.5, s, role, TYPE.body)).join(''))
export default gsapScene(ctx => {
  frame(ctx.root,
    header('lb', 5) +
    codeCard('lb-b3', 3, 11, 40, 'B3', CODES.B3) + bitRow('lb-b3', 'gen', 11) + bitRow('lb-b3', 'kill', 20) +
    group('lb-b4-all', codeCard('lb-b4', 3, 37, 40, 'B4', CODES.B4) + bitRow('lb-b4', 'gen', 37) + bitRow('lb-b4', 'kill', 46)) +
    group('lb-both', `<rect x="${COL(3) - 9.5}" y="35.5" width="19" height="19.5" rx="2.4" fill="none" stroke="${ROLE.accent}" stroke-width=".7"/>` +
      text(COL(3), 61, 'in both', 'df-accent', TYPE.body, 'middle')) +
    caption('lb-cap-0', [['assign z → kill z/5', 'df-danger'], ['evaluate → gen y+3', 'df-ok']]) +
    caption('lb-cap-1', [['x = 2 * y: assign x → kill e⁷*x', 'df-danger'], ['evaluate → gen 2*y', 'df-ok']]) +
    caption('lb-cap-2', [['q = e⁷ * x: evaluated after x changed', 'df-ok'], ['→ gen e⁷*x again', 'df-ok']]) +
    caption('lb-cap-3', [['B4 gen 00110 · kill 00010', 'df-mono'], ['B3 gen 00001 · kill 01000', 'df-mono']]))
  const { tl, q, hideAtStart, show, hide } = tools(ctx)
  ctx.gsap.set(q('[class*="-on"]'), { opacity: 0 })
  hideAtStart('.lb-b4-all,.lb-b4-hit-0,.lb-b4-hit-1,.lb-both,.lb-cap-0,.lb-cap-1,.lb-cap-2,.lb-cap-3')
  const on = (b: string, row: string, i: number, k: number, f: number) => {
    hide(`.lb-${b}-${row}-${i}-zero`, k, f); show(`.lb-${b}-${row}-${i}-on`, k, f + .03)
  }
  // b3: assigning z kills z/5; evaluating y+3 generates it.
  show('.lb-b3-hit-0', 0, .04); show('.lb-cap-0', 0, .1)
  on('b3', 'kill', 1, 0, .22); on('b3', 'gen', 4, 0, .46)
  // b4-kill: B4's first statement.
  hide('.lb-cap-0,.lb-b3-hit-0', 1, 0)
  show('.lb-b4-all', 1, .06); show('.lb-b4-hit-0', 1, .2); show('.lb-cap-1', 1, .24)
  on('b4', 'kill', 3, 1, .36); on('b4', 'gen', 2, 1, .56)
  // b4-regen: the second statement regenerates e⁷*x.
  hide('.lb-cap-1,.lb-b4-hit-0', 2, 0)
  show('.lb-b4-hit-1', 2, .06); show('.lb-cap-2', 2, .12)
  on('b4', 'gen', 3, 2, .34)
  // sets: read the rows as vectors; e⁷*x stands in both of B4's rows.
  hide('.lb-cap-2,.lb-b4-hit-1', 3, 0)
  show('.lb-both', 3, .1); show('.lb-cap-3', 3, .36)
  return tl
})
