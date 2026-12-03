import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, chip, arrow, tools } from './kit.ts'
import { PASSES, bits, union } from './data.ts'

const left=PASSES[1]!.outgoing.B4, right=PASSES[1]!.outgoing.B3
const merged=union(left,right)
const targetX=(d:number)=>42+(d-3)*16
export default gsapScene(ctx=>{
 const {root}=ctx
 frame(root,
  // Static predecessor states remain; only their contribution tokens travel.
  group('ru-target',`${text(4,62,'IN[B5]','rd-heavy',TYPE.small)}${rect(28,52,104,16,'',ROLE.accent)}`)+
  arrow('M5 29V44L28 52',28,52,'ru-route-left')+
  arrow('M155 29V44L132 52',132,52,'ru-route-right')+
  group('ru-left',`${text(37,8,'OUT[B4]','rd-muted',TYPE.lead,'middle')}${rect(5,12,65,17)}${text(37,24,bits(left),'rd-mono',TYPE.lead,'middle')}${left.map((d,i)=>chip(10+i*14,32,`D${d}`,`ru-left-d${d}`,ROLE.fact,11)).join('')}`)+
  group('ru-right',`${text(122,8,'OUT[B3]','rd-muted',TYPE.lead,'middle')}${rect(90,12,65,17)}${text(122,24,bits(right),'rd-mono',TYPE.lead,'middle')}${right.map((d,i)=>chip(100+i*16,32,`D${d}`,`ru-right-d${d}`,ROLE.fact,11)).join('')}`)+
  group('ru-result',text(80,73,bits(merged),'rd-mono rd-ok',TYPE.lead,'middle'))
 )
 const{tl,q,T,hideAtStart,show,draw}=tools(ctx)
 hideAtStart('.ru-right,.ru-target,.ru-result')
 show('.ru-right',1,.10)
 show('.ru-target',2,.02)
 draw('.ru-route-left',2,.03);draw('.ru-route-right',2,.03)
 left.forEach((d,i)=>tl.to(q(`.ru-left-d${d}`),{x:targetX(d)-(10+i*14),y:23,duration:.8,ease:'power2.inOut'},T(2,.13)))
 right.forEach((d,i)=>{
   tl.to(q(`.ru-right-d${d}`),{x:targetX(d)-(100+i*16),y:23,duration:.85,ease:'power2.inOut'},T(2,.34))
   if(left.includes(d)) tl.to(q(`.ru-right-d${d}`),{opacity:0,duration:.15},T(2,.43))
 })
 show('.ru-result',2,.56)
 return tl
})
