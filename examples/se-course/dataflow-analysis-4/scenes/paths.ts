import { gsapScene } from '@lincyaw/addon-motion/scene'
import { diamond } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const fact=(cls:string,x:number,y:number,s='e¹⁶*x',role=ROLE.ok)=>group(cls,`<rect x="${x}" y="${y}" width="22" height="6" rx="1" fill="${ROLE.surface}" stroke="${role}" stroke-width=".5"/>`+text(x+11,y+4.2,s,'df-mono',TYPE.small,'middle'))
export default gsapScene(ctx=>{
  frame(ctx.root,diamond('pa')+
    fact('pa-old-left',49,20)+fact('pa-right-fact',78,20)+fact('pa-new-left',5,48)+
    group('pa-top-note',text(126,13,'Evaluate','df-ok',TYPE.body))+
    group('pa-kill-note',text(126,30,'Redefine x','df-danger',TYPE.body))+
    group('pa-gen-note',text(126,42,'Recompute','df-ok',TYPE.body))+
    group('pa-intersection',text(63,53,'∩','df-accent',TYPE.big,'middle'))+
    group('pa-available',text(126,62,'Available','df-ok',TYPE.body))+
    group('pa-temp-top',text(63,14,'t = e¹⁶ * x','df-mono',TYPE.body,'middle'))+
    group('pa-temp-left',text(5,42,'t = e¹⁶ * x','df-mono',TYPE.body))+
    group('pa-temp-join',text(63,66,'c = t','df-mono df-ok',TYPE.body,'middle'))+
    group('pa-save-note',text(126,72,'Reuse t','df-ok',TYPE.body)))
  const {tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
  hideAtStart('.pa-old-left,.pa-right-fact,.pa-new-left,.pa-kill-note,.pa-gen-note,.pa-intersection,.pa-available,.pa-temp-top,.pa-temp-left,.pa-temp-join,.pa-save-note')
  show('.pa-old-left,.pa-right-fact',0,.12)
  move('.pa-old-left',-41,4,0,.32);move('.pa-right-fact',18,19,0,.32)
  show('.pa-kill-note',1,.12)
  tl.to(q('.pa-left text:first-of-type'),{fill:ctx.color('danger'),duration:D(1,.17)},T(1,.16))
  tl.to(q('.pa-old-left'),{opacity:0,y:13,duration:D(1,.22),ease:'power2.in'},T(1,.37))
  show('.pa-gen-note',2,.10);show('.pa-new-left',2,.36,{y:-5})
  move('.pa-new-left',27,2,3,.06);move('.pa-right-fact',-6,30,3,.33)
  show('.pa-intersection',3,.56);show('.pa-available',3,.72)
  hide('.pa-new-left,.pa-right-fact,.pa-intersection',4,0)
  hide('.pa-top text,.pa-left > text:nth-of-type(2),.pa-join text',4,.05)
  show('.pa-temp-top,.pa-temp-left',4,.21)
  show('.pa-temp-join',4,.59);show('.pa-save-note',4,.75)
  return tl
})
