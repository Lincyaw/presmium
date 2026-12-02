import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cfg } from './data.ts'
import { arrow, chip, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={integers:'Concrete integers',signs:'Abstract signs',claim1:'Abstraction',claim2:'+ safe approximation',question:'Errors before execution',tradeoff:'Soundness · precision · effort'}
export default gsapScene(ctx=>{
 frame(ctx.root,cfg('su')+
  group('su-source-guide',text(7,7,WORDS.integers,'df-muted',TYPE.small)+text(16,20.2,'10','',TYPE.lead,'middle')+text(16,36.2,'−1','',TYPE.lead,'middle')+
   text(44,7,WORDS.signs,'df-muted',TYPE.small)+
   arrow('M29 18.5H42',42,18.5,'su-map1',ROLE.line,'right')+
   arrow('M29 34.5H42',42,34.5,'su-map2',ROLE.line,'right'))+
  chip(7,14,'10','su-value',ROLE.concrete,18)+chip(7,30,'−1','su-negative-token',ROLE.concrete,18)+
  group('su-carry',text(7,53,'Transfer → flow → merge','df-accent',TYPE.small))+
  group('su-result',text(116,70,'y = ⊤','df-accent',TYPE.lead,'middle'))+
  group('su-conclusion',text(7,48,WORDS.claim1,'df-heavy',TYPE.lead)+text(7,55,WORDS.claim2,'df-heavy',TYPE.lead)+text(7,64,WORDS.question,'df-accent',TYPE.body)+text(7,72,WORDS.tradeoff,'df-muted',TYPE.small)))
 // A departing abstract token intentionally crosses its still-visible concrete provenance.
 ctx.root.querySelectorAll('.su-value,.su-negative-token').forEach(el=>el.setAttribute('data-behind',''))
 const {tl,q,T,D,hideAtStart,show,hide,move,draw}=tools(ctx)
 hideAtStart('.su-carry,.su-result,.su-conclusion,.su-map1,.su-map2')
 show('.su-map1',0,.04);show('.su-map2',0,.32)
 draw('.su-map1',0,.04);draw('.su-map2',0,.32)
 // The concrete tokens themselves become signs at their abstract-domain locations.
 move('.su-value',38,0,0,.08)
 tl.set(q('.su-value text'),{textContent:'+'},T(0,.32))
 move('.su-negative-token',38,0,0,.36)
 tl.set(q('.su-negative-token text'),{textContent:'−'},T(0,.6))
 show('.su-carry',1,.02)
 // Carry both existing signs to the corresponding CFG branches, then to the same join.
 tl.to(q('.su-value'),{x:75,y:23,duration:D(1,.18),ease:'power2.inOut'},T(1,.1))
 tl.to(q('.su-negative-token'),{x:125,y:7,duration:D(1,.18),ease:'power2.inOut'},T(1,.28))
 tl.to(q('.su-value'),{x:93,y:28,duration:D(1,.13),ease:'power2.inOut'},T(1,.46))
 tl.to(q('.su-negative-token'),{x:107,y:12,opacity:0,duration:D(1,.13),ease:'power2.inOut'},T(1,.60))
 tl.to(q('.su-value'),{x:100,duration:D(1,.09),ease:'power2.inOut'},T(1,.74))
 tl.set(q('.su-value text'),{textContent:'⊤'},T(1,.83))
 show('.su-result',1,.84)
 hide('.su-source-guide',1,.84)
 hide('.su-carry',2,.04);show('.su-conclusion',2,.16)
 return tl
})
