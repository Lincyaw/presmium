// Coordinator-owned geometry. All scene files use the same semantic roles and CFG.
import type { gsapScene } from '@lincyaw/addon-motion/scene'
import { DEFINITIONS, ORDER, bits, type Block } from './data.ts'
export const TYPE={small:2.9,body:3.4,lead:4.5,big:7}
export const ROLE={ink:'var(--pm-color-ink)',muted:'var(--pm-color-muted)',line:'var(--pm-color-line-strong)',surface:'var(--pm-color-surface)',sunk:'var(--pm-color-sunk)',accent:'var(--pm-color-accent)',fact:'var(--pm-color-category-2)',ok:'var(--pm-color-ok)',danger:'var(--pm-color-danger)',warn:'var(--pm-color-warn)'}
export const esc=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const text=(x:number,y:number,s:string,cls='',size=TYPE.body,anchor='start')=>`<text x="${x}" y="${y}" class="${cls}" font-size="${size}" text-anchor="${anchor}">${esc(s)}</text>`
export const rect=(x:number,y:number,w:number,h:number,cls='',role=ROLE.line)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6" class="${cls}" fill="${ROLE.surface}" stroke="${role}" stroke-width=".4"/>`
export const card=(x:number,y:number,w:number,h:number,cls='',role=ROLE.line)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6" class="${cls}" fill="${ROLE.sunk}" stroke="${role}" stroke-width=".4"/>`
export const dot=(x:number,y:number,cls='',role=ROLE.fact,r=1.6)=>`<g class="${cls}"><circle cx="${x}" cy="${y}" r="${r}" fill="${role}"/></g>`
export const group=(cls:string,body:string)=>`<g class="${cls}">${body}</g>`
export const edge=(d:string,cls='',role=ROLE.line)=>`<path class="${cls}" d="${d}" fill="none" stroke="${role}" stroke-width=".5" stroke-linejoin="round" stroke-linecap="round"/>`
export const arrow=(d:string,x:number,y:number,cls='',direction='down',role=ROLE.line)=>group(cls,`${edge(d,'rd-shaft',role)}${edge(direction==='down'?`M${x-1.3} ${y-2}L${x} ${y}L${x+1.3} ${y-2}`:direction==='up'?`M${x-1.3} ${y+2}L${x} ${y}L${x+1.3} ${y+2}`:direction==='left'?`M${x+2} ${y-1.3}L${x} ${y}L${x+2} ${y+1.3}`:`M${x-2} ${y-1.3}L${x} ${y}L${x-2} ${y+1.3}`,'rd-head',role)}`)
export const chip=(x:number,y:number,label:string,cls='',role=ROLE.fact,w=13)=>group(cls,`${rect(x,y,w,8,'',role)}${text(x+w/2,y+5.7,label,'rd-mono',TYPE.body,'middle')}`)
export const frame=(root:HTMLElement,body:string,extra='')=>{root.innerHTML=`<style>.rd-frame{display:block;width:100%;height:100%;overflow:visible}.rd-frame text{font-family:var(--pm-font-sans);fill:${ROLE.ink}}.rd-frame .rd-mono{font-family:var(--pm-font-mono);white-space:pre}.rd-frame .rd-muted{fill:${ROLE.muted}}.rd-frame .rd-accent{fill:${ROLE.accent}}.rd-frame .rd-fact{fill:${ROLE.fact}}.rd-frame .rd-ok{fill:${ROLE.ok}}.rd-frame .rd-danger{fill:${ROLE.danger}}.rd-frame .rd-warn{fill:${ROLE.warn}}.rd-frame .rd-heavy{font-weight:600}${extra}</style><svg xmlns="http://www.w3.org/2000/svg" class="rd-frame" viewBox="0 0 160 76" role="img">${body}</svg>`}
export const POS:Record<Block,{x:number,y:number,w:number,h:number}>={B1:{x:28,y:7,w:32,h:13},B2:{x:28,y:27,w:32,h:13},B3:{x:50,y:48,w:32,h:13},B4:{x:6,y:48,w:32,h:13},B5:{x:28,y:67,w:32,h:8}}
// Where each block's name sits: right of the box, as in the original drawing.
const LABEL:Record<Block,[number,number]>={B1:[61.5,12],B2:[61.5,32],B3:[83.5,53],B4:[39.5,53],B5:[61.5,72.6]}
// Orthogonal edges. The back edge leaves B4 on the left and enters B2 on the left.
export const EDGE={entry:'M44 4.8V7',b1b2:'M44 20V27',b2b4:'M36 40V44H22V48',b2b3:'M52 40V44H66V48',b4b5:'M22 61V64H36V67',b3b5:'M66 61V64H52V67',back:'M6 54.5H2V33.5H28'}
const defLine=(id:number,statement:string,x:number,y:number)=>`<text x="${x}" y="${y}" class="rd-mono cfg-def cfg-d${id}" font-size="${TYPE.body}"><tspan font-weight="600">D${id}</tspan> ${esc(statement)}</text>`
export const cfg=()=>`${text(44,3.6,'Entry','rd-muted',TYPE.small,'middle')}${arrow(EDGE.entry,44,7,'cfg-edge-entry')}${arrow(EDGE.b1b2,44,27,'cfg-edge-b1-b2')}${arrow(EDGE.b2b4,22,48,'cfg-edge-b2-b4')}${arrow(EDGE.b2b3,66,48,'cfg-edge-b2-b3')}${arrow(EDGE.b4b5,36,67,'cfg-edge-b4-b5')}${arrow(EDGE.b3b5,52,67,'cfg-edge-b3-b5')}${arrow(EDGE.back,28,33.5,'cfg-edge-back','right')}${ORDER.map(b=>{const p=POS[b];const defs=DEFINITIONS.filter(d=>d.block===b);return group(`cfg-${b}`,`${rect(p.x,p.y,p.w,p.h,'cfg-box')}${text(LABEL[b][0],LABEL[b][1],b,'rd-heavy',TYPE.small)}${defs.map((d,i)=>defLine(d.id,d.statement,p.x+2,p.y+5.4+i*5.2)).join('')}`)}).join('')}`
export const outTable=(out:Record<Block,number[]>,cls='out-table',x=94,y=19)=>group(cls,`${text(x,y-7,'OUT sets','rd-heavy',TYPE.lead)}${ORDER.map((b,i)=>group(`out-${b}`,`${text(x,y+i*8,b,'rd-muted',TYPE.small)}${text(x+12,y+i*8,bits(out[b]),'rd-mono',TYPE.lead)}`)).join('')}`)
type Ctx=Parameters<Parameters<typeof gsapScene>[0]>[0]
export const tools=({root,gsap,at,durations}:Ctx)=>{
 const tl=gsap.timeline(),q=(s:string)=>Array.from(root.querySelectorAll(s))
 const T=(k:number,f=0)=>(at(k)+f*(durations[k]??5000))/1000
 const D=(k:number,f=.12)=>Math.min(.85,(durations[k]??5000)*f/1000)
 const hideAtStart=(s:string)=>gsap.set(q(s),{opacity:0})
 const show=(s:string,k:number,f=.08)=>tl.to(q(s),{opacity:1,duration:D(k,.09)},T(k,f))
 const hide=(s:string,k:number,f=0)=>tl.to(q(s),{opacity:0,duration:D(k,.07)},T(k,f))
 const move=(s:string,x:number,y:number,k:number,f=.12,d=D(k,.15))=>tl.to(q(s),{x,y,duration:d,ease:'power2.inOut'},T(k,f))
 const draw=(s:string,k:number,f=.08)=>{const a=q(`${s} .rd-shaft`);gsap.set(a,{drawSVG:'0%'});tl.to(a,{drawSVG:'100%',duration:D(k,.13),ease:'power2.inOut'},T(k,f));const b=q(`${s} .rd-head`);gsap.set(b,{opacity:0});tl.to(b,{opacity:1,duration:.1},T(k,f)+D(k,.13))}
 return{tl,q,T,D,hideAtStart,show,hide,move,draw}
}
