import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORD={P:'P = {{a}, {c}, {a,c}, {a,b,c}}',question:'A common lower bound?',none:'No common lower bound in P',assume:'Assume two greatest lower bounds',same:'of the same subset',one:'g₁ ⊑ g₂',two:'g₂ ⊑ g₁',antisymmetry:'Antisymmetry',equal:'g₁ = g₂',unique:'The greatest lower bound is unique'}
const node=(x:number,y:number,s:string,cls:string)=>group(cls,rect(x-15,y-5,30,10)+text(x,y+1.3,s,'',TYPE.body,'middle'))

export default gsapScene(ctx=>{
  frame(ctx.root,
    text(80,6,WORD.P,'df5-muted',TYPE.small,'middle')+
    `<path d="M119 21V30M117 40L95 50M123 40L142 50" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`+
    node(119,16,'{a,b,c}','mb-top')+node(119,35,'{a,c}','mb-middle')+node(92,55,'{a}','mb-a')+node(143,55,'{c}','mb-c')+
    `<rect class="mb-a-ring" x="76" y="49" width="32" height="12" rx="2.5" fill="none" stroke="${ROLE.first}" stroke-width=".7"/><rect class="mb-c-ring" x="127" y="49" width="32" height="12" rx="2.5" fill="none" stroke="${ROLE.second}" stroke-width=".7"/>`+
    group('mb-question',text(5,23,WORD.question,'',TYPE.lead))+
    `<path class="mb-search" d="M92 62V70M143 62V70" stroke="${ROLE.warn}" stroke-width=".7" fill="none"/>`+
    group('mb-none',text(5,35,'No common lower bound','df5-warn',TYPE.body)+text(5,43,'in P','df5-warn',TYPE.body))+
    group('mb-proof',text(5,17,WORD.assume,'',TYPE.small)+text(5,24,WORD.same,'df5-muted',TYPE.small))+
    group('mb-one',text(8,40,WORD.one,'df5-first',TYPE.lead))+
    group('mb-two',text(43,40,WORD.two,'df5-second',TYPE.lead))+
    group('mb-equal',text(25,54,WORD.equal,'df5-heavy',TYPE.big,'middle'))+
    group('mb-unique',text(5,65,WORD.antisymmetry,'df5-accent')+text(5,73,'Unique greatest lower bound','df5-muted',TYPE.small)))
  const{tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.mb-a-ring,.mb-c-ring,.mb-search,.mb-none,.mb-proof,.mb-one,.mb-two,.mb-equal,.mb-unique')
  show('.mb-a-ring',0,.12);show('.mb-c-ring',0,.35)
  ctx.gsap.set(q('.mb-search'),{drawSVG:'0%'})
  tl.to(q('.mb-search'),{opacity:1,drawSVG:'100%',duration:D(1,.22),ease:'power2.inOut'},T(1,.10))
  show('.mb-none',1,.57)
  hide('.mb-question,.mb-none,.mb-search',2,.04)
  show('.mb-proof',2,.26);show('.mb-one',2,.48);show('.mb-two',2,.70)
  tl.to(q('.mb-one'),{y:-8,duration:D(3,.20)},T(3,.08))
  tl.to(q('.mb-two'),{y:-8,duration:D(3,.20)},T(3,.08))
  show('.mb-equal',3,.38);show('.mb-unique',3,.68)
  return tl
})
