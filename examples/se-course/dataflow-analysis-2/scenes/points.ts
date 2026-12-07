import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, card, group, dot, arrow, edge, tools } from './kit.ts'

// Three panels side by side: a straight sequence, a branch, a join.
// Each statement is a card; a dot is a state sitting on a program point.
const S = (x: number, y: number, label: string, cls = '') => group(cls, `${card(x, y, 22, 10)}${text(x + 11, y + 6.6, label, 'rd-mono', TYPE.lead, 'middle')}`)
const panel = (x: number, label: string, cls: string) => group(cls, `${edge(`M${x} 13H${x + 46}`, '', ROLE.line)}${text(x, 9.5, label, 'rd-heavy', TYPE.lead)}`)
export default gsapScene(ctx => {
  const { root } = ctx
  frame(root, `
    ${panel(4, 'Sequence', 'pt-p1')}
    ${S(16, 24, 's1')}
    ${arrow('M27 16V24', 27, 24, 'pt-in')}
    ${group('pt-point', `${edge('M30 18H36', '', ROLE.muted)}${text(37, 19.2, 'program point', 'rd-muted', TYPE.small)}`)}
    ${text(14, 19.2, 'IN[s1]', 'rd-mono', TYPE.body, 'end')}
    ${group('pt-out', `${arrow('M27 34V44', 27, 44, 'pt-out-edge')}${text(25, 40.6, 'OUT[s1]', 'rd-mono', TYPE.body, 'end')}`)}
    ${group('pt-second', `${S(16, 44, 's2')}${arrow('M27 54V62', 27, 62, 'pt-out2')}${text(29, 40.6, '= IN[s2]', 'rd-mono rd-accent', TYPE.body)}${text(4, 70, 'IN[s2] = OUT[s1]', 'rd-mono rd-accent', TYPE.body)}`)}
    ${dot(27, 17, 'pt-state')}
    ${group('pt-branch', `${panel(57, 'Branch', '')}${S(69, 24, 's1')}${S(58, 46, 's2')}${S(82, 46, 's3')}${arrow('M76 34L69 46', 69, 46, '')}${arrow('M84 34L93 46', 93, 46, '')}
      ${text(57, 64, 'IN[s2] = IN[s3]', 'rd-mono rd-accent', TYPE.body)}${text(57, 70, '      = OUT[s1]', 'rd-mono rd-accent', TYPE.body)}`)}
    ${dot(80, 36, 'pt-b-left')}${dot(80, 36, 'pt-b-right')}
    ${group('pt-join', `${panel(110, 'Join', '')}${S(110, 24, 's1')}${S(134, 24, 's3')}${S(122, 46, 's2')}${arrow('M121 34L129 46', 129, 46, '')}${arrow('M145 34L137 46', 137, 46, '')}
      ${text(110, 64, 'IN[s2] =', 'rd-mono rd-accent', TYPE.body)}${text(110, 70, 'OUT[s1] ∧ OUT[s3]', 'rd-mono rd-accent', TYPE.body)}`)}
    ${dot(121, 36, 'pt-j-left')}${dot(145, 36, 'pt-j-right', ROLE.ok)}
    ${group('pt-meet', `${card(128, 1, 30, 9, '', ROLE.accent)}${text(143, 7.3, '∧ meet: ∪, ∩, …', 'rd-accent', TYPE.small, 'middle')}`)}`)
  const { tl, hideAtStart, show, hide, move, draw } = tools(ctx)
  hideAtStart('.pt-out,.pt-second,.pt-branch,.pt-b-left,.pt-b-right,.pt-join,.pt-j-left,.pt-j-right,.pt-meet')
  draw('.pt-in', 0, .08)
  // transform: the state passes through s1 and lands on the point after it.
  move('.pt-state', 0, 22, 1, .08, .7)
  show('.pt-out', 1, .30)
  // sequence: s2 hangs from the same point, which gets its second name.
  show('.pt-second', 2, .06)
  move('.pt-state', 0, 42, 2, .24, .6)
  // branch: the state is copied to both successors.
  hide('.pt-state', 3, 0)
  show('.pt-branch', 3, .06)
  show('.pt-b-left,.pt-b-right', 3, .22)
  move('.pt-b-left', -11, 9, 3, .28, .6)
  move('.pt-b-right', 13, 9, 3, .28, .6)
  // join: two different states meet at s2's input.
  show('.pt-join', 4, .06)
  show('.pt-j-left,.pt-j-right', 4, .20)
  move('.pt-j-left', 8, 9, 4, .26, .6)
  move('.pt-j-right', -8, 9, 4, .40, .6)
  show('.pt-meet', 4, .58)
  return tl
})
