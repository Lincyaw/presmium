import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, ring } from './lattice.ts'

const WORD={pair:'Every pair',subset:'Every subset',selection:'S = {{a}, {b}, {c}}',join:'⊔S = {a,b,c}',top:'Top: ⊤ = {a,b,c}',bottom:'Bottom: ⊥ = ∅',finite:'Every finite lattice',complete:'is complete',all:'All subsets, including ∅'}

export default gsapScene(ctx=>{
  frame(ctx.root,lattice('cl')+ring(1,'cl-a',ROLE.first)+ring(2,'cl-b',ROLE.second)+ring(3,'cl-c',ROLE.compare)+
    ring(7,'cl-top',ROLE.accent)+ring(0,'cl-bottom',ROLE.ok)+
    group('cl-pair',text(5,17,WORD.pair,'',TYPE.lead)+text(5,29,'S = {{a}, {b}}','',TYPE.body))+
    group('cl-subset',text(5,17,WORD.subset,'df5-heavy',TYPE.lead)+text(5,29,WORD.selection,'',TYPE.body))+
    group('cl-join',text(5,41,WORD.join,'df5-accent',TYPE.lead)+text(5,51,'⊓S = ∅','df5-ok',TYPE.lead))+
    group('cl-extrema',text(5,52,WORD.top,'df5-accent',TYPE.body)+text(5,63,WORD.bottom,'df5-ok',TYPE.body))+
    group('cl-finite',text(5,13,WORD.finite,'df5-heavy',TYPE.lead)+text(5,24,WORD.complete,'df5-heavy',TYPE.lead)+text(5,36,WORD.all,'df5-muted',TYPE.small))+
    `<circle class="cl-ta" cx="88" cy="42" r="1.5" fill="${ROLE.first}"/><circle class="cl-tb" cx="116" cy="42" r="1.5" fill="${ROLE.second}"/><circle class="cl-tc" cx="144" cy="42" r="1.5" fill="${ROLE.compare}"/>`)
  const{tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
  hideAtStart('.cl-c,.cl-top,.cl-bottom,.cl-subset,.cl-join,.cl-extrema,.cl-finite,.cl-ta,.cl-tb,.cl-tc')
  hide('.cl-pair',1,.02);show('.cl-subset',1,.22);show('.cl-c',1,.25)
  show('.cl-ta,.cl-tb,.cl-tc',1,.31)
  move('.cl-ta',23,-26,1,.45);move('.cl-tb',0,-26,1,.45);move('.cl-tc',-23,-26,1,.45)
  hide('.cl-ta,.cl-tb,.cl-tc',1,.70);show('.cl-top',1,.73);show('.cl-join',1,.79)
  hide('.cl-join',2,.04);show('.cl-bottom',2,.28);show('.cl-extrema',2,.54)
  hide('.cl-subset',3,.02);show('.cl-finite',3,.25)
  return tl
})
