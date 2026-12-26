import { gsapScene } from '@lincyaw/addon-motion/scene'
import { PROGRAM, code } from './data.ts'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

// Source pp.40–46. Every expression is checked at source level; no runtime continuation is implied.
const WORDS = { statement: 'Statement', sign: 'Sign', transfer: 'Transfer', indexY: 'index y:', indexA: 'index a:' }
const Y = (i: number) => 14 + 7.7 * i
const token = (x: number, y: number, value: string, cls: string, role = ROLE.abstract) => group(cls,
  `<rect x="${x}" y="${y - 4.6}" width="12" height="6.6" rx="1.4" fill="${ROLE.surface}" stroke="${role}" stroke-width=".6"/>` + text(x + 6, y + .1, value, '', TYPE.body, 'middle'))
const uses = [
  { key: 'a', left: '+', right: '−', fromL: 0, fromR: 1, out: '⊤', row: 3, operator: '+' },
  { key: 'b', left: '0', right: '−', fromL: 2, fromR: 1, out: '0', row: 4, operator: '/' },
  { key: 'c', left: '⊤', right: '0', fromL: 3, fromR: 4, out: '⊥', row: 5, operator: '/' },
]
export default gsapScene(ctx => {
  const { root, gsap } = ctx
  frame(root,
    text(8, 6, WORDS.statement, 'df-muted', TYPE.small) + text(94, 6, WORDS.sign, 'df-muted', TYPE.small, 'middle') + text(131, 6, WORDS.transfer, 'df-muted', TYPE.small, 'middle') +
    `<rect class="wk-highlight" x="5" y="${Y(0)-4.9}" width="52" height="22.3" rx="1.4" fill="${ROLE.sunk}" stroke="${ROLE.accent}" stroke-width=".5"/>` +
    code(PROGRAM, 8, Y(0), 7.7) +
    ['+', '−', '0'].map((s, i) => token(50, Y(i), s, `wk-constant wk-constant-${i}`)).join('') +
    uses.map(r => token(88, Y(r.fromL), r.left, `wk-use wk-${r.key}-left`) + token(88, Y(r.fromR), r.right, `wk-use wk-${r.key}-right`) + token(125, 46, r.out, `wk-output wk-output-${r.key}`, r.key === 'c' ? ROLE.danger : ROLE.abstract)).join('') +
    group('wk-operator', text(132, 31, '+', 'df-mono', TYPE.lead, 'middle') + arrow('M131 35V39', 131, 39, 'wk-result-arrow', ROLE.accent)) +
    group('wk-denominator', `<rect x="138" y="24.8" width="14" height="8.6" rx="2" fill="none" stroke="${ROLE.danger}" stroke-width=".8"/>`) +
    token(88, Y(1), '−', 'wk-index-y', ROLE.negative) + token(88, Y(3), '⊤', 'wk-index-a') +
    token(88, Y(6), '⊥', 'wk-p', ROLE.danger) + token(88, Y(7), '⊥', 'wk-q', ROLE.danger) +
    group('wk-index-labels', text(110, Y(6), WORDS.indexY, 'df-muted', TYPE.small) + text(110, Y(7), WORDS.indexA, 'df-muted', TYPE.small)) +
    group('wk-y-verdict', text(60, Y(6), 'Negative', 'df-danger', TYPE.small)) +
    group('wk-a-verdict', text(60, Y(7), 'May be negative', 'df-warn', TYPE.small)))
  // Operand and index copies deliberately depart from the still-visible source sign.
  root.querySelectorAll('.wk-use, .wk-index-y, .wk-index-a').forEach(el => el.setAttribute('data-behind', ''))
  const { tl, q, T, D, hideAtStart, show, hide } = tools(ctx)
  hideAtStart('.wk-constant, .wk-use, .wk-output, .wk-operator, .wk-denominator, .wk-index-y, .wk-index-a, .wk-index-labels, .wk-p, .wk-q, .wk-y-verdict, .wk-a-verdict')
  for (let i = 0; i < 3; i++) {
    show(`.wk-constant-${i}`, 0, .02 + .06 * i)
    tl.to(q(`.wk-constant-${i}`), { x: 38, duration: D(0, .18), ease: 'power2.inOut' }, T(0, .11 + .06 * i))
  }
  uses.forEach((r, i) => {
    const k = i + 1
    if (i > 0) hide(`.wk-${uses[i-1]!.key}-left, .wk-${uses[i-1]!.key}-right, .wk-operator`, k, 0)
    tl.to(q('.wk-highlight'), { attr: { y: Y(r.row)-4.9, height: 7.2 }, duration: D(k, .16), ease: 'power2.inOut' }, T(k, .02))
    tl.set(q('.wk-operator > text'), { textContent: r.operator }, T(k, .1))
    show('.wk-operator', k, .12)
    show(`.wk-${r.key}-left, .wk-${r.key}-right`, k, .03)
    tl.to(q(`.wk-${r.key}-left`), { x: 25, y: 29-Y(r.fromL), duration: D(k, .19), ease: 'power2.inOut' }, T(k, .08))
    tl.to(q(`.wk-${r.key}-right`), { x: 51, y: 29-Y(r.fromR), duration: D(k, .19), ease: 'power2.inOut' }, T(k, .08))
    if (r.key === 'c') show('.wk-denominator', k, .28)
    tl.set(q(`.wk-output-${r.key}`), { opacity: 1 }, T(k, .31))
    tl.to(q(`.wk-output-${r.key}`), { x: -37, y: Y(r.row)-46, duration: D(k, .17), ease: 'power2.inOut' }, T(k, .33))
  })
  hide('.wk-c-left, .wk-c-right, .wk-operator, .wk-denominator', 4, 0)
  tl.to(q('.wk-highlight'), { attr: { y: Y(6)-4.9, height: 15 }, duration: D(4, .16), ease: 'power2.inOut' }, T(4, .02))
  // Each index is checked in turn: its sign is carried to the check, then the access is marked undefined.
  show('.wk-index-labels', 4, .05)
  show('.wk-index-y', 4, .07)
  tl.to(q('.wk-index-y'), { x: 55, y: Y(6)-Y(1), duration: D(4, .2), ease: 'power2.inOut' }, T(4, .1))
  show('.wk-p, .wk-y-verdict', 4, .34, { x: 6 })
  show('.wk-index-a', 4, .44)
  tl.to(q('.wk-index-a'), { x: 55, y: Y(7)-Y(3), duration: D(4, .2), ease: 'power2.inOut' }, T(4, .47))
  show('.wk-q, .wk-a-verdict', 4, .71, { x: 6 })
  return tl
})
