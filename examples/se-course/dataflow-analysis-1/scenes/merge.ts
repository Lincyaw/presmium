import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cfg } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={incoming:'Incoming signs',join:'Merge',unknown:'y = ⊤',use:'x = +',result:'z = ⊤'}
const token=(cls:string,x:number,y:number,s:string,role:string)=>group(cls,`<circle cx="${x}" cy="${y}" r="3.4" fill="${ROLE.surface}" stroke="${role}" stroke-width=".5"/>`+text(x,y+1.4,s,'df-heavy',TYPE.lead,'middle'))
export default gsapScene(ctx=>{
 frame(ctx.root,cfg('mg')+text(7,11,WORDS.incoming,'df-muted',TYPE.small)+
  text(7,23,'true: y = +','',TYPE.lead)+text(7,33,'false: y = −','',TYPE.lead)+
  token('mg-plus',91,42,'+',ROLE.abstract)+token('mg-minus',141,42,'−',ROLE.negative)+
  group('mg-join-label',text(7,46,WORDS.join,'df-accent',TYPE.body))+
  group('mg-unknown',text(7,56,WORDS.unknown,'df-heavy',TYPE.big))+
  group('mg-use',text(7,65,WORDS.use,'df-muted',TYPE.body))+
  group('mg-result',text(116,70,WORDS.result,'df-accent',TYPE.lead,'middle')))
 const {tl,q,T,D,hideAtStart,show,move}=tools(ctx)
 hideAtStart('.mg-join-label,.mg-unknown,.mg-use,.mg-result')
 // The tokens occupy separate landing slots above the join; both remain readable.
 move('.mg-plus',18,5,1,.08)
 move('.mg-minus',-18,5,1,.43)
 // Only after the two arrivals can the estimate replace them.
 tl.to(q('.mg-minus'),{opacity:0,duration:D(2,.07)},T(2,.04))
 move('.mg-plus',25,5,2,.13)
 tl.set(q('.mg-plus text'),{textContent:'⊤'},T(2,.38))
 show('.mg-join-label',2,.4);show('.mg-unknown',2,.46)
 show('.mg-use',3,.04)
 tl.to(q('.mg-plus'),{y:14,opacity:0,duration:D(3,.2),ease:'power2.inOut'},T(3,.17))
 show('.mg-result',3,.43)
 return tl
})
