import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

// The definition as two cards above one path from Entry to p. Each middle step breaks one card's condition
// (a bypass, then a redefinition); the last step meets both and states what availability buys at p.
const Y = 42
const card = (cls: string, x: number, n: string, a: string, b: string) => group(cls,
  `<rect class="${cls}-box" x="${x}" y="2" width="76" height="17" rx="2" fill="${ROLE.surface}" stroke="${ROLE.line}" stroke-width=".35"/>` +
  text(x + 3, 9, n, 'df-accent df-heavy', TYPE.lead) + text(x + 10, 9, a, '', TYPE.body) + text(x + 10, 15.5, b, '', TYPE.body))
const token = (cls: string) => group(cls, rect(40, Y - 11, 20, 7.5, '', ROLE.surface) + text(50, Y - 5.6, 'x op y', 'df-mono df-ok', TYPE.body, 'middle'))
const mark = (cls: string, s: string, role: string) => group(cls, text(142, Y - 6, s, `${role} df-heavy`, TYPE.lead, 'middle'))
export default gsapScene(ctx => {
  frame(ctx.root,
    card('co-c1', 2, '1', 'All paths from entry to p', 'pass through x op y') +
    card('co-c2', 82, '2', 'After its last evaluation:', 'no redefinition of x or y') +
    text(4, Y + 1.3, 'Entry', 'df-muted', TYPE.body) +
    arrow(`M15 ${Y}H24`, 24, Y, 'co-entry', ROLE.line, 'right') +
    rect(24, Y - 6, 32, 12) + text(40, Y + 1.5, 'x op y', 'df-mono', TYPE.lead, 'middle') +
    arrow(`M56 ${Y}H139`, 139, Y, 'co-main', ROLE.line, 'right') +
    `<circle cx="142" cy="${Y}" r="3" fill="${ROLE.surface}" stroke="${ROLE.accent}" stroke-width=".7"/>` + text(142, Y + 10, 'p', 'df-mono df-accent', TYPE.lead, 'middle') +
    group('co-bypass', `<path class="df-shaft" d="M19 ${Y}V${Y + 14}H152V${Y}H146" fill="none" stroke="${ROLE.danger}" stroke-width=".55"/><path class="df-head" d="M148 ${Y - 1.3}L146 ${Y}L148 ${Y + 1.3}" fill="none" stroke="${ROLE.danger}" stroke-width=".55"/>` +
      text(85, Y + 20, 'no evaluation on this path', 'df-danger', TYPE.body, 'middle')) +
    group('co-assign', rect(86, Y - 6, 24, 12) + text(98, Y + 1.5, 'x = …', 'df-mono df-danger', TYPE.lead, 'middle')) +
    token('co-first') + token('co-killed') + token('co-final') +
    mark('co-yes', '✓', 'df-ok') + mark('co-no', '✗', 'df-danger') + mark('co-yes-2', '✓', 'df-ok') +
    group('co-use', text(4, 70, 'At p: replace x op y by its last result', 'df-ok', TYPE.body) +
      text(156, 70, 'global common subexpressions', 'df-muted', TYPE.body, 'end')))
  const { tl, q, T, D, hideAtStart, show, hide, move, draw } = tools(ctx)
  hideAtStart('.co-bypass,.co-assign,.co-killed,.co-final,.co-yes,.co-no,.co-yes-2,.co-use')
  ctx.gsap.set(q('.co-first'), { opacity: 0 })
  for (const s of q('.co-first,.co-killed,.co-final')) s.setAttribute('data-behind', '')
  const cardTo = (c: string, role: string, k: number, f: number) =>
    tl.to(q(`.${c}-box`), { attr: { stroke: ctx.color(role), 'stroke-width': .7 }, duration: D(k, .1) }, T(k, f))
  // evaluated: the result travels from the evaluation to p.
  show('.co-first', 0, .06); move('.co-first', 76, 0, 0, .2); show('.co-yes', 0, .6)
  // all-paths: a second path reaches p without the evaluation; condition 1 fails.
  hide('.co-yes', 1, 0); hide('.co-first', 1, 0)
  show('.co-bypass', 1, .08); draw('.co-bypass', 1, .1)
  cardTo('co-c1', 'danger', 1, .48); show('.co-no', 1, .58)
  // redefined: the bypass is gone; x = … after the evaluation drops the result; condition 2 fails.
  hide('.co-bypass', 2, 0); cardTo('co-c1', 'line-strong', 2, 0)
  hide('.co-no', 2, 0); show('.co-assign', 2, .1)
  show('.co-killed', 2, .2); move('.co-killed', 24, 0, 2, .26)
  tl.to(q('.co-killed text'), { fill: ctx.color('danger'), duration: D(2, .08) }, T(2, .5))
  tl.to(q('.co-killed'), { y: 6, opacity: 0, duration: D(2, .16), ease: 'power2.in' }, T(2, .56))
  cardTo('co-c2', 'danger', 2, .66); show('.co-no', 2, .72)
  // available: one path, no redefinition; both conditions hold, then what that permits.
  hide('.co-assign,.co-no', 3, 0); cardTo('co-c2', 'line-strong', 3, 0)
  show('.co-final', 3, .08); move('.co-final', 76, 0, 3, .14)
  cardTo('co-c1', 'ok', 3, .4); cardTo('co-c2', 'ok', 3, .46)
  show('.co-yes-2', 3, .52); show('.co-use', 3, .68)
  return tl
})
