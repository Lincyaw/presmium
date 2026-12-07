import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, ROLE, SOFT, text, tools, TYPE } from './kit.ts'

// Left: the fixed picture P (v = 3) → B → S1 (… = v), S2, with OUT[B] = {v}. Each case puts one statement into B;
// the demand v rises from OUT[B] and either crosses B (IN[B] = {v}) or stops at a definition (IN[B] = { }).
// Right: the four answers stay on cards, so the page ends with all of them side by side.
const WORDS = {
  p: 'P', value: 'v = 3', b: 'B', s1: 'S₁', s2: 'S₂', read: '… = v', other: '… …',
  ask: 'IN[B] = {?}', out: 'OUT[B] = {v}', v: 'v', live: 'IN[B] = {v}', dead: 'IN[B] = { }',
  liveWord: 'live', deadWord: 'dead', question: '?',
}
const CASES = [
  { code: 'k = n', live: true, kill: false },
  { code: 'k = v', live: true, kill: false },
  { code: 'v = 2', live: false, kill: true },
  { code: 'v = v − 1', live: true, kill: true },
]
const CARD = (i: number) => ({ x: 56 + (i % 2) * 52, y: 3 + Math.floor(i / 2) * 36, w: 48, h: 32 })
const TOKEN = { x: 22, out: 37.6, edge: 31, top: 19, in: 13 }
const token = (cls: string, role: string) =>
  `<g class="${cls}" data-behind><circle cx="0" cy="0" r="3.1" fill="${ROLE.surface}" stroke="${role}" stroke-width=".6"/>${text(0, 1.2, WORDS.v, 'df-heavy', TYPE.body, 'middle')}</g>`
export default gsapScene(ctx => {
  const cards = CASES.map((c, i) => {
    const { x, y, w, h } = CARD(i), role = c.live ? ROLE.accent : ROLE.danger, soft = c.live ? SOFT.accent : SOFT.danger
    return card(x, y, w, h, '', ROLE.line, ROLE.surface, true) +
      `<circle cx="${x + 6}" cy="${y + 6}" r="3" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/>` +
      text(x + 6, y + 7.2, String(i + 1), 'df-accent df-heavy', TYPE.small, 'middle') +
      group(`be-card-on be-card-on-${i}`, card(x, y, w, h, '', ROLE.line) +
        `<circle cx="${x + 6}" cy="${y + 6}" r="3" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/>` +
        text(x + 6, y + 7.2, String(i + 1), 'df-accent df-heavy', TYPE.small, 'middle') +
        text(x + w / 2, y + 15, c.code, 'df-mono', TYPE.lead, 'middle')) +
      group(`be-card-ask be-card-ask-${i}`, text(x + w / 2, y + 26.5, WORDS.question, 'df-muted', TYPE.lead, 'middle')) +
      group(`be-card-answer be-card-answer-${i}`, card(x + 4, y + 20, w - 8, 9, '', role, soft) +
        text(x + w / 2, y + 26.2, c.live ? WORDS.live : WORDS.dead, `df-mono ${c.live ? 'df-accent' : 'df-danger'} df-heavy`, TYPE.body, 'middle'))
  }).join('')
  frame(ctx.root,
    card(8, .5, 28, 8.5) + text(22, 6.3, WORDS.value, 'df-mono', TYPE.body, 'middle') + text(38, 6.3, WORDS.p, 'df-muted', TYPE.small) +
    line(22, 9, 22, 17) +
    group('be-in-ask', text(27, 14.6, WORDS.ask, 'df-accent', TYPE.small)) +
    CASES.map((c, i) => group(`be-in-${i}`, text(27, 14.6, c.live ? WORDS.live : WORDS.dead, `df-heavy ${c.live ? 'df-accent' : 'df-danger'}`, TYPE.small))).join('') +
    card(8, 17, 28, 14) + text(38, 25.6, WORDS.b, 'df-muted', TYPE.small) +
    group('be-b-ask', text(22, 25.6, WORDS.question, 'df-heavy', TYPE.lead, 'middle')) +
    CASES.map((c, i) => group(`be-code be-code-${i}`, text(22, 25.6, c.code, 'df-mono', TYPE.lead, 'middle'))).join('') +
    group('be-kill-edge', `<path d="M8.5 31H35.5" stroke="${ROLE.danger}" stroke-width=".9"/>`) +
    line(14, 31, 11, 48) + line(30, 31, 35, 48) +
    text(22, 45.6, WORDS.out, 'df-muted', TYPE.small, 'middle') +
    card(1, 48, 20, 10, '', ROLE.line) + text(11, 54.6, WORDS.read, 'df-mono', TYPE.small, 'middle') + text(11, 62.5, WORDS.s1, 'df-muted', TYPE.small, 'middle') +
    card(25, 48, 20, 10, '', ROLE.line) + text(35, 54.6, WORDS.other, 'df-mono df-muted', TYPE.small, 'middle') + text(35, 62.5, WORDS.s2, 'df-muted', TYPE.small, 'middle') +
    cards +
    CASES.map((_, i) => token(`be-demand be-demand-${i}`, ROLE.abstract) + token(`be-fresh be-fresh-${i}`, ROLE.abstract)).join(''))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.be-card-on,.be-card-answer,.be-code,.be-kill-edge,.be-demand,.be-fresh,' + CASES.map((_, i) => `.be-in-${i}`).join(','))
  ctx.gsap.set(q('.be-demand,.be-fresh'), { x: TOKEN.x, y: TOKEN.out })
  ctx.gsap.set(q('.be-fresh'), { y: TOKEN.top })
  CASES.forEach((c, i) => {
    const k = i + 1, d = `.be-demand-${i}`, f = `.be-fresh-${i}`
    // The statement enters both the block and its card.
    hide(i ? `.be-code-${i - 1},.be-in-${i - 1}` : '.be-b-ask', k, 0)
    if (i) { show('.be-in-ask', k, .04); tl.to(q('.be-kill-edge'), { opacity: 0, duration: D(k, .06) }, T(k, 0)) }
    show(`.be-code-${i}`, k, .06)
    show(`.be-card-on-${i}`, k, .06)
    // The demand rises from OUT[B] to the bottom of B.
    tl.to(q(d), { opacity: 1, duration: D(k, .06) }, T(k, .18))
    if (c.kill) {
      tl.to(q(d), { y: TOKEN.edge + 3.6, duration: D(k, .12), ease: 'power2.out' }, T(k, .24))
      show('.be-kill-edge', k, .36)
      tl.to(q(`${d} circle`), { stroke: ctx.color('danger'), duration: D(k, .06) }, T(k, .38))
      tl.to(q(d), { opacity: 0, duration: D(k, .08) }, T(k, .46))
    } else {
      // Not defined in B: the demand crosses the block.
      tl.to(q(d), { y: TOKEN.in, duration: D(k, .3), ease: 'power2.inOut' }, T(k, .24))
    }
    if (c.kill && c.live) {
      // v = v − 1: the right-hand side reads the incoming v, a new demand leaves the top of B.
      tl.to(q(f), { opacity: 1, duration: D(k, .06) }, T(k, .5))
      tl.to(q(f), { y: TOKEN.in, duration: D(k, .12), ease: 'power2.out' }, T(k, .5))
    }
    hide('.be-in-ask', k, .6)
    show(`.be-in-${i}`, k, .62)
    tl.to(q(`${d},${f}`), { opacity: 0, duration: D(k, .06) }, T(k, .7))
    hide(`.be-card-ask-${i}`, k, .66)
    show(`.be-card-answer-${i}`, k, .7, { y: -2 })
  })
  return tl
})
