import {gsapScene} from '@lincyaw/addon-motion/scene'
import {frame,text,cfg,group,chip,tools,TYPE,ROLE} from './kit.ts'
export default gsapScene(ctx=>{
 frame(ctx.root,`${cfg()}<circle class="answer-token" cx="43.5" cy="23" r=".9" fill="var(--pm-color-accent)"/>${text(91,12,'Which x assignment','rd-heavy',TYPE.lead)}${text(91,19,'can reach IN[B2]?','rd-heavy',TYPE.lead)}${group('answer',`${text(91,31,'D1 and D5','rd-fact',TYPE.big)}${text(91,39,'Different paths; one set','rd-muted',TYPE.body)}`)}${group('rules',`${text(91,49,'Merge: union','',TYPE.lead)}${text(91,56,'Transfer: gen ∪ (IN − kill)','',TYPE.small)}`)}${group('solution',`${text(91,66,'Repeat to a fixed point','rd-ok',TYPE.lead)}${text(91,73,'Intraprocedural · no aliases','rd-muted',TYPE.small)}`)}`)
 const {tl,T,hideAtStart,show,move}=tools(ctx)
 hideAtStart('.answer,.rules,.solution');move('.answer-token',0,5,0,.08);tl.to(ctx.root.querySelector('.answer-token'),{opacity:0,duration:.3},T(0,.26));show('.answer',0,.30);show('.rules',1,.12);show('.solution',2,.12)
 return tl
})
