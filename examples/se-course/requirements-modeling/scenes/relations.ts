import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, box, timing, TYPE, ROLE } from './kit.ts'

const COPY={composition:'Composition',aggregation:'Aggregation',generalization:'Generalization',whole:'Whole',part:'Part',exclusive:'exclusive part-of',independent:'independent part',polygon:'Polygon',rectangle:'Rectangle',kind:'kind-of'}

export default gsapScene(({root,gsap,at,durations})=>{
  const part=(y:number,key:string,filled:boolean)=>`<g class="rmr-${key}">${text(5,y,COPY[key as 'composition'|'aggregation'],'bold',TYPE.body)}${box(5,y+5,29,12,COPY.whole)}${box(61,y+5,29,12,COPY.part)}<path class="rmr-line" d="M41 ${y+11}H61"/><path class="rmr-diamond ${filled?'rmr-filled':''}" d="M34 ${y+11}l3.5 -2.3 3.5 2.3 -3.5 2.3Z"/>${text(5,y+24,filled?COPY.exclusive:COPY.independent,'muted',TYPE.body)}</g>`
  root.innerHTML=frame('rmr',`${part(7,'composition',true)}${part(40,'aggregation',false)}
    <g class="rmr-inheritance">${text(130,7,COPY.generalization,'bold',TYPE.body,'middle')}${box(106,12,48,14,COPY.polygon)}${box(106,49,48,14,COPY.rectangle)}<path class="rmr-line" d="M130 49V30"/><path class="rmr-triangle" d="M130 26l-3 4h6Z"/>${text(136,40,COPY.kind,'muted',TYPE.body)}</g>`,'pp.40–42',`
      .rmr .rmr-line{fill:none;stroke:${ROLE.line};stroke-width:.5}
      .rmr .rmr-diamond,.rmr .rmr-triangle{fill:${ROLE.surface};stroke:${ROLE.ink};stroke-width:.5;stroke-linejoin:round}
      .rmr .rmr-filled{fill:${ROLE.ink}}
    `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rmr-composition,.rmr-aggregation,.rmr-inheritance'),{opacity:0})
  gsap.set(q('.rmr-line'),{drawSVG:'0%'})
  gsap.set(q('.rmr-diamond,.rmr-triangle'),{opacity:0})
  ;['composition','aggregation','inheritance'].forEach((key,k)=>{
    tl.to(q(`.rmr-${key}`),{opacity:1,duration:D(k,.1)},T(k,.05))
    tl.to(q(`.rmr-${key} .rmr-line`),{drawSVG:'100%',duration:D(k,.12),ease:'power2.inOut'},T(k,.24))
    tl.to(q(`.rmr-${key} .rmr-diamond,.rmr-${key} .rmr-triangle`),{opacity:1,duration:D(k,.08)},T(k,.4))
  })
  return tl
})
