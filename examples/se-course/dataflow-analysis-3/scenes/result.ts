import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROUNDS, VARIABLES, bits, setLabel } from './data.ts'
import { cfg, frame, text, group, rect, TYPE, ROLE, tools } from './kit.ts'
import { factTable, initTable, focusMarkup, focusBlock, panelLine } from './iteration-view.ts'

const final=ROUNDS[2]!
const WORDS={bits:'Final live sets',decode:'IN[B1]',decoded:setLabel(final.input.B1!),register:'Old m is dead at block entry.',inside:'m is used after m = k in B2.',order:VARIABLES.join(' '),m:'m',local:'m = k → y = m − 1'}
export default gsapScene(ctx=>{
 frame(ctx.root,cfg()+focusMarkup()+factTable([final],'rs')+
 group('rs-bits',text(101,61,WORDS.bits,'df-accent df-heavy',TYPE.body))+
 group('rs-decode',text(101,57,WORDS.decode,'df-heavy',TYPE.small)+text(101,65,WORDS.decoded,'df-accent df-heavy',TYPE.lead)+
  VARIABLES.map((v,i)=>group(`rs-bit-${i}`,rect(101+i*7.6,69,6,6,'',ROLE.surface)+text(104+i*7.6,73.5,v,final.input.B1!.includes(v)?'df-accent df-heavy':'df-muted',TYPE.small,'middle'))).join(''))+
 group('rs-register',text(101,57,WORDS.register,'df-accent',TYPE.small)+text(101,65,WORDS.inside,'',TYPE.small)+text(101,74,WORDS.local,'df-mono',TYPE.small)))
 const clock=tools(ctx),{q,tl,T}=clock
 initTable(ctx,clock,'rs');ctx.gsap.set(q('.it-focus,.rs-decode,.rs-register'),{opacity:0})
 tl.to(q('.rs-bits'),{opacity:0,duration:.15},T(1,0));focusBlock(clock,'B1',1)
 tl.to(q('.rs-decode'),{opacity:1,duration:.3},T(1,.13))
 // Selected memberships move down into the named set, then return to their fixed positions.
 for(const v of final.input.B1!){const i=VARIABLES.indexOf(v as typeof VARIABLES[number]);tl.fromTo(q(`.rs-bit-${i}`),{y:-5,opacity:0},{y:0,opacity:1,duration:.55,immediateRender:false,ease:'power2.inOut'},T(1,.28+i*.035))}
 tl.to(q('.rs-decode'),{opacity:0,duration:.15},T(2,0));focusBlock(clock,'B2',2)
 tl.to(q('.rs-register'),{opacity:1,duration:.35},T(2,.25))
 return tl
})
