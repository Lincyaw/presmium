import { gsapScene } from '@lincyaw/addon-motion/scene'
import { BRANCH_LINE as LINE, branchCard as codeCard, cfg } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = { nodes: 'Nodes: statements or blocks', edges: 'Edges: possible control transfers' }
export default gsapScene(ctx => {
  frame(ctx.root,
    group('cf-hit', `<rect x="5.5" y="${LINE(0) - 5.6}" width="51" height="7.6" rx="1.2" fill="var(--pm-color-accent-soft)"/>`) +
    codeCard('cf-code') +
    group('cf-graph', cfg('cf')) +
    group('cf-node-label', text(4, 66, WORDS.nodes, 'df-accent', TYPE.body)) +
    group('cf-edge-label', text(4, 73, WORDS.edges, 'df-accent', TYPE.body)))
  const { tl, q, T, D, hideAtStart, show, draw } = tools(ctx)
  // The highlight lies above the card's fill and below its text.
  const hit = q('.cf-hit')[0]!, codeText = ctx.root.querySelector('.cf-code g')!
  codeText.parentNode!.insertBefore(hit, codeText)
  hideAtStart('.cf-hit, .cf-node-label, .cf-edge-label')
  ctx.gsap.set(q('.cf-edges, .cf-conditions, .cf-start, .cf-positive, .cf-negative, .cf-join'), { opacity: 0 })
  // nodes: one highlight walks the four statements, and each statement appears as its node
  const targets = [['.cf-start', 0], ['.cf-positive', 2], ['.cf-negative', 4], ['.cf-join', 5]] as const
  targets.forEach(([selector, line], i) => {
    const f = .06 + i * .14
    tl.set(q('.cf-hit'), { opacity: 1, y: LINE(line) - LINE(0) }, T(1, f))
    tl.to(q(selector), { opacity: 1, duration: D(1, .1) }, T(1, f + .03))
  })
  tl.to(q('.cf-hit'), { opacity: 0, duration: D(1, .07) }, T(1, .66))
  show('.cf-node-label', 1, .7)
  // edges: true to the left, false to the right, then both into the merge
  tl.set(q('.cf-edges'), { opacity: 1 }, T(2, .02))
  draw('.cf-left', 2, .04); draw('.cf-right', 2, .25)
  draw('.cf-in-left', 2, .46); draw('.cf-in-right', 2, .62)
  show('.cf-conditions', 2, .1)
  show('.cf-edge-label', 2, .8)
  return tl
})
