import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, chip, arrow, edge, tools } from './kit.ts'

// The path sketch illustrates PDF25–28; the dummy-definition sketch is separate
// from the eight real definitions and the empty Entry boundary used later.
export default gsapScene(ctx=>{
  const {root}=ctx
  const path=`${rect(57,8,46,12,'',ROLE.fact)}${text(80,16,'d: v = …','rd-mono',TYPE.lead,'middle')}${text(109,16,'Definition','rd-muted',TYPE.small)}
    ${rect(57,59,46,12)}${text(109,67,'point q','',TYPE.lead)}
    ${arrow('M65 20L31 32V48L65 59',65,59,'reach-clear')}
    ${group('reach-right',`${arrow('M95 20L127 32V48L95 59',95,59,'reach-other')}${rect(108,33,39,12,'',ROLE.danger)}${text(127.5,41,'v = …','rd-mono',TYPE.body,'middle')}`)}
    ${chip(25,26,'d','reach-survivor',ROLE.fact,10)}
    ${chip(109,22,'d','reach-blocked',ROLE.fact,10)}
    ${group('reach-cross',edge('M114 46L123 54M123 46L114 54','',ROLE.danger))}
    ${group('reach-answer',`${text(6,72,'At least one clear path','rd-ok',TYPE.body)}`)}`
  frame(root,`${group('reach-main',path)}
    ${group('reach-undefined',`${text(5,8,'Possible use before definition','rd-heavy',TYPE.lead)}${text(5,16,'Separate boundary condition · illustrative','rd-muted',TYPE.small)}
    ${rect(7,25,50,13,'',ROLE.warn)}${text(32,33,'Entry: undefined(v)','rd-mono',TYPE.small,'middle')}${arrow('M57 31H86',86,31,'reach-u-route','right')}${rect(86,25,65,13)}${text(118.5,33,'use(v)','rd-mono',TYPE.lead,'middle')}
    ${group('reach-u-token',`<circle cx="57" cy="31" r="1.6" fill="${ROLE.warn}"/>`)}
    ${group('reach-warning',`${text(89,62,'May be undefined','rd-warn',TYPE.lead)}${text(7,74,'Scope: one procedure · no aliases','rd-muted',TYPE.small)}`)}`)}`)
  const {tl,q,T,D,hideAtStart,show,move}=tools(ctx)
  hideAtStart('.reach-right,.reach-survivor,.reach-blocked,.reach-cross,.reach-answer,.reach-undefined,.reach-warning')
  show('.reach-survivor',1,.05)
  // The same labelled definition follows the left path into the target.
  move('.reach-survivor',0,16,1,.15)
  move('.reach-survivor',50,34,1,.34)
  show('.reach-right',2,.03);show('.reach-blocked',2,.11)
  move('.reach-blocked',3,19,2,.20)
  tl.to(q('.reach-blocked'),{opacity:.12,duration:D(2,.07)},T(2,.38))
  show('.reach-cross',2,.40);show('.reach-answer',2,.52)
  // Remove the first proof before introducing its independent diagnostic example.
  tl.to(q('.reach-main'),{opacity:0,duration:D(3,.07)},T(3,0))
  show('.reach-undefined',3,.13)
  move('.reach-u-token',29,0,3,.25)
  show('.reach-warning',3,.48)
  return tl
})
