import { gsapScene } from '@lincyaw/addon-motion/scene'
import mapImage from '../images/map.jpeg'
import { frame, text, lines, rect, arrow, timing, TYPE, ROLE } from './kit.ts'

const COPY={purpose:'Purpose',model:'Abstraction',detail:['Relevant details','Relationships'],map:'Map from source p.27',spec:'specification',contracts:[
  {name:'Requirements',left:['End user'],right:['Software','developer']},
  {name:'Design',left:['System','architect'],right:['Implementer']},
  {name:'Module',left:['Module user'],right:['Module','developer']},
]}

export default gsapScene(({root,gsap,at,durations})=>{
  const pair=(x1:number,x2:number,y:number,key:string)=>`${arrow(x1,y,x2,y,`rma-arrow rma-${key}-right`)}${arrow(x2,y,x1,y,`rma-arrow rma-${key}-left`)}`
  root.innerHTML=frame('rma',`
    <g class="rma-map"><foreignObject class="rma-image" x="3" y="2" width="154" height="61"><img xmlns="http://www.w3.org/1999/xhtml" src="${mapImage}" alt="Map reproduced from the source lecture" style="width:100%;height:100%;object-fit:contain"/></foreignObject>${text(80,68,COPY.map,'muted',TYPE.small,'middle')}</g>
    <g class="rma-purpose">${text(123,14,COPY.purpose,'bold',TYPE.lead,'middle')}${arrow(92,31,102,31,'rma-purpose-arrow')}${text(127,34,COPY.model,'accent bold',TYPE.lead,'middle')}${lines(127,48,COPY.detail,'',TYPE.body,7,'middle')}<path class="rma-focus" d="M96 41H157V62H96Z"/></g>
    ${COPY.contracts.map((c,i)=>{const y=4+i*21;return `<g class="rma-contract rma-contract-${i}">${rect(54,y,52,16)}${text(80,y+6,c.name,'bold',TYPE.body,'middle')}${text(80,y+12,COPY.spec,'',TYPE.body,'middle')}${lines(22,y+7,c.left,'',TYPE.body,5,'middle')}${lines(139,y+7,c.right,'',TYPE.body,5,'middle')}${pair(42,53,y+8,`${i}-a`)}${pair(107,118,y+8,`${i}-b`)}</g>`}).join('')}`,'pp.26–28',`
      .rma .rma-focus{fill:none;stroke:${ROLE.accent};stroke-width:.45;stroke-dasharray:1 1}
    `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rma-map,.rma-purpose,.rma-contract'),{opacity:0})
  gsap.set(q('.rma-arrow .rm-edge,.rma-purpose-arrow .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rma-arrow .rm-head,.rma-purpose-arrow .rm-head'),{opacity:0})
  tl.to(q('.rma-map'),{opacity:1,duration:D(0,.12)},T(0,.06))
  tl.to(q('.rma-image'),{attr:{x:1,y:6,width:88,height:53},duration:D(1,.14),ease:'power2.inOut'},T(1,.04))
  tl.to(q('.rma-map text'),{attr:{x:45},duration:D(1,.14),ease:'power2.inOut'},T(1,.04))
  tl.to(q('.rma-purpose'),{opacity:1,duration:D(1,.12)},T(1,.25))
  tl.to(q('.rma-purpose-arrow .rm-edge'),{drawSVG:'100%',duration:D(1,.12)},T(1,.4))
  tl.to(q('.rma-purpose-arrow .rm-head'),{opacity:1,duration:D(1,.04)},T(1,.53))
  tl.to(q('.rma-map,.rma-purpose'),{opacity:0,duration:D(2,.1)},T(2,0))
  COPY.contracts.forEach((_,i)=>{
    const f=.17+i*.22
    tl.to(q(`.rma-contract-${i}`),{opacity:1,duration:D(2,.1)},T(2,f))
    tl.to(q(`.rma-contract-${i} .rm-edge`),{drawSVG:'100%',duration:D(2,.1)},T(2,f+.06))
    tl.to(q(`.rma-contract-${i} .rm-head`),{opacity:1,duration:D(2,.04)},T(2,f+.16))
  })
  return tl
})
