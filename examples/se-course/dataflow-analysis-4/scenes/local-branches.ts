import { gsapScene } from '@lincyaw/addon-motion/scene'
import { CODES, EXPRESSIONS, GEN, KILL } from './data.ts'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const fact=(cls:string,x:number,y:number,s:string)=>group(cls,rect(x-10,y-6,20,9)+text(x,y,s,'df-mono',TYPE.body,'middle'))
export default gsapScene(ctx => {
  frame(ctx.root,
    text(5,5,'B4: left branch','df-muted',TYPE.small)+
    rect(3,12,52,7,'lb-hit',ROLE.sunk)+text(6,17,CODES.B4[0],'df-mono',TYPE.lead)+text(6,25,CODES.B4[1],'df-mono',TYPE.lead)+
    text(101,5,'B3: right branch','df-muted',TYPE.small)+text(102,17,CODES.B3[0],'df-mono',TYPE.lead)+
    group('lb-b3-stage',fact('lb-b3-old',112,35,EXPRESSIONS[1])+fact('lb-b3-new',143,35,EXPRESSIONS[4])+
      arrow('M120 34H131',131,34,'lb-b3-op',ROLE.accent,'right')+
      text(102,50,'kill z/5','df-danger',TYPE.body)+text(102,58,'gen y+3','df-ok',TYPE.body))+
    group('lb-b4-stage',fact('lb-b4-old',17,40,EXPRESSIONS[3])+fact('lb-b4-product',47,40,EXPRESSIONS[2])+
      fact('lb-b4-regenerated',77,40,EXPRESSIONS[3])+
      group('lb-kill-mark',text(17,57,'kill','df-danger',TYPE.body,'middle'))+
      group('lb-regen-label',text(77,57,'Regenerate','df-ok',TYPE.body,'middle')))+
    group('lb-sets',text(5,67,`B4 gen ${GEN.B4}   kill ${KILL.B4}`,'df-mono',TYPE.body)+
      text(94,67,`B3 gen ${GEN.B3}`,'df-mono',TYPE.body)+text(94,74,`   kill ${KILL.B3}`,'df-mono',TYPE.body)))
  const {tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
  hideAtStart('.lb-hit,.lb-b3-new,.lb-b4-stage,.lb-b4-product,.lb-b4-regenerated,.lb-kill-mark,.lb-regen-label,.lb-sets')
  ctx.gsap.set(q('.lb-b3-old text'),{fill:ctx.color('danger')})
  move('.lb-b3-old',0,8,0,.1)
  hide('.lb-b3-old',0,.38)
  show('.lb-b3-new',0,.45,{x:-12,y:-18})
  tl.to(q('.lb-b3-new text'),{fill:ctx.color('ok'),duration:D(0,.1)},T(0,.58))
  show('.lb-hit,.lb-b4-stage',1,.03)
  // x changes first: the old e⁷*x fact is removed before q recomputes it.
  tl.to(q('.lb-b4-old text'),{fill:ctx.color('danger'),duration:D(1,.1)},T(1,.08))
  move('.lb-b4-old',0,10,1,.18)
  show('.lb-kill-mark',1,.4)
  show('.lb-b4-product',1,.45,{x:15,y:-23})
  tl.to(q('.lb-b4-product text'),{fill:ctx.color('ok'),duration:D(1,.1)},T(1,.6))
  hide('.lb-b4-old',2,.02)
  move('.lb-hit',0,8,2,.05)
  show('.lb-b4-regenerated',2,.27,{x:-14,y:-15})
  tl.to(q('.lb-b4-regenerated text'),{fill:ctx.color('ok'),duration:D(2,.1)},T(2,.5))
  show('.lb-regen-label',2,.57)
  show('.lb-sets',3,.16,{y:3})
  return tl
})
