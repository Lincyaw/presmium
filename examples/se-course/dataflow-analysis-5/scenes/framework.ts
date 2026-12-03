import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice } from './lattice.ts'

const WORD={D:'D: direction',forward:'forward',backward:'backward',L:'L: values and merge',domain:'P({a,b,c}), ⊆',merge:'⊔ = ∪',family:'𝓕: transfer functions',map:'f: V → V',framework:'Framework = (D, L, 𝓕)'}
const n=(x:number,y:number,s:string)=>rect(x-13,y-5,26,10)+text(x,y+1.3,s,'',TYPE.body,'middle')

export default gsapScene(ctx=>{
  frame(ctx.root,
    text(5,8,WORD.D,'df5-heavy',TYPE.lead)+
    n(27,24,'s₁')+n(61,24,'s₃')+n(44,48,'s₂')+
    arrow('M27 29L39 42',39,42,'fw-left',ROLE.line)+arrow('M61 29L49 42',49,42,'fw-right',ROLE.line)+arrow('M44 53V65',44,65,'fw-out',ROLE.line)+
    group('fw-direction',text(5,72,WORD.forward,'df5-first',TYPE.small)+text(48,72,WORD.backward,'df5-second',TYPE.small))+
    `<circle class="fw-forward" cx="27" cy="32" r="1.6" fill="${ROLE.first}"/><circle class="fw-backward" cx="51" cy="40" r="1.6" fill="${ROLE.second}"/>`+
    group('fw-lattice',lattice('fw-ps')+text(119,74,WORD.domain,'df5-muted',TYPE.small,'middle'))+
    group('fw-L-label',text(80,8,'L','df5-heavy',TYPE.lead)+text(80,19,WORD.merge,'df5-accent',TYPE.small))+
    group('fw-transfer',rect(5,39,22,19)+text(16,51,'f','df5-heavy',TYPE.big,'middle')+text(5,64,WORD.map,'df5-accent',TYPE.small))+
    group('fw-family',text(5,73,'𝓕: transfer functions','df5-heavy',TYPE.small))+
    group('fw-framework',rect(3,60,72,14)+text(39,69,WORD.framework,'df5-heavy',TYPE.body,'middle')))
  const{tl,q,T,D,hideAtStart,show,hide,move,draw}=tools(ctx)
  hideAtStart('.fw-lattice,.fw-L-label,.fw-transfer,.fw-family,.fw-framework')
  draw('.fw-left',0,.02);draw('.fw-right',0,.02);draw('.fw-out',0,.02)
  move('.fw-forward',12,8,0,.22);move('.fw-backward',8,-8,0,.49)
  show('.fw-lattice',1,.08);show('.fw-L-label',1,.46)
  hide('.fw-direction',2,.02);show('.fw-family',2,.25);show('.fw-transfer',2,.42)
  hide('.fw-transfer,.fw-family,.fw-out',3,.02)
  show('.fw-framework',3,.35)
  return tl
})
