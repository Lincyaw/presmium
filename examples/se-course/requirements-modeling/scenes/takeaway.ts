import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, text, timing, TYPE, ROLE } from './kit.ts'

const WORDS={questions:['What will the client accept?','What is the structure?','How do objects collaborate?','How does an event change state?'],
 models:['Requirements','Class diagram','Sequence diagram','FSM'],
 limits:['finite memory','state growth'],claim:'Precise models make behavior checkable'}
export default gsapScene(({root,gsap,at,durations})=>{
 const rows=WORDS.questions.map((s,i)=>{
  const y=7+i*12
  return `<g class="tk-row tk-r${i}">${text(3,y,s,'',TYPE.body)}<g class="tk-answer">${arrow(88,y-1,104,y-1)}${text(109,y,WORDS.models[i]!,'bold',TYPE.body)}</g></g>`
 }).join('')
 root.innerHTML=frame('rm-takeaway',`${rows}
   <g class="tk-limits">${text(3,58,'FSM','muted bold',TYPE.small)}${WORDS.limits.map((s,i)=>`${i?text(15+i*43,58,'·','muted',TYPE.small):''}${text(26+i*43,58,s,'muted',TYPE.small)}`).join('')}</g>
   <g class="tk-claim"><path class="tk-rule" d="M3 65H157"/>${text(80,71,WORDS.claim,'accent bold',TYPE.lead,'middle')}</g>`, 'pp.7–14,26,32,45,55,64',`
     .rm-takeaway .tk-rule{fill:none;stroke:${ROLE.line};stroke-width:.3}
   `)
 const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
 gsap.set(q('.tk-row,.tk-answer,.tk-limits,.tk-claim'),{opacity:0})
 gsap.set(q('.tk-answer .rm-edge'),{drawSVG:'0%'})
 gsap.set(q('.tk-answer .rm-head'),{opacity:0})
 for(let i=0;i<4;i++)tl.to(q(`.tk-r${i}`),{opacity:1,duration:D(0,.06)},T(0,.04+i*.2))
 for(let i=0;i<4;i++){
  const s=`.tk-r${i} .tk-answer`,f=.04+i*.2
  tl.to(q(s),{opacity:1,duration:D(1,.03)},T(1,f))
  tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(1,.05)},T(1,f+.04))
  tl.to(q(`${s} .rm-head`),{opacity:1,duration:D(1,.02)},T(1,f+.1))
 }
 tl.to(q('.tk-limits'),{opacity:1,duration:D(2,.07)},T(2,.04))
 tl.to(q('.tk-claim'),{opacity:1,duration:D(2,.07)},T(2,.28))
 return tl
})
