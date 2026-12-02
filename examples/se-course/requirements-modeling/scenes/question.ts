import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, box, arrow, timing, ROLE, TYPE } from './kit.ts'

const WORDS = { customer:'Customer', request:'Borrow a book', system:'Library', gap:'What must happen?', route:['Requirements','Models','Checks'] }
export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rm-question',`
    <g class="rq-customer"><circle cx="15" cy="24" r="3" class="rq-person"/><path d="M15 27V40M8 32H22M15 40L9 48M15 40L21 48" class="rq-person"/>${text(15,55,WORDS.customer,'',TYPE.body,'middle')}</g>
    <g class="rq-system"><rect x="88" y="17" width="61" height="37" rx="2" class="rm-panel"/>${text(118.5,25,WORDS.system,'bold',TYPE.lead,'middle')}</g>
    <g class="rq-request"><path d="M0 0H15V12H0ZM2 0V12" class="rq-book"/>${text(7.5,19,WORDS.request,'',TYPE.body,'middle')}</g>
    ${arrow(34,35,84,35,'rq-send')}
    <g class="rq-gap">${text(118.5,43,'?','accent bold',TYPE.big,'middle')}${text(118.5,62,WORDS.gap,'',TYPE.body,'middle')}</g>
    ${WORDS.route.map((s,i)=>box(30+i*43,51,39,14,s,`rq-stop rq-stop-${i}`)).join('')}
    ${arrow(69,58,73,58,'rq-route rq-route-0')}${arrow(112,58,116,58,'rq-route rq-route-1')}
  `,'pp.1–4,32,52',`.rm-question .rq-person{fill:none;stroke:${ROLE.user};stroke-width:.8;stroke-linecap:round}.rm-question .rq-book{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.5}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rq-customer,.rq-request,.rq-system,.rq-gap,.rq-send,.rq-stop,.rq-route'),{opacity:0})
  gsap.set(q('.rq-request'),{x:43,y:29})
  gsap.set(q('.rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rm-head'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.09)},T(k,f))
  const draw=(s:string,k:number,f:number)=>{show(s,k,f);tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.12)},T(k,f));show(`${s} .rm-head`,k,f+.12)}
  show('.rq-customer',0,.04);show('.rq-system',0,.21);show('.rq-request',0,.43)
  draw('.rq-send',1,.04)
  tl.to(q('.rq-request'),{x:95,y:31,duration:D(1,.13),ease:'power2.inOut'},T(1,.23))
  show('.rq-gap',1,.48)
  tl.to(q('.rq-system,.rq-gap,.rq-send'),{opacity:0,duration:D(2,.08)},T(2,.02))
  tl.to(q('.rq-customer'),{y:-7,duration:D(2,.12)},T(2,.14))
  tl.to(q('.rq-request'),{x:6,y:51,duration:D(2,.14),ease:'power2.inOut'},T(2,.14))
  show('.rq-stop-0',2,.34);draw('.rq-route-0',2,.48);show('.rq-stop-1',2,.62);draw('.rq-route-1',2,.72);show('.rq-stop-2',2,.86)
  return tl
})
