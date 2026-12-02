import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, timing, TYPE, ROLE } from './kit.ts'
import { EDGES } from './data.ts'

const WORDS={source:'source state → row',destination:'destination state → column',none:'—  no transition',title:'δ',states:['q0','q1','q2','q3']}
const P=[{x:13,y:33},{x:39,y:10},{x:65,y:33},{x:39,y:57}]
const route=(from:number,to:number)=>{
 const a=P[from]!,b=P[to]!,dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len
 return {x1:a.x+6*ux,y1:a.y+6*uy,x2:b.x-6*ux,y2:b.y-6*uy,a:Math.atan2(dy,dx)*180/Math.PI}
}
export default gsapScene(({root,gsap,at,durations,color})=>{
 const edges=EDGES.map((e,i)=>{
  const p=route(e.from,e.to),x=(p.x1+p.x2)/2,y=(p.y1+p.y2)/2
  const dx=e.from===1&&e.to===3?3:e.from===3? -3:0
  return `<g class="mx-edge mx-e${i}"><path class="rm-edge" d="M${p.x1} ${p.y1}L${p.x2} ${p.y2}"/><path class="rm-head" d="M0 0l-2.1-1.1v2.2Z" transform="translate(${p.x2} ${p.y2}) rotate(${p.a})"/>${text(x+dx,y-2,e.input,'mx-input',TYPE.body)}</g>`
 }).join('')
 const x0=96,y0=20,cw=13,ch=10
 const heads=WORDS.states.map((s,i)=>`${text(x0+i*cw+cw/2,16,s,'',TYPE.small,'middle')}${text(88,y0+i*ch+6.2,s,'',TYPE.small,'middle')}`).join('')
 const cells=Array.from({length:16},(_,i)=>{
   const r=Math.floor(i/4),c=i%4,e=EDGES.find(e=>e.from===r&&e.to===c),k=EDGES.findIndex(e=>e.from===r&&e.to===c)
   return `<g class="mx-cell ${e?`mx-c${k}`:'mx-empty'}"><rect class="mx-cell-box" x="${x0+c*cw}" y="${y0+r*ch}" width="${cw}" height="${ch}"/>${text(x0+c*cw+cw/2,y0+r*ch+6.3,e?.input??'—','mx-value',TYPE.body,'middle')}</g>`
 }).join('')
 root.innerHTML=frame('rm-matrix',`${edges}${P.map((p,i)=>`<circle class="mx-node" cx="${p.x}" cy="${p.y}" r="6"/>${text(p.x,p.y+1.3,WORDS.states[i]!,'',TYPE.body,'middle')}`).join('')}
  <g class="mx-table">${heads}${cells}${text(83,16,WORDS.title,'bold',TYPE.lead)}</g>
  <g class="mx-axes">${text(95,6,WORDS.destination,'muted',TYPE.small)}${text(96,66,WORDS.source,'muted',TYPE.small)}${text(1,67,WORDS.none,'muted',TYPE.small)}</g>`, 'pp.57–59',`
   .rm-matrix .mx-node{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.45}
   .rm-matrix .mx-cell-box{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.25}
  `)
 const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
 gsap.set(q('.mx-table,.mx-value,.mx-axes'),{opacity:0})
 // The graph is given first; only the matrix representation is progressively filled.
 tl.to(q('.mx-table'),{opacity:1,duration:D(1,.06)},T(1,.02))
 const pair=(i:number,k:number,f:number)=>{
  tl.to(q(`.mx-e${i} .rm-edge`),{stroke:color('accent'),strokeWidth:.8,duration:D(k,.07)},T(k,f))
  tl.to(q(`.mx-c${i} .mx-cell-box`),{fill:color('accent-soft'),stroke:color('accent'),duration:D(k,.06)},T(k,f+.1))
  tl.to(q(`.mx-c${i} .mx-value`),{opacity:1,duration:D(k,.04)},T(k,f+.19))
 }
 pair(0,1,.18)
 ;[1,2,3,4].forEach((i,j)=>pair(i,2,.03+j*.23))
 tl.to(q('.mx-empty .mx-value'),{opacity:1,duration:D(3,.06)},T(3,.05))
 tl.to(q('.mx-axes'),{opacity:1,duration:D(3,.07)},T(3,.21))
 return tl
})
