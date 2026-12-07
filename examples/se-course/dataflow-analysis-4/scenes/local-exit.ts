import { gsapScene } from '@lincyaw/addon-motion/scene'
import { bitRow, CODES, codeCard, COL, header } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

// B5 with its first-sweep input: IN, then gen from its two evaluations, then kill from assigning y, then OUT.
const caption = (cls: string, lines: [string, string][]) => group(cls, lines.map(([s, role], i) => text(3, 64 + i * 6.5, s, role, TYPE.body)).join(''))
export default gsapScene(ctx => {
  frame(ctx.root,
    header('lx', 5) +
    codeCard('lx-b5', 3, 11, 40, 'B5', CODES.B5) +
    bitRow('lx', 'IN', 11) + group('lx-gen-row', bitRow('lx', 'gen', 21)) + group('lx-kill-row', bitRow('lx', 'kill', 31)) +
    group('lx-out-row', `<path d="M${COL(0) - 8} 43.5H${COL(4) + 8}" fill="none" stroke="${ROLE.line}" stroke-width=".4"/>` + bitRow('lx', 'OUT', 46)) +
    caption('lx-cap-0', [['IN[B5] = 00010', 'df-mono df-accent'], ['from the join', 'df-muted']]) +
    caption('lx-cap-1', [['m = e⁷ * x → gen e⁷*x', 'df-ok'], ['y = z / 5 → gen z/5', 'df-ok']]) +
    caption('lx-cap-2', [['assign y → kill 2*y, y+3', 'df-danger'], ['OUT = gen ∪ (IN − kill)', 'df-mono df-accent']]))
  const { tl, q, hideAtStart, show, hide } = tools(ctx)
  ctx.gsap.set(q('[class*="-on"]'), { opacity: 0 })
  // IN is the set arriving at B5; it is shown at rest from the first frame.
  ctx.gsap.set(q('.lx-IN-3-on'), { opacity: 1 }); ctx.gsap.set(q('.lx-IN-3-zero'), { opacity: 0 })
  hideAtStart('.lx-gen-row,.lx-kill-row,.lx-out-row,.lx-b5-hit-0,.lx-b5-hit-1,.lx-cap-1,.lx-cap-2')
  const on = (row: string, i: number, k: number, f: number) => { hide(`.lx-${row}-${i}-zero`, k, f); show(`.lx-${row}-${i}-on`, k, f + .03) }
  // evaluate: each statement's evaluation, in source order.
  hide('.lx-cap-0', 1, 0); show('.lx-gen-row', 1, .04); show('.lx-cap-1', 1, .08)
  show('.lx-b5-hit-0', 1, .14); on('gen', 3, 1, .24)
  hide('.lx-b5-hit-0', 1, .44); show('.lx-b5-hit-1', 1, .46); on('gen', 1, 1, .56)
  // kill: the assignment to y, then OUT row by row of the equation.
  hide('.lx-cap-1', 2, 0); show('.lx-kill-row', 2, .04); show('.lx-cap-2', 2, .08)
  on('kill', 2, 2, .18); on('kill', 4, 2, .3)
  show('.lx-out-row', 2, .46); on('OUT', 1, 2, .56); on('OUT', 3, 2, .64)
  return tl
})
