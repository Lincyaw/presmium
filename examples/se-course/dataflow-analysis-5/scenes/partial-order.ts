import { gsapScene } from '@lincyaw/addon-motion/scene'
import { card, frame, group, line, node, pathArrow, ROLE, text, tools, TYPE } from './kit.ts'

// Page `partial-order`: the three properties of ⊑, one panel each, then the name (P, ⊑).
// An arrow from u to v means u ⊑ v.
const X0 = [4, 56, 108], W = 48
const panel = (i: number, n: string, title: string, rule: string) => card(X0[i]!, 3, W, 56) +
  text(X0[i]! + 4, 11, n, 'df5-muted', TYPE.body) + text(X0[i]! + 10, 11, title, 'df5-heavy', TYPE.lead) +
  text(X0[i]! + W / 2, 47, rule, '', TYPE.body, 'middle')
const box = (x: number, y: number, s: string, role: string, soft: string) => node(x, y, s, '', { w: 11, h: 9, size: TYPE.lead, role, fill: soft, sw: .6 })

export default gsapScene(ctx => {
  const a = X0[0]! + W / 2, b = X0[1]! + W / 2, c = X0[2]! + W / 2
  frame(ctx.root,
    group('po-reflexive', panel(0, '(1)', 'Reflexivity', '∀x ∈ P,  x ⊑ x') + box(a, 31, 'x', ROLE.first, ROLE.firstSoft)) +
    pathArrow(`M${a + 3} 26.5C${a + 14} 14 ${a - 14} 14 ${a - 3.2} 26.2`, a - 4.5, 24.5, a - 3.2, 26.4, 'po-self', ROLE.accent, .6) +
    group('po-antisymmetric', panel(1, '(2)', 'Antisymmetry', 'x ⊑ y ∧ y ⊑ x ⟹ x = y') + box(b - 11, 31, 'x', ROLE.first, ROLE.firstSoft) + box(b + 11, 31, 'y', ROLE.second, ROLE.secondSoft)) +
    pathArrow(`M${b - 11} 26.5V22H${b + 11}V26.3`, b + 11, 24, b + 11, 26.4, 'po-forward', ROLE.accent, .6) +
    pathArrow(`M${b + 11} 35.5V40H${b - 11}V35.7`, b - 11, 38, b - 11, 35.6, 'po-back', ROLE.accent, .6) +
    group('po-equal', text(b, 55, 'x = y', 'df5-ok df5-heavy', TYPE.lead, 'middle')) +
    group('po-transitive', panel(2, '(3)', 'Transitivity', 'x ⊑ y ∧ y ⊑ z ⟹ x ⊑ z') +
      box(c - 16, 33, 'x', ROLE.first, ROLE.firstSoft) + box(c, 33, 'y', ROLE.second, ROLE.secondSoft) + box(c + 16, 33, 'z', ROLE.compare, ROLE.compareSoft)) +
    line(c - 10.3, 33, c - 5.7, 33, 'po-xy', ROLE.line, .5) + line(c + 5.7, 33, c + 10.3, 33, 'po-yz', ROLE.line, .5) +
    pathArrow(`M${c - 16} 28.5V22H${c + 16}V28.3`, c + 16, 26, c + 16, 28.4, 'po-shortcut', ROLE.accent, .6) +
    group('po-derived', text(c, 55, 'x ⊑ z', 'df5-ok df5-heavy', TYPE.lead, 'middle')) +
    group('po-name', card(4, 62, 152, 12) + text(80, 70, 'poset  (P, ⊑):  a set P with a partial order ⊑', 'df5-heavy', TYPE.lead, 'middle')),
  )
  const { tl, hideAtStart, show, draw } = tools(ctx)
  hideAtStart('.po-reflexive,.po-antisymmetric,.po-transitive,.po-equal,.po-derived,.po-name,.po-self,.po-forward,.po-back,.po-xy,.po-yz,.po-shortcut')
  show('.po-reflexive', 0, .04); show('.po-self', 0, .3); draw('.po-self', 0, .3)
  show('.po-antisymmetric', 1, .04)
  show('.po-forward', 1, .2); draw('.po-forward', 1, .2); show('.po-back', 1, .45); draw('.po-back', 1, .45); show('.po-equal', 1, .78)
  show('.po-transitive', 2, .04)
  show('.po-xy', 2, .18); draw('.po-xy', 2, .18); show('.po-yz', 2, .36); draw('.po-yz', 2, .36)
  show('.po-shortcut', 2, .56); draw('.po-shortcut', 2, .56); show('.po-derived', 2, .82)
  show('.po-name', 3, .12)
  return tl
})
