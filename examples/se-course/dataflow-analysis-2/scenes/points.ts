import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, chip, arrow, tools } from './kit.ts'

export default gsapScene(ctx => {
  const { root }=ctx
  frame(root,`${text(5,8,'Program point','rd-muted',TYPE.lead)}
    ${text(6,20,'IN[s1]','rd-mono',TYPE.body)}${rect(36,24,36,12)}${text(64,32,'s1','rd-mono',TYPE.lead,'middle')}
    ${arrow('M54 17V24',54,24,'pt-in')}${group('pt-out',`${arrow('M54 36V43',54,43,'pt-out-edge')}${text(6,43,'OUT[s1]','rd-mono',TYPE.body)}`)}
    ${group('pt-state',`<circle cx="54" cy="14" r="1.6" fill="${ROLE.fact}"/>`)}${text(61,16,'state','rd-fact',TYPE.small)}
    ${group('pt-second',`${rect(36,52,36,12)}${text(64,60,'s2','rd-mono',TYPE.lead,'middle')}${text(6,52,'IN[s2]','rd-mono',TYPE.body)}${text(6,73,'OUT[s2]','rd-mono',TYPE.body)}${arrow('M54 43V52',54,52,'pt-link')}${arrow('M54 64V73',54,73,'pt-out2')}`)}
    ${group('pt-join',`${text(104,8,'Merge','rd-heavy',TYPE.lead)}${rect(94,16,23,10)}${text(105.5,23,'P1','rd-mono',TYPE.body,'middle')}${rect(133,16,23,10)}${text(144.5,23,'P2','rd-mono',TYPE.body,'middle')}${arrow('M105 26L125 43',125,43,'pt-left')}${arrow('M145 26L125 43',125,43,'pt-right')}${rect(113,43,24,12)}${text(125,51,'s','rd-mono',TYPE.lead,'middle')}${text(125,67,'IN[s] = meet(OUT[P])','rd-mono',TYPE.small,'middle')}`)}
    ${chip(99,29,'a','pt-a',ROLE.fact,10)}${chip(139,29,'b','pt-b',ROLE.fact,10)}`)
  const {tl,q,T,D,hideAtStart,show,move,draw}=tools(ctx)
  hideAtStart('.pt-out,.pt-second,.pt-join,.pt-a,.pt-b')
  draw('.pt-in',0,.08)
  move('.pt-state',0,28,1,.08)
  show('.pt-out',1,.27)
  show('.pt-second',2,.03)
  move('.pt-state',0,55,2,.18)
  tl.to(q('.pt-state'),{opacity:0,duration:D(3,.06)},T(3,0))
  show('.pt-join',3,.10)
  show('.pt-a',3,.11);move('.pt-a',16,8,3,.20)
  show('.pt-b',3,.36);move('.pt-b',-14,8,3,.44)
  return tl
})
