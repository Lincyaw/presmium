import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cfg, SIGNS } from './data.ts'
import { chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={data:'1  Data abstraction',transfer:'2  Transfer function',flow:'3  Control-flow handling',question:'?',sum:'+  +  +  =  +',join:'merge(+, −) = ⊤'}
export default gsapScene(ctx=>{
 frame(ctx.root,cfg('da')+
  text(7,9,WORDS.data,'df-heavy',TYPE.body)+rect(7,13,65,12)+
  text(7,34,WORDS.transfer,'df-heavy',TYPE.body)+rect(7,38,65,12)+
  text(7,59,WORDS.flow,'df-heavy',TYPE.body)+rect(7,63,65,10)+
  group('da-q1',text(39.5,22,WORDS.question,'df-muted',TYPE.lead,'middle'))+
  group('da-q2',text(39.5,47,WORDS.question,'df-muted',TYPE.lead,'middle'))+
  group('da-q3',text(39.5,70.5,WORDS.question,'df-muted',TYPE.lead,'middle'))+
  group('da-data',SIGNS.map((s,i)=>text(15+i*12,22,s,'df-heavy',TYPE.lead,'middle')).join(''))+
  group('da-rule',text(28,46.5,'+','df-mono',TYPE.lead,'middle')+text(50,46.5,'=','df-mono',TYPE.lead,'middle'))+
  group('da-operand-left',text(15,46.5,'+','df-mono',TYPE.lead,'middle'))+
  group('da-operand-right',text(40,46.5,'+','df-mono',TYPE.lead,'middle'))+
  group('da-transfer-result',text(62,46.5,'+','df-mono df-accent',TYPE.lead,'middle'))+
  group('da-merge-rule',text(39.5,70,WORDS.join,'df-mono',TYPE.small,'middle'))+
  chip(110,18,'+','da-x',ROLE.abstract,12)+
  group('da-plus',`<circle cx="91" cy="42" r="3.4" fill="${ROLE.surface}" stroke="${ROLE.abstract}" stroke-width=".5"/>`+text(91,43.5,'+','df-heavy',TYPE.lead,'middle'))+
  group('da-minus',`<circle cx="141" cy="42" r="3.4" fill="${ROLE.surface}" stroke="${ROLE.negative}" stroke-width=".5"/>`+text(141,43.5,'−','df-heavy',TYPE.lead,'middle')))
 const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
 hideAtStart('.da-data,.da-rule,.da-operand-left,.da-operand-right,.da-transfer-result,.da-merge-rule,.da-x,.da-plus,.da-minus')
 hide('.da-q1',1,.04);show('.da-data',1,.18)
 hide('.da-q2',2,.04)
 // Operands from the displayed sign domain feed the source's transfer rule.
 show('.da-rule',2,.09)
 show('.da-operand-left',2,.08,{y:-12})
 show('.da-operand-right',2,.25,{y:-12})
 show('.da-transfer-result',2,.45)
 show('.da-x',2,.57,{y:-7})
 tl.to(q('.da-x'),{opacity:0,duration:D(2,.08)},T(2,.72))
 show('.da-plus',3,.04);show('.da-minus',3,.08)
 tl.to(q('.da-plus'),{x:18,y:5,duration:D(3,.19),ease:'power2.inOut'},T(3,.16))
 tl.to(q('.da-minus'),{x:-18,y:5,duration:D(3,.19),ease:'power2.inOut'},T(3,.39))
 tl.to(q('.da-minus'),{opacity:0,duration:D(3,.06)},T(3,.59))
 tl.to(q('.da-plus'),{x:25,duration:D(3,.1),ease:'power2.inOut'},T(3,.66))
 tl.set(q('.da-plus text'),{textContent:'⊤'},T(3,.79))
 hide('.da-q3',3,.79);show('.da-merge-rule',3,.82)
 return tl
})
