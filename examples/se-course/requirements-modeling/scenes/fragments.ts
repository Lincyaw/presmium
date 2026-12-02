import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, box, frame, text, timing, TYPE, ROLE } from './kit.ts'

const WORDS={actors:['User','App','PaymentGateway','Bank'], opt:'opt',guard:'[has gift wrapping]',wrap:'Choose gift wrapping',
  yes:'true',no:'false',skip:'skip optional action',alt:'alt',card:'[payment with card]',details:'Enter card details',pay:'Pay with card',
  transfer:'[information for wire transfer]',info:'Information for wire transfer',wire:'Pay with wire transfer'}
export default gsapScene(({root,gsap,at,durations,color})=>{
  const xs=[15,55,105,145]
  root.innerHTML=frame('rm-fragments',`${xs.map((x,i)=>`${box(x-(i===2?20:13),1,i===2?40:26,8,WORDS.actors[i]!)}<path class="fg-life" d="M${x} 9V68"/>`).join('')}
    <g class="fg-opt"><rect class="fg-bound" x="2" y="13" width="75" height="19"/>
      ${text(5,17,WORDS.opt,'bold',TYPE.small)}${text(19,17,WORDS.guard,'',TYPE.small)}
      <g class="fg-action">${arrow(16,26,54,26)}${text(18,23,WORDS.wrap,'',TYPE.small)}</g>
      <g class="fg-true">${text(81,24,WORDS.yes,'pass',TYPE.body)}</g>
      <g class="fg-false">${text(81,21,WORDS.no,'fail',TYPE.body)}${text(81,28,WORDS.skip,'muted',TYPE.small)}</g>
    </g>
    <g class="fg-alt"><rect class="fg-bound" x="2" y="36" width="155" height="33"/>
      ${text(5,40,WORDS.alt,'bold',TYPE.small)}
      <path class="fg-separator" d="M2 52H157"/>
      <g class="fg-card">${text(17,40,WORDS.card,'',TYPE.small)}${arrow(16,48,54,48)}${text(18,45,WORDS.details,'',TYPE.small)}${arrow(56,48,104,48)}${text(66,45,WORDS.pay,'',TYPE.small)}</g>
      <g class="fg-transfer">${text(17,56,WORDS.transfer,'',TYPE.small)}${arrow(54,61,16,61)}${text(59,61,WORDS.info,'',TYPE.small)}${arrow(16,66,144,66)}${text(71,65,WORDS.wire,'',TYPE.small)}</g>
    </g>`, 'pp.49–51',`
      .rm-fragments .fg-life{fill:none;stroke:${ROLE.line};stroke-width:.25;stroke-dasharray:1 1}
      .rm-fragments .fg-bound{fill:none;stroke:${ROLE.line};stroke-width:.4}
      .rm-fragments .fg-separator{stroke:${ROLE.line};stroke-width:.3;stroke-dasharray:1 1}
  `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.fg-opt,.fg-action,.fg-true,.fg-false,.fg-alt'),{opacity:0})
  gsap.set(q('.fg-action .rm-edge,.fg-card .rm-edge,.fg-transfer .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.fg-action .rm-head,.fg-card .rm-head,.fg-transfer .rm-head'),{opacity:0})
  tl.to(q('.fg-opt'),{opacity:1,duration:D(0,.05)},T(0,.04))
  tl.to(q('.fg-true'),{opacity:1,duration:D(0,.05)},T(0,.17))
  tl.to(q('.fg-action'),{opacity:1,duration:D(0,.04)},T(0,.31))
  tl.to(q('.fg-action .rm-edge'),{drawSVG:'100%',duration:D(0,.1)},T(0,.38))
  tl.to(q('.fg-action .rm-head'),{opacity:1,duration:D(0,.03)},T(0,.49))
  tl.to(q('.fg-action,.fg-true'),{opacity:0,duration:D(1,.06)},T(1,.04))
  tl.to(q('.fg-false'),{opacity:1,duration:D(1,.06)},T(1,.2))
  tl.to(q('.fg-opt'),{opacity:.45,duration:D(2,.05)},T(2,.02))
  tl.to(q('.fg-alt'),{opacity:1,duration:D(2,.05)},T(2,.13))
  tl.set(q('.fg-transfer'),{opacity:.25},T(2,.13))
  q('.fg-card .rm-edge').forEach((edge,i)=>tl.to(edge,{drawSVG:'100%',duration:D(2,.09)},T(2,.23+i*.18)))
  q('.fg-card .rm-head').forEach((head,i)=>tl.to(head,{opacity:1,duration:D(2,.025)},T(2,.33+i*.18)))
  tl.to(q('.fg-card .rm-edge'),{stroke:color('accent'),duration:D(2,.05)},T(2,.64))
  tl.to(q('.fg-card'),{opacity:.25,duration:D(3,.05)},T(3,.03))
  tl.to(q('.fg-transfer'),{opacity:1,duration:D(3,.05)},T(3,.13))
  q('.fg-transfer .rm-edge').forEach((edge,i)=>tl.to(edge,{drawSVG:'100%',duration:D(3,.09)},T(3,.25+i*.18)))
  q('.fg-transfer .rm-head').forEach((head,i)=>tl.to(head,{opacity:1,duration:D(3,.025)},T(3,.35+i*.18)))
  tl.to(q('.fg-transfer .rm-edge'),{stroke:color('accent'),duration:D(3,.05)},T(3,.66))
  return tl
})
