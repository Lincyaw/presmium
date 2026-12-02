import { gsapScene } from '@lincyaw/addon-motion/scene'
import { chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={illustration:'Illustrative facts',left:'Path 1',right:'Path 2',may:'MAY: some path',must:'MUST: every path',over:'safe over-approximation',under:'safe under-approximation'}
export default gsapScene(ctx=>{
 frame(ctx.root,text(7,6,WORDS.illustration,'df-muted',TYPE.small)+
  text(25,16,WORDS.left,'',TYPE.body,'middle')+text(135,16,WORDS.right,'',TYPE.body,'middle')+
  rect(5,20,40,24)+rect(115,20,40,24)+
  group('mm-output',rect(46,51,68,17))+
  chip(10,27,'A','mm-a1',ROLE.abstract,12)+chip(28,27,'B','mm-b',ROLE.concrete,12)+
  chip(120,27,'A','mm-a2',ROLE.abstract,12)+chip(138,27,'C','mm-c',ROLE.negative,12)+
  group('mm-question',text(80,34,'Possible?','df-accent',TYPE.lead,'middle')+text(80,42,'Guaranteed?','df-accent',TYPE.lead,'middle'))+
  group('mm-may',text(80,11,WORDS.may,'df-heavy',TYPE.lead,'middle')+text(80,72,WORDS.over,'df-accent',TYPE.small,'middle'))+
  group('mm-must',text(80,11,WORDS.must,'df-heavy',TYPE.lead,'middle')+text(80,72,WORDS.under,'df-accent',TYPE.small,'middle'))+
  group('mm-union',text(80,47,'union','df-muted',TYPE.body,'middle'))+
  group('mm-common',text(80,47,'shared fact','df-muted',TYPE.body,'middle')))
 const {tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
 hideAtStart('.mm-output,.mm-may,.mm-must,.mm-union,.mm-common')
 hide('.mm-question',1,.01);show('.mm-may',1,.04);show('.mm-output',1,.08)
 move('.mm-a1',42,28,1,.12)
 // A appears on both paths; retain its identity once and fold its duplicate into it.
 tl.to(q('.mm-a2'),{x:-68,y:28,opacity:0,duration:D(1,.22),ease:'power2.inOut'},T(1,.12))
 move('.mm-b',46,28,1,.39);move('.mm-c',-42,28,1,.65)
 show('.mm-union',1,.87)
 // The question changes from possible facts to facts shared across both paths.
 hide('.mm-may,.mm-union',2,.02);show('.mm-must',2,.09)
 move('.mm-b',0,0,2,.16);move('.mm-c',0,0,2,.43)
 move('.mm-a1',64,28,2,.69)
 show('.mm-common',2,.87)
 return tl
})
