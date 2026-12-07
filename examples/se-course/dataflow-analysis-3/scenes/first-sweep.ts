import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TRACE, ROUNDS, BLOCKS } from './data.ts'
import { cfg, frame, text, group, TYPE, tools } from './kit.ts'
import { EMPTY, factTable, animateTable, initTable, focusMarkup, focusBlock, transferMarkup, runTransfer, packet, travelDemand, panelLine, markCells } from './iteration-view.ts'

const WORDS = {init:['Sweep 1','IN = ∅'], changed:['5 IN sets changed'],packets:{B5:'p',B3:'p',B4:'p',B2:'y',B1:'k'}}
export default gsapScene(ctx=>{
 const {root,gsap}=ctx,snapshots=[EMPTY,...TRACE.slice(0,5),ROUNDS[0]!]
 frame(root,cfg()+focusMarkup()+factTable(snapshots,'fs')+
  panelLine('fs-init',WORDS.init)+panelLine('fs-changed',WORDS.changed)+
  TRACE.slice(0,5).map((s,i)=>transferMarkup(`fs-${i}`,s,s.block)+packet(`fs-packet-${i}`,WORDS.packets[s.block as keyof typeof WORDS.packets])).join(''))
 const clock=tools(ctx),{q,tl,T}=clock
 initTable(ctx,clock,'fs');gsap.set(q('.it-focus,.fs-init,.fs-changed'),{opacity:0})
 animateTable(clock,snapshots,'fs')
 tl.to(q('.fs-init'),{opacity:1,duration:.35},T(0,.10))
 tl.to(q('.fs-init'),{opacity:0,duration:.15},T(1,0))
 TRACE.slice(0,5).forEach((s,i)=>{
  const k=i+1;focusBlock(clock,s.block,k);travelDemand(ctx,clock,`fs-packet-${i}`,s.block,k,WORDS.packets[s.block as keyof typeof WORDS.packets]);runTransfer(ctx,clock,`fs-${i}`,s,s.block,k)
  tl.to(q(`.fs-${i}-op`),{opacity:0,duration:.14},T(k+1,0))
 })
 tl.to(q('.it-focus'),{opacity:0,duration:.2},T(6,.05))
 tl.to(q('.fs-changed'),{opacity:1,duration:.35},T(6,.2))
 markCells(clock,'fs','mark',BLOCKS.map(b=>['input',b.id] as ['input',string]),6,.3,.06)
 return tl
})
