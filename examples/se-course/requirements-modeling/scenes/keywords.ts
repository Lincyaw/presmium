import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, arrow, text, timing, TYPE, ROLE } from './kit.ts'

const WORDS={initial:'initial state',final:'final state',begin:'begin',end:'end',input:'input',output:'output',delta:'δ: Q × I → Q × O',outputSignals:'O: output signals',i:'i',o:'o'}
const N=[{x:12,y:32,label:'q0'},{x:38,y:15,label:'q1'},{x:62,y:15,label:'q2'},{x:86,y:15,label:'q3'},{x:110,y:15,label:'q4'},{x:141,y:32,label:'qf'},{x:49,y:49,label:'q5'},{x:99,y:49,label:'q6'}]
const ED=[{f:0,t:1,ch:'b',s:1},{f:1,t:2,ch:'e',s:1},{f:2,t:3,ch:'g',s:1},{f:3,t:4,ch:'i',s:1},{f:4,t:5,ch:'n',s:1},{f:0,t:6,ch:'e',s:2},{f:6,t:7,ch:'n',s:2},{f:7,t:5,ch:'d',s:2}]
const edge=(e:typeof ED[number],i:number)=>{
 const a=N[e.f]!,b=N[e.t]!,dx=b.x-a.x,dy=b.y-a.y,n=Math.hypot(dx,dy),ux=dx/n,uy=dy/n
 return `<g class="kw-edge kw-e${i}">${arrow(a.x+5*ux,a.y+5*uy,b.x-5*ux,b.y-5*uy)}${text((a.x+b.x)/2,(a.y+b.y)/2-2,e.ch,'',TYPE.body,'middle')}</g>`
}
export default gsapScene(({root,gsap,at,durations,color})=>{
 root.innerHTML=frame('rm-keywords',`${ED.map(edge).join('')}${N.map((n,i)=>`<g class="kw-node kw-n${i}"><circle class="kw-state" cx="${n.x}" cy="${n.y}" r="5"/>${i===5?`<circle class="kw-state" cx="${n.x}" cy="${n.y}" r="6.3"/>`:''}${text(n.x,n.y+1.2,n.label,'',TYPE.small,'middle')}</g>`).join('')}
  ${arrow(1,32,6.5,32)}${text(2,3,WORDS.initial,'muted',TYPE.small)}${text(156,3,WORDS.final,'muted',TYPE.small,'end')}
  <rect class="kw-token" x="5.4" y="25.4" width="13.2" height="13.2" rx="1"/>
  <g class="kw-word kw-begin">${text(77,5,WORDS.begin,'pass bold',TYPE.lead,'middle')}</g>
  <g class="kw-word kw-end">${text(77,61,WORDS.end,'pass bold',TYPE.lead,'middle')}</g>
  <g class="kw-output">${text(2,62,WORDS.delta,'bold',TYPE.body)}${text(2,69,WORDS.outputSignals,'muted',TYPE.small)}
    <circle class="kw-state" cx="103" cy="64" r="4"/>${text(103,65.2,'qj','',TYPE.small,'middle')}
    ${arrow(108,64,132,64)}${text(120,61,WORDS.i,'',TYPE.small,'middle')}${text(120,69,WORDS.o,'accent',TYPE.small,'middle')}
    <circle class="kw-state" cx="137" cy="64" r="4"/>${text(137,65.2,'qk','',TYPE.small,'middle')}
  </g>`, 'pp.60–61',`
   .rm-keywords .kw-state{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.4}
   .rm-keywords .kw-n5 > .kw-state:nth-of-type(2){fill:none}
   .rm-keywords .kw-token{fill:none;stroke:${ROLE.accent};stroke-width:.65}
  `)
 const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
 gsap.set(q('.kw-edge,.kw-word,.kw-output'),{opacity:0})
 gsap.set(q('.kw-node:not(.kw-n0):not(.kw-n5)'),{opacity:0})
 gsap.set(q('.kw-edge .rm-edge'),{drawSVG:'0%'})
 gsap.set(q('.kw-edge .rm-head'),{opacity:0})
 for(const k of [1,2]){
   const list=ED.map((e,i)=>({e,i})).filter(x=>x.e.s===k)
   if(k===2)tl.set(q('.kw-token'),{attr:{x:5.4,y:25.4}},T(k,.01))
   list.forEach(({e,i},j)=>{
    const f=.04+j*(k===1?.16:.24),target=N[e.t]!
    tl.set(q(`.kw-e${i}`),{opacity:1},T(k,f))
    tl.to(q(`.kw-e${i} .rm-edge`),{drawSVG:'100%',stroke:color('accent'),duration:D(k,.055)},T(k,f))
    tl.to(q(`.kw-e${i} .rm-head`),{opacity:1,duration:D(k,.02)},T(k,f+.06))
    tl.to(q(`.kw-n${e.t}`),{opacity:1,duration:D(k,.025)},T(k,f+.075))
    tl.to(q('.kw-token'),{attr:{x:target.x-6.6,y:target.y-6.6},duration:D(k,.06),ease:'power2.inOut'},T(k,f+.09))
   })
   tl.to(q(k===1?'.kw-begin':'.kw-end'),{opacity:1,duration:D(k,.04)},T(k,.9))
 }
 tl.to(q('.kw-token'),{opacity:0,duration:D(3,.04)},T(3,.02))
 tl.to(q('.kw-output'),{opacity:1,duration:D(3,.07)},T(3,.14))
 return tl
})
