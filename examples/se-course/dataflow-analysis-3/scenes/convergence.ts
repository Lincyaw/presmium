import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROUNDS, TRACE, BLOCKS } from './data.ts'
import { cfg, frame, text, group, TYPE, tools } from './kit.ts'
import { factTable, initTable, focusMarkup, focusBlock, panelLine, transferMarkup, runTransfer, packet, travelDemand } from './iteration-view.ts'

const WORDS={comparison:'Sweep 2 = sweep 3',fixed:['Fixed point','No IN set changes.'],eq:'=',packets:{B5:'p',B3:'p',B4:'k',B2:'y',B1:'k'}}
export default gsapScene(ctx=>{
 const sweep=TRACE.slice(10,15),snapshots=[...sweep,ROUNDS[2]!,ROUNDS[2]!]
 frame(ctx.root,cfg()+focusMarkup()+factTable(snapshots,'cv')+
  sweep.map((s,i)=>transferMarkup(`cv-${i}`,s,s.block)+packet(`cv-packet-${i}`,WORDS.packets[s.block as keyof typeof WORDS.packets])).join('')+
  group('cv-compare',text(101,57,WORDS.comparison,'df-heavy',TYPE.small)+BLOCKS.map((b,i)=>text(101+i*11,66,`${b.id} ${WORDS.eq}`,'df-ok',TYPE.small)).join(''))+
  panelLine('cv-stop',WORDS.fixed))
 const clock=tools(ctx),{q,tl,T}=clock
 initTable(ctx,clock,'cv');ctx.gsap.set(q('.it-focus,.cv-compare,.cv-stop'),{opacity:0})
 // The third sweep recomputes every union and transfer. Equal final values
 // remain in the table; the labelled operands visibly execute once per block.
 sweep.forEach((s,k)=>{
  focusBlock(clock,s.block,k)
  travelDemand(ctx,clock,`cv-packet-${k}`,s.block,k,WORDS.packets[s.block as keyof typeof WORDS.packets])
  runTransfer(ctx,clock,`cv-${k}`,s,s.block,k)
  tl.to(q(`.cv-${k}-op`),{opacity:0,duration:.14},T(k+1,0))
 })
 tl.to(q('.it-focus'),{opacity:0,duration:.2},T(5,.02))
 tl.to(q('.cv-compare'),{opacity:1,duration:.35},T(5,.18))
 ctx.gsap.set(q('.cv-compare text:not(:first-child)'),{opacity:0})
 BLOCKS.forEach((b,i)=>tl.to(q(`.cv-compare text:nth-child(${i+2})`),{opacity:1,duration:.3},T(5,.28+i*.11)))
 tl.to(q('.cv-compare'),{opacity:0,duration:.15},T(6,0))
 tl.to(q('.cv-stop'),{opacity:1,duration:.35},T(6,.24))
 return tl
})
