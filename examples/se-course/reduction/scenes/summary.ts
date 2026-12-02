import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame,text,rect,arrow,ROLE,TYPE } from './kit.ts'
const WORDS={candidate:'Candidate',test:'Same failure?',keep:'Keep smaller input',refine:'Refine partition',minimal:'Stop: 1-minimal',tools:'Domain-aware reduction',source:'Reduction · pp. 43–44'}
export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame(`${rect(7,12,38,17,ROLE.soft,ROLE.accent)}${text(26,22,WORDS.candidate,TYPE.body,ROLE.ink,'text-anchor="middle"')}
    ${arrow(46,20.5,66,20.5)}${rect(69,12,38,17)}${text(88,22,WORDS.test,TYPE.body,ROLE.ink,'text-anchor="middle"')}
    ${arrow(108,20.5,125,20.5)}${text(136,22,'F',TYPE.lead,ROLE.failure)}
    <g class="sm-keep">${arrow(136,26,136,40)}${text(103,48,WORDS.keep,TYPE.body,ROLE.accent)}<path class="sm-return" d="M100 46H26V31" fill="none" stroke="${ROLE.accent}" stroke-width="0.5"/></g>
    <g class="sm-refine">${text(7,48,'No F',TYPE.small,ROLE.muted)}${text(7,56,WORDS.refine,TYPE.body)}${arrow(44,54,65,54)}</g>
    <g class="sm-chip">${rect(11,35,8,6,ROLE.soft,ROLE.accent)}</g>
    <g class="sm-minimal">${text(69,65,WORDS.minimal,TYPE.lead,ROLE.accent)}</g>
    <g class="sm-tools">${text(7,60,WORDS.tools,TYPE.body)}${text(7,68,'HDD · C-Reduce · Perses · SMT / SQL',TYPE.small,ROLE.muted)}</g>
    ${text(7,75,WORDS.source,TYPE.small,ROLE.muted)}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)]
  const T=(k:number,f:number)=>(at(k)+f*durations[k]!)/1000
  const tl=gsap.timeline()
  gsap.set(q('.sm-keep,.sm-refine,.sm-minimal,.sm-tools'),{opacity:0})
  gsap.set(q('.sm-chip'),{x:0,y:-17})
  tl.to(q('.sm-chip'),{x:65,y:-17,duration:0.65,ease:'power2.inOut'},T(0,0.12))
  tl.to(q('.sm-keep'),{opacity:1,duration:0.25},T(0,0.38))
  tl.to(q('.sm-chip'),{x:0,y:0,duration:0.65,ease:'power2.inOut'},T(0,0.51))
  tl.to(q('.sm-refine'),{opacity:1,duration:0.25},T(0,0.76))
  tl.to(q('.sm-minimal'),{opacity:1,duration:0.35},T(1,0.2))
  tl.to(q('.sm-minimal'),{opacity:0,duration:0.2},T(2,0))
  tl.to(q('.sm-tools'),{opacity:1,duration:0.35},T(2,0.2))
  return tl
})
