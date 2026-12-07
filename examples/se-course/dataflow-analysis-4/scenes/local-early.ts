import { gsapScene } from '@lincyaw/addon-motion/scene'
import { bitRow, CODES, codeCard, header } from './data.ts'
import { frame, group, text, tools, TYPE } from './kit.ts'

// B1 and B2, one statement per step: the statement lights up, then its kill bits, then its gen bit.
const caption = (cls: string, lines: [string, string][]) => group(cls, lines.map(([s, role], i) => text(3, 66 + i * 6.5, s, role, TYPE.body)).join(''))
export default gsapScene(ctx => {
  frame(ctx.root,
    header('le', 5) +
    codeCard('le-b1', 3, 11, 40, 'B1', CODES.B1) + bitRow('le-b1', 'gen', 11) + bitRow('le-b1', 'kill', 20) +
    group('le-b2-all', codeCard('le-b2', 3, 37, 40, 'B2', CODES.B2) + bitRow('le-b2', 'gen', 37) + bitRow('le-b2', 'kill', 46)) +
    caption('le-cap-0', [['y = p − 1', 'df-mono'], ['evaluates p−1, assigns y', 'df-muted']]) +
    caption('le-cap-1', [['assign y → kill 2*y, y+3', 'df-danger'], ['evaluate → gen p−1', 'df-ok']]) +
    caption('le-cap-2', [['k = z / 5 → gen z/5', 'df-ok'], ['k is in no expression', 'df-muted']]) +
    caption('le-cap-3', [['p = e⁷ * x', 'df-mono'], ['assign p → kill p−1 · gen e⁷*x', 'df-muted']]))
  const { tl, q, hideAtStart, show, hide } = tools(ctx)
  ctx.gsap.set(q('[class*="-on"]'), { opacity: 0 })
  hideAtStart('.le-b2-all,.le-b2-hit-0,.le-b2-hit-1,.le-cap-1,.le-cap-2,.le-cap-3')
  const on = (b: string, row: string, i: number, k: number, f: number) => {
    hide(`.le-${b}-${row}-${i}-zero`, k, f); show(`.le-${b}-${row}-${i}-on`, k, f + .03)
  }
  // b1-transfer: the assignment to y kills 2*y and y+3, then the evaluation generates p−1.
  hide('.le-cap-0', 1, 0); show('.le-cap-1', 1, .04)
  on('b1', 'kill', 2, 1, .14); on('b1', 'kill', 4, 1, .3); on('b1', 'gen', 0, 1, .52)
  // b2-input: B2 appears; its first statement generates z/5.
  hide('.le-cap-1,.le-b1-hit-0', 2, 0)
  show('.le-b2-all', 2, .06); show('.le-b2-hit-0', 2, .24)
  show('.le-cap-2', 2, .3); on('b2', 'gen', 1, 2, .44)
  // b2-transfer: the second statement assigns p (kill p−1) and evaluates e⁷*x.
  hide('.le-cap-2,.le-b2-hit-0', 3, 0)
  show('.le-b2-hit-1', 3, .06); show('.le-cap-3', 3, .1)
  on('b2', 'kill', 0, 3, .26); on('b2', 'gen', 3, 3, .5)
  return tl
})
