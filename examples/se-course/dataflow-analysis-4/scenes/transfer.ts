import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

// One statement a = x op y. Its IN set {a + b} loses a + b to kill; its right-hand side enters OUT as gen;
// then the block equation, with gen and kill in the same colours as their cards.
const mono = (x: number, y: number, s: string, cls = '', size = TYPE.lead, anchor = 'start') => text(x, y, s, `df-mono ${cls}`, size, anchor)
const EQ = 65
export default gsapScene(ctx => {
  frame(ctx.root,
    // IN, the statement and OUT on the left
    text(14, 13, 'IN', 'df-muted', TYPE.body, 'end') + rect(16, 6, 42, 10) + mono(20, 13, '{') + mono(54, 13, '}', '', TYPE.lead, 'end') +
    arrow('M37 16V22', 37, 22, 'tf-in') +
    group('tf-statement', rect(12, 22, 50, 12)) +
    `<rect class="tf-assigned" x="22.6" y="24.6" width="4.4" height="7" rx="1" fill="var(--pm-color-danger-soft)" stroke="${ROLE.danger}" stroke-width=".5"/>` +
    `<rect class="tf-rhs" x="33.4" y="24.6" width="18" height="7" rx="1" fill="var(--pm-color-ok-soft)" stroke="${ROLE.ok}" stroke-width=".5"/>` +
    mono(37, 30, 'a = x op y', '', TYPE.lead, 'middle') +
    arrow('M37 34V42', 37, 42, 'tf-out') +
    text(14, 49, 'OUT', 'df-muted', TYPE.body, 'end') + rect(16, 42, 42, 10) + mono(20, 49, '{') + mono(54, 49, '}', '', TYPE.lead, 'end') +
    group('tf-new', mono(37, 49, 'x op y', 'df-ok', TYPE.lead, 'middle')) +
    // the two rules on the right
    group('tf-kill-card', rect(76, 4, 80, 19) + text(108, 12, 'kill', 'df-danger df-heavy', TYPE.lead) +
      text(108, 19, 'delete from IN', '', TYPE.body) +
      `<rect x="80" y="8" width="24" height="11" rx="1.6" fill="none" stroke="${ROLE.danger}" stroke-width=".4" stroke-dasharray="1 .8"/>`) +
    group('tf-kill-why', text(80, 29, 'any expression using a', 'df-danger', TYPE.body)) +
    group('tf-gen-card', rect(76, 34, 80, 19) + text(80, 42, 'gen', 'df-ok df-heavy', TYPE.lead) +
      text(80, 49, 'add to OUT: x op y', '', TYPE.body)) +
    // painted after the cards, so a + b stays visible inside the kill card
    group('tf-old', mono(37, 13, 'a + b', '', TYPE.lead, 'middle')) +
    // the block equation, piece by piece so the two highlights sit on their terms
    group('tf-eq',
      `<rect x="61.3" y="${EQ - 5}" width="12.6" height="7.4" rx="1.2" fill="var(--pm-color-ok-soft)"/>` +
      `<rect x="103.7" y="${EQ - 5}" width="15.2" height="7.4" rx="1.2" fill="var(--pm-color-danger-soft)"/>` +
      mono(38, EQ, 'OUT[B] =') + mono(62.3, EQ, 'gen', 'df-ok') + mono(70.6, EQ + 1.5, 'B', 'df-ok', TYPE.small) +
      mono(75, EQ, '∪ (IN[B] −') + mono(104.7, EQ, 'kill', 'df-danger') + mono(115.7, EQ + 1.5, 'B', 'df-danger', TYPE.small) + mono(118.5, EQ, ')')))
  const { tl, q, T, D, hideAtStart, show, move } = tools(ctx)
  hideAtStart('.tf-assigned,.tf-rhs,.tf-kill-card,.tf-kill-why,.tf-gen-card,.tf-new,.tf-eq')
  ctx.root.querySelector('.tf-old')?.setAttribute('data-behind', '')
  ctx.root.querySelector('.tf-new')?.setAttribute('data-behind', '')
  // kill: the assigned variable first, then the rule, then a + b leaves IN for the kill card.
  show('.tf-assigned', 1, .04)
  show('.tf-kill-card', 1, .16); show('.tf-kill-why', 1, .26)
  tl.to(q('.tf-old text'), { fill: ctx.color('danger'), duration: D(1, .08) }, T(1, .36))
  move('.tf-old', 55, 0.5, 1, .44)
  // gen: the right-hand side is evaluated, then its expression drops into OUT.
  show('.tf-rhs', 2, .04)
  show('.tf-gen-card', 2, .14)
  show('.tf-new', 2, .32, { y: -19 })
  // equation: the two rules become one equation.
  show('.tf-eq', 3, .1)
  return tl
})
