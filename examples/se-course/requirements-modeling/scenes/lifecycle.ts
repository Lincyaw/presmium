import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, box, arrow, timing, TYPE, ROLE } from './kit.ts'

const COPY = {
  stages: ['Requirements', 'Design', 'Implementation', 'Validation'],
  delivery: ['Delivery /', 'maintenance'],
  verify: 'verify', models: ['Iterative', 'Spiral', 'Big bang', 'Agile'],
}
const STAIR = [{x:3,y:5},{x:34,y:17},{x:65,y:29},{x:96,y:41}]

export default gsapScene(({ root, gsap, at, durations, color }) => {
  const stages = COPY.stages.map((s,i)=>box(2+i*40,27,35,12,s,`rml-stage rml-stage-${i}`)).join('')
  const initial = [0,1,2].map(i=>arrow(37+i*40,33,41+i*40,33,`rml-first rml-first-${i}`)).join('')
  const forward = STAIR.map((p,i)=>{
    const next=i<3?STAIR[i+1]!:{x:127,y:53}
    return arrow(p.x+29,p.y+5,next.x,next.y+5,`rml-forward rml-forward-${i}`)
  }).join('')
  const feedback = [0,1,2,3].map(i=>{
    const a=i<3?STAIR[i+1]!:{x:127,y:53}, b=STAIR[i]!
    const x=a.x+4,y=a.y+12, ex=b.x+18,ey=b.y+12
    return `<g class="rml-feedback rml-feedback-${i}"><path class="rm-edge" d="M${x} ${y}V${y+4}H${ex}V${ey+1}"/><path class="rm-head" d="M${ex} ${ey}l-1.1 2.1h2.2Z"/></g>`
  }).join('')
  root.innerHTML=frame('rml',`${initial}${forward}${feedback}${stages}
    <g class="rml-delivery">${box(127,53,31,13,'')}${text(142.5,58.5,COPY.delivery[0]!,'',TYPE.small,'middle')}${text(142.5,63,COPY.delivery[1]!,'',TYPE.small,'middle')}</g>
    <g class="rml-verify-label">${text(83,9,COPY.verify,'accent bold',TYPE.lead)}<path class="rml-loop" d="M78 6a4 4 0 1 0 0 5"/><path class="rml-tip" d="M79 10l-2.4 -.6 1.3 2.1Z"/></g>
    ${COPY.models.map((s,i)=>`<g class="rml-model rml-model-${i}">${text(99+(i%2)*31,7+Math.floor(i/2)*9,s,'bold',TYPE.body)}</g>`).join('')}`,'pp.4,21,23',`
    .rml .rml-stage .rm-panel{fill:${ROLE.surface};stroke:${ROLE.system}}
    .rml .rml-feedback .rm-edge,.rml .rml-loop{fill:none;stroke:${ROLE.accent};stroke-width:.45}
    .rml .rml-feedback .rm-head,.rml .rml-tip{fill:${ROLE.accent}}
  `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)]
  const {T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rml-stage,.rml-first,.rml-forward,.rml-feedback,.rml-delivery,.rml-verify-label,.rml-model'),{opacity:0})
  gsap.set(q('.rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rm-head'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.1)},T(k,f))
  const draw=(s:string,k:number,f:number)=>{
    tl.set(q(s),{opacity:1},T(k,f))
    tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.12),ease:'power2.inOut'},T(k,f))
    tl.to(q(`${s} .rm-head`),{opacity:1,duration:D(k,.04)},T(k,f+.12))
  }
  COPY.stages.forEach((_,i)=>{show(`.rml-stage-${i}`,0,.04+i*.19);if(i<3)draw(`.rml-first-${i}`,0,.16+i*.19)})
  tl.to(q('.rml-first'),{opacity:0,duration:D(1,.08)},T(1,0))
  STAIR.forEach((p,i)=>tl.to(q(`.rml-stage-${i}`),{x:p.x-(2+i*40),y:p.y-27,duration:D(1,.15),ease:'power2.inOut'},T(1,.1+i*.1)))
  // Rectangles narrow while the same stage objects move into the descending lifecycle.
  tl.to(q('.rml-stage .rm-panel'),{attr:{width:29},duration:D(1,.15)},T(1,.1))
  tl.to(q('.rml-stage text'),{attr:{'font-size':TYPE.small},x:-3,duration:D(1,.15)},T(1,.1))
  for(let i=0;i<4;i++)draw(`.rml-forward-${i}`,1,.48+i*.08)
  show('.rml-delivery',1,.81)
  show('.rml-verify-label',2,.04)
  for(let i=0;i<4;i++)draw(`.rml-feedback-${i}`,2,.19+i*.16)
  COPY.models.forEach((_,i)=>show(`.rml-model-${i}`,3,.08+i*.18))
  tl.to(q('.rml-stage .rm-panel,.rml-delivery .rm-panel'),{stroke:color('accent'),duration:D(3,.12)},T(3,.79))
  return tl
})
