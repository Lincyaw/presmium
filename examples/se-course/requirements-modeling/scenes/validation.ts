import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, lines, arrow, timing, TYPE, ROLE } from './kit.ts'

const WORDS={document:['Requirements','specification'],clients:'Clients',developers:'Developers',review:'Review',criteria:'Quality criteria',testing:'Future testing',prototype:'UI prototype',feasibility:'Feasibility',throwaway:'Throw-away',evolutionary:'Evolutionary'}
export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rm-validation',`
    <g class="rv-document"><path d="M61 15H88L98 25V49H61ZM88 15V25H98" class="rm-panel"/>${lines(79.5,30,WORDS.document,'bold',TYPE.body,6,'middle')}${text(79.5,44,WORDS.criteria,'',TYPE.small,'middle')}</g>
    <g class="rv-clients"><circle cx="15" cy="27" r="3" class="rv-person"/><path d="M15 30V40M8 34H22" class="rv-person"/>${text(15,48,WORDS.clients,'',TYPE.body,'middle')}</g>
    <g class="rv-developers"><circle cx="144" cy="27" r="3" class="rv-person rv-dev"/><path d="M144 30V40M137 34H151" class="rv-person rv-dev"/>${text(144,48,WORDS.developers,'',TYPE.body,'middle')}</g>
    ${arrow(25,31,59,31,'rv-review rv-review-left')}${arrow(134,31,100,31,'rv-review rv-review-right')}
    <g class="rv-review-label">${text(79.5,8,WORDS.review,'accent bold',TYPE.lead,'middle')}</g>
    <g class="rv-check"><path d="M101 45l3 3l7 -7" class="rv-tick"/></g>
    <g class="rv-prototype"><rect x="113" y="18" width="43" height="29" rx="1.8" class="rm-panel"/><path d="M113 24H156" class="rm-edge"/><rect x="119" y="29" width="29" height="4" rx=".5" class="rv-field"/><rect x="119" y="37" width="14" height="5" rx=".5" class="rv-field"/>${text(134.5,55,WORDS.prototype,'',TYPE.body,'middle')}</g>
    ${arrow(98,32,111,32,'rv-to-prototype')}
    <g class="rv-feasibility">${text(80,61,WORDS.feasibility,'accent',TYPE.body,'middle')}${text(80,68,WORDS.testing,'',TYPE.body,'middle')}</g>
    <g class="rv-choices"><path d="M134.5 48V61H118M134.5 61H153" class="rm-edge"/>${text(116,67,WORDS.throwaway,'',TYPE.small,'middle')}${text(148,67,WORDS.evolutionary,'',TYPE.small,'middle')}</g>
  `,'p.14',`.rm-validation .rv-person{fill:none;stroke:${ROLE.user};stroke-width:.7;stroke-linecap:round}.rm-validation .rv-dev{stroke:${ROLE.system}}.rm-validation .rv-tick{fill:none;stroke:${ROLE.pass};stroke-width:1;stroke-linecap:round;stroke-linejoin:round}.rm-validation .rv-field{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.3}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rv-document,.rv-clients,.rv-developers,.rv-review,.rv-review-label,.rv-check,.rv-prototype,.rv-to-prototype,.rv-feasibility,.rv-choices'),{opacity:0})
  gsap.set(q('.rv-review .rm-edge,.rv-to-prototype .rm-edge,.rv-tick,.rv-choices .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rm-head'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.09)},T(k,f))
  const draw=(s:string,k:number,f:number)=>{show(s,k,f);tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.13)},T(k,f));show(`${s} .rm-head`,k,f+.13)}
  show('.rv-document',0,.02);show('.rv-clients,.rv-developers',0,.18);draw('.rv-review-left',0,.34);draw('.rv-review-right',0,.52);show('.rv-review-label,.rv-check',0,.7)
  tl.to(q('.rv-tick'),{drawSVG:'100%',duration:D(0,.11)},T(0,.78))
  tl.to(q('.rv-developers,.rv-review-right'),{opacity:0,duration:D(1,.08)},T(1,.02))
  draw('.rv-to-prototype',1,.22);show('.rv-prototype',1,.44);show('.rv-feasibility',1,.65)
  show('.rv-choices',2,.09);tl.to(q('.rv-choices .rm-edge'),{drawSVG:'100%',duration:D(2,.14)},T(2,.27))
  return tl
})
