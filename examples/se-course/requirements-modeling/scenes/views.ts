import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, box, arrow, timing, TYPE, ROLE } from './kit.ts'

const COPY={uml:'UML',definition:'Visualize system design',system:'System',static:'Structure',dynamic:'Behavior',class:'Class',sequence:'Sequence',fsm:'FSM',state:'state',operation:'operation',event:'event',time:'time'}

export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rmv',`
    <g class="rmv-uml">${text(80,9,COPY.uml,'bold',TYPE.big,'middle')}${text(80,17,COPY.definition,'',TYPE.lead,'middle')}${box(59,23,42,13,COPY.system)}</g>
    <g class="rmv-static">${arrow(59,30,31,45,'rmv-branch-static')}${text(31,47,COPY.static,'bold',TYPE.lead,'middle')}<g class="rmv-class">${box(6,51,50,17,'')}<path class="rm-edge" d="M6 57H56M6 62H56"/>${text(31,55.5,COPY.class,'bold',TYPE.small,'middle')}${text(31,61,COPY.state,'',TYPE.small,'middle')}${text(31,66.5,COPY.operation,'',TYPE.small,'middle')}</g></g>
    <g class="rmv-dynamic">${arrow(101,30,121,45,'rmv-branch-dynamic')}${text(121,47,COPY.dynamic,'bold',TYPE.lead,'middle')}<g class="rmv-sequence"><path class="rm-edge" d="M87 51V65M108 51V65"/>${arrow(87,55,108,55,'rmv-message')}${arrow(108,62,87,62,'rmv-return')}${text(97.5,70,COPY.sequence,'',TYPE.small,'middle')}</g><g class="rmv-fsm"><circle class="rm-panel" cx="130" cy="57" r="4"/><circle class="rm-panel" cx="153" cy="57" r="4"/>${arrow(134,57,149,57,'rmv-event-arrow')}${text(141.5,53,COPY.event,'',TYPE.small,'middle')}${text(142,70,COPY.fsm,'',TYPE.small,'middle')}</g></g>`,'pp.25,29–31,45,53–55',`
      .rmv .rmv-class .rm-panel{stroke:${ROLE.user}}
      .rmv .rmv-sequence .rm-edge{stroke:${ROLE.system}}
      .rmv .rmv-fsm .rm-panel{stroke:${ROLE.third}}
    `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rmv-uml,.rmv-static,.rmv-dynamic,.rmv-class,.rmv-sequence,.rmv-fsm'),{opacity:0})
  gsap.set(q('.rmv-branch-static .rm-edge,.rmv-branch-dynamic .rm-edge,.rmv-message .rm-edge,.rmv-return .rm-edge,.rmv-event-arrow .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rm-head'),{opacity:0})
  const draw=(s:string,k:number,f:number)=>{
    tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.1)},T(k,f))
    tl.to(q(`${s} .rm-head`),{opacity:1,duration:D(k,.04)},T(k,f+.1))
  }
  tl.to(q('.rmv-uml'),{opacity:1,duration:D(0,.12)},T(0,.06))
  tl.to(q('.rmv-static'),{opacity:1,duration:D(1,.08)},T(1,.03));draw('.rmv-branch-static',1,.08)
  tl.to(q('.rmv-class'),{opacity:1,duration:D(1,.12)},T(1,.28))
  tl.to(q('.rmv-dynamic'),{opacity:1,duration:D(2,.08)},T(2,.03));draw('.rmv-branch-dynamic',2,.08)
  tl.to(q('.rmv-sequence'),{opacity:1,duration:D(2,.08)},T(2,.25));draw('.rmv-message',2,.32);draw('.rmv-return',2,.47)
  tl.to(q('.rmv-fsm'),{opacity:1,duration:D(2,.08)},T(2,.62));draw('.rmv-event-arrow',2,.71)
  return tl
})
