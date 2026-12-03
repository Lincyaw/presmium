import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORD={join:'Join semilattice',meet:'Meet semilattice',every:'Every pair has',joinOp:'a join',meetOp:'a meet',lattice:'Both guarantees: a lattice'}
const dot=(x:number,y:number,cls:string,role:string)=>`<circle class="${cls}" cx="${x}" cy="${y}" r="1.7" fill="${role}"/>`
const n=(x:number,y:number,s:string)=>rect(x-10,y-4,20,8)+text(x,y+1.2,s,'',TYPE.body,'middle')

export default gsapScene(ctx=>{
  frame(ctx.root,
    group('sl-join',text(40,8,WORD.join,'df5-accent',TYPE.lead,'middle')+`<path d="M24 43L39 25M56 43L41 25" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`+n(24,47,'x')+n(56,47,'y')+group('sl-join-result',n(40,20,'x ⊔ y'))+dot(24,40,'sl-ja',ROLE.first)+dot(56,40,'sl-jb',ROLE.second)+group('sl-descriptor',text(40,64,WORD.every,'df5-muted',TYPE.small,'middle')+text(40,71,WORD.joinOp,'df5-accent',TYPE.body,'middle')))+
    group('sl-meet',text(120,8,WORD.meet,'df5-ok',TYPE.lead,'middle')+`<path d="M104 25L119 43M136 25L121 43" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`+n(104,20,'x')+n(136,20,'y')+group('sl-meet-result',n(120,48,'x ⊓ y'))+dot(104,27,'sl-ma',ROLE.first)+dot(136,27,'sl-mb',ROLE.second)+group('sl-descriptor',text(120,64,WORD.every,'df5-muted',TYPE.small,'middle')+text(120,71,WORD.meetOp,'df5-ok',TYPE.body,'middle')))+
    group('sl-bracket',`<path d="M5 57V60H155V57" fill="none" stroke="${ROLE.accent}" stroke-width=".7"/>`)+
    group('sl-both',rect(34,61,92,13)+text(80,70,WORD.lattice,'df5-heavy',TYPE.lead,'middle')))
  const{tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
  hideAtStart('.sl-meet,.sl-join-result,.sl-meet-result,.sl-bracket,.sl-both')
  move('.sl-ja',12,-16,0,.12);move('.sl-jb',-12,-16,0,.38)
  hide('.sl-ja,.sl-jb',0,.64);show('.sl-join-result',0,.72)
  show('.sl-meet',1,.05)
  move('.sl-ma',12,15,1,.22);move('.sl-mb',-12,15,1,.48)
  hide('.sl-ma,.sl-mb',1,.71);show('.sl-meet-result',1,.78)
  hide('.sl-descriptor',2,.02);show('.sl-bracket',2,.22);show('.sl-both',2,.48)
  return tl
})
