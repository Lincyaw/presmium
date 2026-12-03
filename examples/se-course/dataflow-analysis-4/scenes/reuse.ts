import { gsapScene } from '@lincyaw/addon-motion/scene'
import { diamond } from './data.ts'
import { frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const fact=(cls:string,x:number,y:number,s='e¹⁶*x',role=ROLE.ok)=>group(cls,`<rect x="${x}" y="${y}" width="22" height="6" rx="1" fill="${ROLE.surface}" stroke="${role}" stroke-width=".5"/>`+text(x+11,y+4.2,s,'df-mono',TYPE.small,'middle'))
export default gsapScene(ctx=>{
  frame(ctx.root,diamond('ru')+
    group('ru-question',text(113,65,'Reuse?','df-accent',TYPE.lead))+
    fact('ru-left-old',48,20)+fact('ru-token-left',8,48)+fact('ru-right-fact',93,38)+
    group('ru-guarantee',text(126,18,'Every path','df-ok',TYPE.body)+text(126,26,'Operands','',TYPE.body)+text(126,32,'preserved','',TYPE.body))+
    group('ru-available',text(126,48,'Available','df-ok',TYPE.body))+
    group('ru-temp-top',text(63,14,'t = e¹⁶ * x','df-mono',TYPE.body,'middle'))+
    group('ru-temp-left',text(5,42,'t = e¹⁶ * x','df-mono',TYPE.body))+
    group('ru-temp-join',text(63,66,'c = t','df-mono df-ok',TYPE.body,'middle'))+
    fact('ru-t-left',38,49,'t',ROLE.concrete)+fact('ru-t-right',66,49,'t',ROLE.abstract))
  const {tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
  hideAtStart('.ru-left-old,.ru-token-left,.ru-right-fact,.ru-guarantee,.ru-available,.ru-temp-top,.ru-temp-left,.ru-temp-join,.ru-t-left,.ru-t-right')
  // The left path invalidates the first evaluation, then supplies its own last evaluation.
  show('.ru-left-old',1,.02);move('.ru-left-old',-35,5,1,.10)
  tl.to(q('.ru-left-old'),{opacity:0,duration:D(1,.08)},T(1,.34))
  show('.ru-token-left',1,.48);show('.ru-right-fact',1,.10,{y:-16})
  hide('.ru-question',2,0)
  move('.ru-token-left',31,1,2,.08);move('.ru-right-fact',-26,11,2,.34)
  show('.ru-guarantee',2,.61);show('.ru-available',2,.75)
  hide('.ru-token-left,.ru-right-fact',3,0)
  // Keep the same blocks while replacing their assignments, without two readable labels crossing.
  hide('.ru-top text,.ru-left > text:nth-of-type(2),.ru-join text',3,.04)
  show('.ru-temp-top,.ru-temp-left',3,.20)
  show('.ru-t-left',3,.35,{x:-30,y:-2});show('.ru-t-right',3,.35,{x:28,y:-12})
  move('.ru-t-left',10,3,3,.53);move('.ru-t-right',-10,3,3,.53)
  hide('.ru-t-left,.ru-t-right',3,.78);show('.ru-temp-join',3,.87)
  return tl
})
