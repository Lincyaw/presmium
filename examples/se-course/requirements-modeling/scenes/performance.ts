import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, lines, timing, TYPE, ROLE } from './kit.ts'

const WORDS={static:'Static capacity',capacities:['Terminals','Simultaneous users','Information handled'],dynamic:'Dynamic performance',transactions:'20 transactions',ruler:['0 s','1 s','2 s'],condition:'< 1 second',result:'19 / 20 = 95%',remaining:'1 remaining'}
const DOTS=Array.from({length:20},(_,i)=>({x:31+(i%10)*9.5,y:31+Math.floor(i/10)*8.5}))
export default gsapScene(({root,gsap,at,durations,color})=>{
  root.innerHTML=frame('rm-performance',`
    <g class="rp-static">${text(80,10,WORDS.static,'bold',TYPE.lead,'middle')}
      ${WORDS.capacities.map((s,i)=>`<g class="rp-capacity rp-capacity-${i}"><path d="M${9+i*52} 19h37v18h-37ZM${14+i*52} 40h27M${27.5+i*52} 37v3" class="rm-edge"/>${Array.from({length:i+2},(_,j)=>`<rect x="${14+i*52+j*7}" y="25" width="4" height="6" class="rp-bar"/>`).join('')}${text(27.5+i*52,50,s,'',TYPE.body,'middle')}</g>`).join('')}
    </g>
    <g class="rp-dynamic">${text(80,8,WORDS.dynamic,'bold',TYPE.lead,'middle')}${text(80,17,WORDS.transactions,'',TYPE.body,'middle')}
      <path d="M20 57H145M20 54V60M82.5 54V60M145 54V60" class="rm-edge"/>
      ${WORDS.ruler.map((s,i)=>text(20+i*62.5,65,s,'',TYPE.body,'middle')).join('')}
      ${DOTS.map((p,i)=>`<circle class="rp-dot rp-dot-${i}" cx="${p.x}" cy="${p.y}" r="2.2"/>`).join('')}
    </g>
    <g class="rp-threshold"><path d="M82.5 22V58" class="rp-limit"/>${text(81,25,WORDS.condition,'accent',TYPE.body,'end')}</g>
    <g class="rp-result">${text(45,47,WORDS.result,'pass bold',TYPE.lead,'middle')}${text(121,47,WORDS.remaining,'',TYPE.body,'middle')}</g>
  `,'p.12',`.rm-performance .rp-bar{fill:${ROLE.system}}.rm-performance .rp-dot{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.45}.rm-performance .rp-limit{fill:none;stroke:${ROLE.accent};stroke-width:.6;stroke-dasharray:1.4 1}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rp-static,.rp-capacity,.rp-dynamic,.rp-dot,.rp-threshold,.rp-result'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.08)},T(k,f))
  show('.rp-static',0,.02);WORDS.capacities.forEach((_,i)=>show(`.rp-capacity-${i}`,0,.2+i*.23))
  tl.to(q('.rp-static'),{opacity:0,duration:D(1,.08)},T(1,.01));show('.rp-dynamic',1,.17)
  q('.rp-dot').forEach((dot,i)=>tl.to(dot,{opacity:1,duration:D(1,.05)},T(1,.31+i*.022)))
  show('.rp-threshold',2,.03)
  // Each position is a visual proportion, not an empirical latency measurement.
  q('.rp-dot').forEach((dot,i)=>{
    const fast=i<19,targetX=fast?25+(i%10)*5.3:121,targetY=fast?31+Math.floor(i/10)*7:33
    tl.to(dot,{attr:{cx:targetX,cy:targetY},fill:color(fast?'ok':'surface'),stroke:color(fast?'ok':'line-strong'),duration:D(2,.1),ease:'power2.inOut'},T(2,.21+i*.021))
  })
  show('.rp-result',2,.79)
  return tl
})
