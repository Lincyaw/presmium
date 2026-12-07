import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, ROLE, SOFT, text, tools, TYPE } from './kit.ts'

// Cases 5 and 6: the same two statements in opposite orders. The demand v rises from OUT[B] through the block,
// last statement first, in its own lane at the right of the block (never over the code).
const WORDS = {
  heads: ['Define, then read', 'Read, then define'], ask: 'IN[B] = {?}', out: 'OUT[B] = {v}', v: 'v',
  live: 'IN[B] = {v}', dead: 'IN[B] = { }', liveWord: 'live', deadWord: 'dead',
  rule: 'Read before any definition in B', ruleResult: '→  v ∈ IN[B]',
}
const PANELS = [
  { n: 5, x: 6, lines: ['v = 2', 'k = v'], kinds: ['define', 'read'], live: false },
  { n: 6, x: 84, lines: ['k = v', 'v = 2'], kinds: ['read', 'define'], live: true },
]
const LINE_Y = [26, 37.5]
const LANE = 54, IN_Y = 12.5, OUT_Y = 51.5
const token = (cls: string) =>
  `<g class="${cls}"><circle cx="0" cy="0" r="3.1" fill="${ROLE.surface}" stroke="${ROLE.abstract}" stroke-width=".6"/>${text(0, 1.2, WORDS.v, 'df-heavy', TYPE.body, 'middle')}</g>`
export default gsapScene(ctx => {
  const panel = (p: typeof PANELS[number], i: number) => {
    const x = p.x
    return `<circle cx="${x + 9}" cy="${4}" r="3" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/>` +
      text(x + 9, 5.2, String(p.n), 'df-accent df-heavy', TYPE.small, 'middle') + text(x + 14, 5.4, WORDS.heads[i]!, 'df-heavy', TYPE.body) +
      group(`or-ask or-ask-${i}`, text(x + 30, 13.6, WORDS.ask, 'df-accent', TYPE.small, 'middle')) +
      group(`or-result or-result-${i}`, text(x + 30, 13.6, p.live ? WORDS.live : WORDS.dead, `df-heavy ${p.live ? 'df-accent' : 'df-danger'}`, TYPE.small, 'middle') +
        text(x + 64, 5.4, p.live ? WORDS.liveWord : WORDS.deadWord, `df-heavy ${p.live ? 'df-accent' : 'df-danger'}`, TYPE.body, 'end')) +
      card(x + 6, 17, 58, 27) +
      p.lines.map((s, j) => group(`or-hit or-hit-${i}-${j}`, card(x + 8, LINE_Y[j]! - 5, 40, 7.6, '', p.kinds[j] === 'read' ? ROLE.accent : ROLE.danger, p.kinds[j] === 'read' ? SOFT.accent : SOFT.danger)) +
        text(x + 12, LINE_Y[j]!, s, 'df-mono', TYPE.lead)).join('') +
      text(x + 30, 52.6, WORDS.out, 'df-muted', TYPE.small, 'middle') +
      `<path d="M${x + LANE} 47V20" fill="none" stroke="${ROLE.line}" stroke-width=".35" stroke-dasharray="1 1"/>` +
      token(`or-demand or-demand-${i}`) + token(`or-fresh or-fresh-${i}`)
  }
  frame(ctx.root, PANELS.map(panel).join('') +
    group('or-rule', card(6, 59, 148, 14, '', ROLE.accent, SOFT.accent) +
      text(12, 67.8, WORDS.rule, 'df-heavy', TYPE.body) + text(148, 67.8, WORDS.ruleResult, 'df-mono df-accent df-heavy', TYPE.body, 'end')))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.or-result,.or-hit,.or-demand,.or-fresh,.or-rule')
  PANELS.forEach((p, i) => {
    ctx.gsap.set(q(`.or-demand-${i},.or-fresh-${i}`), { x: p.x + LANE, y: OUT_Y })
    ctx.gsap.set(q(`.or-fresh-${i}`), { y: LINE_Y[0]! - 1.3 })
  })
  const fade = (s: string, k: number, f: number) => tl.to(q(s), { opacity: 1, duration: D(k, .08) }, T(k, f))
  const rise = (s: string, y: number, k: number, f: number, d = .14) => tl.to(q(s), { y, duration: D(k, d), ease: 'power2.inOut' }, T(k, f))
  // 5: k = v passes the demand on; v = 2 above it ends it.
  fade('.or-demand-0', 1, .04)
  rise('.or-demand-0', LINE_Y[1]! - 1.3, 1, .1)
  show('.or-hit-0-1', 1, .24)
  rise('.or-demand-0', LINE_Y[0]! - 1.3, 1, .34)
  show('.or-hit-0-0', 1, .48)
  tl.to(q('.or-demand-0 circle'), { stroke: ctx.color('danger'), duration: D(1, .06) }, T(1, .5))
  hide('.or-demand-0', 1, .58)
  hide('.or-ask-0', 1, .64); show('.or-result-0', 1, .68)
  // 6: v = 2 ends the outside demand; k = v above it starts a new one that leaves the block.
  fade('.or-demand-1', 2, .04)
  rise('.or-demand-1', LINE_Y[1]! - 1.3, 2, .1)
  show('.or-hit-1-1', 2, .24)
  tl.to(q('.or-demand-1 circle'), { stroke: ctx.color('danger'), duration: D(2, .06) }, T(2, .26))
  hide('.or-demand-1', 2, .32)
  show('.or-hit-1-0', 2, .4)
  fade('.or-fresh-1', 2, .44)
  rise('.or-fresh-1', IN_Y, 2, .5)
  hide('.or-ask-1', 2, .64); show('.or-result-1', 2, .68)
  // rule: the first statement that touches v decides.
  show('.or-rule', 3, .14, { y: 2 })
  return tl
})
