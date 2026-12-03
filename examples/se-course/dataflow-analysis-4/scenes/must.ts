import { gsapScene } from '@lincyaw/addon-motion/scene'
import { diamond } from './data.ts'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx=>{
  frame(ctx.root,diamond('mu','missing')+
    group('mu-left-empty',text(16,53,'∅','df-mono df-danger',TYPE.lead))+
    group('mu-right-fact',rect(96,40,25,7)+text(108.5,45,'e¹⁶*x','df-mono df-ok',TYPE.small,'middle'))+
    group('mu-intersection',text(63,49,'∩','df-accent',TYPE.big,'middle'))+
    group('mu-result',text(63,55,'∅','df-danger',TYPE.lead,'middle'))+
    group('mu-no',text(128,62,'No reuse','df-danger',TYPE.body))+
    group('mu-same-top',text(63,14,'a = e¹⁶ * x  (x = 3)','df-mono',TYPE.body,'middle'))+
    group('mu-same-left',text(5,37,'x = 3','df-mono df-danger',TYPE.body))+
    group('mu-same-note',text(126,15,'x already 3','',TYPE.body)+text(126,28,'Same value','df-ok',TYPE.body)+text(126,40,'Fact killed','df-danger',TYPE.body))+
    group('mu-subset',`<ellipse cx="74" cy="35" rx="60" ry="27" fill="${ROLE.sunk}" stroke="${ROLE.line}" stroke-width=".5"/>`+
      text(74,19,'Safe reuse opportunities','',TYPE.body,'middle')+
      `<ellipse cx="73" cy="42" rx="39" ry="14" fill="${ROLE.surface}" stroke="${ROLE.ok}" stroke-width=".8"/>`+
      text(73,40,'Proved available','df-ok',TYPE.body,'middle')+text(73,48,'Guaranteed facts','',TYPE.small,'middle')+
      text(80,74,'Must analysis: safe under-approximation','df-accent',TYPE.lead,'middle')))
  const {tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
  hideAtStart('.mu-intersection,.mu-result,.mu-no,.mu-same-top,.mu-same-left,.mu-same-note,.mu-subset')
  move('.mu-left-empty',22,-5,1,.05);move('.mu-right-fact',-20,4,1,.31)
  show('.mu-intersection',1,.52);show('.mu-result',1,.67);show('.mu-no',1,.80)
  // Same-value assignment in the source still kills the syntactic availability fact.
  hide('.mu-top text,.mu-left text',2,.04)
  show('.mu-same-top,.mu-same-left',2,.20);show('.mu-same-note',2,.47)
  hide('.mu-diamond,.mu-left-empty,.mu-right-fact,.mu-intersection,.mu-result,.mu-no,.mu-same-top,.mu-same-left,.mu-same-note',3,0)
  show('.mu-subset',3,.22)
  return tl
})
