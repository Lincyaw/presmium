import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cfg, SIGNS } from './data.ts'
import { chip, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={data:'Abstraction',transfer:'Transfer function',flow:'Control-flow handling',rule:'x = 1  →  +',merge:'merge(+, −) = ⊤'}
export default gsapScene(ctx=>{
 frame(ctx.root,cfg('an')+text(7,9,WORDS.data,'df-heavy',TYPE.lead)+
  SIGNS.map((s,i)=>chip(7+i*13,15,s,'an-domain',ROLE.abstract,10)).join('')+
  group('an-transfer',text(7,35,WORDS.transfer,'df-heavy',TYPE.lead)+text(7,43,WORDS.rule,'df-mono',TYPE.body))+
  group('an-flow',text(7,56,WORDS.flow,'df-heavy',TYPE.lead))+
  group('an-join-rule',text(7,65,WORDS.merge,'df-mono',TYPE.body))+
  group('an-x',`<circle cx="116" cy="21" r="3.4" fill="${ROLE.surface}" stroke="${ROLE.abstract}" stroke-width=".5"/>`+text(116,22.5,'+','df-heavy',TYPE.lead,'middle'))+
  group('an-y-plus',`<circle cx="91" cy="42" r="3.4" fill="${ROLE.surface}" stroke="${ROLE.abstract}" stroke-width=".5"/>`+text(91,43.5,'+','df-heavy',TYPE.lead,'middle'))+
  group('an-y',`<circle cx="141" cy="42" r="3.4" fill="${ROLE.surface}" stroke="${ROLE.negative}" stroke-width=".5"/>`+text(141,43.5,'−','df-heavy',TYPE.lead,'middle'))+
  group('an-result',text(116,70,'y = ⊤','df-accent',TYPE.lead,'middle')))
 const {tl,q,T,D,hideAtStart,show}=tools(ctx)
 hideAtStart('.an-transfer,.an-flow,.an-join-rule,.an-x,.an-y-plus,.an-y,.an-result')
 show('.an-transfer',1,.05)
 // The statement produces the outgoing value, then that same token traverses its edge.
 show('.an-x',1,.36,{y:-7})
 show('.an-flow',2,.02)
 tl.to(q('.an-x'),{x:-25,y:10,opacity:0,duration:D(2,.22),ease:'power2.inOut'},T(2,.12))
 show('.an-y-plus',2,.4,{y:-5})
 // The branch assignment produces y's sign; x's incoming sign is distinct information.
 show('.an-y',3,.04)
 tl.to(q('.an-y-plus'),{x:18,y:5,duration:D(3,.19),ease:'power2.inOut'},T(3,.12))
 tl.to(q('.an-y'),{x:-18,y:5,duration:D(3,.19),ease:'power2.inOut'},T(3,.36))
 tl.to(q('.an-y'),{opacity:0,duration:D(3,.06)},T(3,.57))
 tl.to(q('.an-y-plus'),{x:25,duration:D(3,.12),ease:'power2.inOut'},T(3,.62))
 tl.set(q('.an-y-plus text'),{textContent:'⊤'},T(3,.76))
 show('.an-join-rule',3,.77);show('.an-result',3,.78)
 return tl
})
