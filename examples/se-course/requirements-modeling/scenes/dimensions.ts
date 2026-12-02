import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, lines, arrow, timing, ROLE, TYPE } from './kit.ts'

const WORDS={system:'System',function:['Functionality','What it does'],interface:['External interfaces','People · hardware · software'],performance:['Performance','Capacity · time'],quality:['Quality requirements','Security · maintainability'],constraint:['Design constraints','Standards · environment']}
export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rm-dimensions',`
    <g class="rd-system"><rect x="59" y="26" width="42" height="22" rx="2" class="rm-panel"/>${text(80,39,WORDS.system,'bold',TYPE.lead,'middle')}</g>
    <g class="rd-function"><path d="M65 29h30v16H65Z" class="rd-function-box"/>${lines(80,8,WORDS.function,'',TYPE.body,5,'middle')}<path d="M80 16V26" class="rm-edge"/></g>
    <g class="rd-interface">${arrow(29,37,58,37)}${arrow(102,37,132,37)}${lines(2,27,WORDS.interface,'',TYPE.small,28)}<circle cx="18" cy="37" r="5" class="rd-external"/><circle cx="143" cy="37" r="5" class="rd-external"/></g>
    <g class="rd-performance"><path d="M60 52H100M60 50V54M80 50V54M100 50V54" class="rm-edge"/>${lines(80,61,WORDS.performance,'',TYPE.body,5,'middle')}</g>
    <g class="rd-quality"><ellipse cx="80" cy="37" rx="29" ry="17" class="rd-ring"/>${lines(110,9,WORDS.quality,'',TYPE.small,5)}<path d="M112 16L101 24" class="rm-edge"/></g>
    <g class="rd-constraint"><path d="M49 20H111V55H49Z" class="rd-boundary"/>${lines(2,63,WORDS.constraint,'',TYPE.small,5)}<path d="M45 60L49 55" class="rm-edge"/></g>
  `,'pp.9,13',`.rm-dimensions .rd-function-box{fill:none;stroke:${ROLE.accent};stroke-width:.4}.rm-dimensions .rd-external{fill:${ROLE.surface};stroke:${ROLE.user};stroke-width:.5}.rm-dimensions .rd-ring{fill:none;stroke:${ROLE.third};stroke-width:.55;stroke-dasharray:1.6 1}.rm-dimensions .rd-boundary{fill:none;stroke:${ROLE.system};stroke-width:.65}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rd-system,.rd-function,.rd-interface,.rd-performance,.rd-quality,.rd-constraint'),{opacity:0})
  gsap.set(q('.rd-interface .rm-edge,.rd-function>.rm-edge,.rd-performance>.rm-edge,.rd-boundary'),{drawSVG:'0%'})
  gsap.set(q('.rm-head'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.09)},T(k,f))
  show('.rd-system',0,.03);show('.rd-function',0,.22)
  tl.to(q('.rd-function>.rm-edge'),{drawSVG:'100%',duration:D(0,.12)},T(0,.38))
  show('.rd-interface',1,.06);tl.to(q('.rd-interface .rm-edge'),{drawSVG:'100%',duration:D(1,.14)},T(1,.23));show('.rd-interface .rm-head',1,.37)
  show('.rd-performance',2,.07);tl.to(q('.rd-performance>.rm-edge'),{drawSVG:'100%',duration:D(2,.15)},T(2,.25))
  show('.rd-quality',3,.07)
  show('.rd-constraint',4,.06);tl.to(q('.rd-boundary'),{drawSVG:'100%',duration:D(4,.15)},T(4,.23))
  return tl
})
