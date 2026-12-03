import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, cfg, POS, tools } from './kit.ts'
import { DEFINITIONS, ORDER, GEN, KILL, type Block } from './data.ts'

const compact=(values:number[])=>values.map(d=>`D${d}`).join(',')
export default gsapScene(ctx=>{
 const {root,color}=ctx
 frame(root,
  cfg()+
  `${text(88,7,'Block','rd-muted',TYPE.small)}${text(105,7,'gen','rd-ok rd-heavy',TYPE.body)}${text(131,7,'kill','rd-danger rd-heavy',TYPE.body)}`+
  ORDER.map((b,i)=>group(`rg-row-${b}`,`${rect(87,11+i*11.5,71,10)}${text(89,17.5+i*11.5,b,'rd-heavy',TYPE.small)}${text(101,17.5+i*11.5,compact(GEN[b]),`rg-gen-${b} rd-mono rd-ok`,TYPE.small)}${text(126,17.5+i*11.5,compact(KILL[b]),`rg-kill-${b} rd-mono rd-danger`,TYPE.small)}`)).join('')+
  `<rect class="rg-focus" x="${POS.B1.x}" y="${POS.B1.y}" width="${POS.B1.w}" height="${POS.B1.h}" rx="1.6" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`+
  ORDER.map(b=>group(`rg-write rg-write-${b}`,text(88,74,`Writes: ${[...new Set(DEFINITIONS.filter(d=>d.block===b).map(d=>d.variable))].join(', ')}`,'rd-mono rd-muted',TYPE.body))).join('')
 )
 const{tl,q,T,hideAtStart,show,hide}=tools(ctx)
 hideAtStart('.rg-write')
 ORDER.forEach(b=>hideAtStart(`.rg-row-${b},.rg-gen-${b},.rg-kill-${b}`))
 const definitionText=(id:number)=>Array.from(root.querySelectorAll('.rd-frame text')).filter(el=>el.textContent?.startsWith(`D${id}:`))
 const scan=(b:Block,k:number,start:number,span:number)=>{
   const p=POS[b]
   tl.to(q('.rg-focus'),{attr:{x:p.x,y:p.y,width:p.w,height:p.h},duration:Math.min(.45,span*1.25),ease:'power2.inOut'},T(k,start))
   show(`.rg-row-${b},.rg-write-${b}`,k,start+span*.2)
   GEN[b].forEach((id,i)=>tl.to(definitionText(id),{fill:color('ok'),duration:.3},T(k,start+span*.25+i*.025)))
   show(`.rg-gen-${b}`,k,start+span*.45)
   KILL[b].forEach((id,i)=>tl.to(definitionText(id),{fill:color('danger'),duration:.3},T(k,start+span*.55+i*.025)))
   show(`.rg-kill-${b}`,k,start+span*.78)
 }
 scan('B1',0,.03,.48)
 const reset=(k:number)=>{
  hide('.rg-write',k,0)
  tl.to(Array.from(root.querySelectorAll('.rd-frame text')).filter(e=>/^D\d:/.test(e.textContent??'')),{fill:color('ink'),duration:.25},T(k,0))
 }
 reset(1);scan('B2',1,.08,.45)
 reset(2);scan('B3',2,.07,.22)
 hide('.rg-write-B3',2,.34)
 tl.to(Array.from(root.querySelectorAll('.rd-frame text')).filter(e=>/^D\d:/.test(e.textContent??'')),{fill:color('ink'),duration:.2},T(2,.35))
 scan('B4',2,.38,.20)
 reset(3);scan('B5',3,.08,.43)
 return tl
})
