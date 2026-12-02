import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, timing, TYPE, ROLE } from './kit.ts'

const COPY={system:'Library',customer:'Customer',librarian:'Librarian',cases:['borrow book','return book','library update']}
const person=(x:number,y:number,key:string,label:string)=>`<g class="rmu-actor rmu-${key}"><circle class="rmu-person" cx="${x}" cy="${y}" r="2.2"/><path class="rmu-person" d="M${x} ${y+2.2}V${y+10}M${x-4} ${y+5}H${x+4}M${x} ${y+10}l-4 5M${x} ${y+10}l4 5"/>${text(x,y+21,label,'',TYPE.body,'middle')}</g>`

export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rmu',`
    <g class="rmu-boundary"><rect class="rm-panel" x="45" y="3" width="70" height="65" rx="1.5"/>${text(80,11,COPY.system,'bold',TYPE.lead,'middle')}</g>
    ${person(18,24,'customer',COPY.customer)}${person(142,37,'librarian',COPY.librarian)}
    <path class="rmu-link rmu-borrow-link" d="M22 29L58 25"/><path class="rmu-link rmu-return-link" d="M22 29L58 43"/><path class="rmu-link rmu-update-link" d="M138 42L102 59"/>
    ${[25,43,59].map((y,i)=>`<g class="rmu-case rmu-case-${i}"><ellipse class="rmu-ellipse" cx="80" cy="${y}" rx="22" ry="6.5"/>${text(80,y+1.3,COPY.cases[i]!,'',TYPE.body,'middle')}</g>`).join('')}`,'p.32',`
      .rmu .rmu-person{fill:none;stroke:${ROLE.user};stroke-width:.55;stroke-linejoin:round;stroke-linecap:round}
      .rmu .rmu-librarian .rmu-person{stroke:${ROLE.system}}
      .rmu .rmu-link{fill:none;stroke:${ROLE.line};stroke-width:.4}
      .rmu .rmu-ellipse{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.45}
    `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rmu-boundary,.rmu-actor,.rmu-case'),{opacity:0})
  gsap.set(q('.rmu-link'),{drawSVG:'0%'})
  tl.to(q('.rmu-boundary'),{opacity:1,duration:D(0,.12)},T(0,.06))
  tl.to(q('.rmu-customer'),{opacity:1,duration:D(0,.12)},T(0,.27))
  tl.to(q('.rmu-librarian'),{opacity:1,duration:D(0,.12)},T(0,.5))
  tl.to(q('.rmu-borrow-link'),{drawSVG:'100%',duration:D(1,.12)},T(1,.05))
  tl.to(q('.rmu-case-0'),{opacity:1,duration:D(1,.1)},T(1,.2))
  tl.to(q('.rmu-return-link'),{drawSVG:'100%',duration:D(1,.12)},T(1,.43))
  tl.to(q('.rmu-case-1'),{opacity:1,duration:D(1,.1)},T(1,.58))
  tl.to(q('.rmu-update-link'),{drawSVG:'100%',duration:D(2,.12)},T(2,.06))
  tl.to(q('.rmu-case-2'),{opacity:1,duration:D(2,.1)},T(2,.23))
  return tl
})
