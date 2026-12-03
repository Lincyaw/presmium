import { gsapScene } from '@lincyaw/addon-motion/scene'
import { CODES, EXPRESSIONS, GEN, KILL } from './data.ts'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const row = (prefix:string) => EXPRESSIONS.map((s,i)=>group(`${prefix}-${i}`,
  rect(62+i*18,19,16,9)+text(70+i*18,25.2,s,'df-mono',TYPE.body,'middle'))).join('')

export default gsapScene(ctx => {
  frame(ctx.root,
    rect(3,8,47,14,'le-hit',ROLE.sunk)+
    text(6,6,'B1','df-muted',TYPE.small)+text(6,17,CODES.B1[0],'df-mono',TYPE.lead)+
    text(6,34,'B2','df-muted',TYPE.small)+text(6,43,CODES.B2[0],'df-mono',TYPE.body)+text(6,50,CODES.B2[1],'df-mono',TYPE.body)+
    arrow('M25 23V30',25,30,'le-order')+
    text(62,10,'Expressions in U','df-muted',TYPE.small)+
    group('le-b1-stage',row('le-b1-candidate')+
      group('le-b1-gen',text(70,42,EXPRESSIONS[0],'df-mono df-ok',TYPE.lead,'middle'))+
      group('le-b1-kill-label',text(125,74,'kill: operands use y','df-danger',TYPE.small,'middle'))+
      group('le-b1-results',text(62,48,`gen[B1]  ${GEN.B1}`,'df-mono df-ok',TYPE.body)+text(62,55,`kill[B1] ${KILL.B1}`,'df-mono df-danger',TYPE.body)))+
    group('le-b2-stage',row('le-b2-candidate')+
      group('le-b2-gen-z',text(88,42,EXPRESSIONS[1],'df-mono df-ok',TYPE.lead,'middle'))+
      group('le-b2-gen-e',text(124,42,EXPRESSIONS[3],'df-mono df-ok',TYPE.lead,'middle'))+
      group('le-b2-kill-label',text(84,74,'kill: operand p','df-danger',TYPE.small,'middle'))+
      group('le-b2-results',text(62,48,`gen[B2]  ${GEN.B2}`,'df-mono df-ok',TYPE.body)+text(62,55,`kill[B2] ${KILL.B2}`,'df-mono df-danger',TYPE.body)))+
    group('le-b1-label',text(6,68,'y assignment','df-accent',TYPE.body))+
    group('le-b2-label',text(6,68,'p assignment','df-accent',TYPE.body)))
  const {tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
  hideAtStart('.le-b1-gen,.le-b1-kill-label,.le-b1-results,.le-b1-label,.le-b2-stage,.le-b2-gen-z,.le-b2-gen-e,.le-b2-kill-label,.le-b2-results,.le-b2-label')
  show('.le-b1-label',1,.02)
  for(const i of [2,4]){
    tl.to(q(`.le-b1-candidate-${i} text`),{fill:ctx.color('danger'),duration:D(1,.1)},T(1,.05))
    move(`.le-b1-candidate-${i}`,0,39,1,.18+(i===4?.15:0))
  }
  show('.le-b1-kill-label',1,.38)
  show('.le-b1-gen',1,.48,{x:-15,y:-25})
  show('.le-b1-results',1,.72)
  hide('.le-b1-stage,.le-b1-label',2,.02)
  move('.le-hit',0,26,2,.09)
  tl.to(q('.le-hit'),{attr:{height:23},duration:D(2,.22)},T(2,.09))
  show('.le-b2-stage',2,.28)
  // B2's facts are derived from its two statements in source order.
  show('.le-b2-label',3,.02)
  tl.to(q('.le-b2-candidate-0 text'),{fill:ctx.color('danger'),duration:D(3,.1)},T(3,.05))
  move('.le-b2-candidate-0',0,39,3,.15)
  show('.le-b2-kill-label',3,.35)
  show('.le-b2-gen-z',3,.28,{x:-32,y:1})
  show('.le-b2-gen-e',3,.5,{x:-68,y:8})
  show('.le-b2-results',3,.77)
  return tl
})
