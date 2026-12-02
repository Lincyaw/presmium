import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, lines, text, timing, TYPE, ROLE } from './kit.ts'

const WORDS={on:'On',off:'Off',switch:'Push switch',pressure:'High-pressure alarm',temperature:'High-temperature alarm',restart:'Restart',
  states:'Q: finite states',inputs:'I: finite inputs',delta:'δ: Q × I → Q',partial:'δ may be partial'}
const node=(x:number,y:number,name:string)=>`<circle class="st-state" cx="${x}" cy="${y}" r="8"/>${text(x,y+1.3,name,'',TYPE.body,'middle')}`
export default gsapScene(({root,gsap,at,durations,color})=>{
  root.innerHTML=frame('rm-states',`
    <g class="st-switch">${node(35,23,WORDS.on)}${node(125,23,WORDS.off)}
      <g class="st-switch-edge"><path class="rm-edge" d="M35 15V7H125V15"/><path class="rm-head" d="M125 15l-1.1-2.1h2.2Z"/>${text(80,5,WORDS.switch,'',TYPE.small,'middle')}</g>
      <g class="st-switch-back"><path class="rm-edge" d="M125 31V38H35V31"/><path class="rm-head" d="M35 31l-1.1 2.1h2.2Z"/>${text(80,43,WORDS.switch,'',TYPE.small,'middle')}</g>
      <circle class="st-token" cx="35" cy="23" r="10"/>
    </g>
    <g class="st-alarm">${node(35,23,WORDS.on)}${node(125,23,WORDS.off)}
      <g class="st-alarm-edge st-pressure"><path class="rm-edge" d="M35 15V7H125V15"/><path class="rm-head" d="M125 15l-1.1-2.1h2.2Z"/>${text(80,5,WORDS.pressure,'',TYPE.small,'middle')}</g>
      <g class="st-alarm-edge st-temperature">${arrow(43,23,117,23)}${text(80,20,WORDS.temperature,'',TYPE.small,'middle')}</g>
      <g class="st-alarm-edge st-restart"><path class="rm-edge" d="M125 31V39H35V31"/><path class="rm-head" d="M35 31l-1.1 2.1h2.2Z"/>${text(80,44,WORDS.restart,'',TYPE.small,'middle')}</g>
      <circle class="st-alarm-token st-token" cx="35" cy="23" r="10"/>
    </g>
    <g class="st-formal">${text(5,54,WORDS.states,'',TYPE.body)}${text(5,61,WORDS.inputs,'',TYPE.body)}
      ${text(91,54,WORDS.delta,'bold',TYPE.lead)}${text(91,62,WORDS.partial,'muted',TYPE.small)}</g>`, 'pp.55–56,58',`
      .rm-states .st-state{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.5}
      .rm-states .st-token{fill:none;stroke:${ROLE.accent};stroke-width:.65}
  `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.st-alarm,.st-formal'),{opacity:0})
  gsap.set(q('.st-switch-edge .rm-edge,.st-switch-back .rm-edge,.st-alarm-edge .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.st-switch-edge .rm-head,.st-switch-back .rm-head,.st-alarm-edge .rm-head'),{opacity:0})
  const draw=(s:string,k:number,f:number)=>{
    tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.08)},T(k,f))
    tl.to(q(`${s} .rm-head`),{opacity:1,duration:D(k,.025)},T(k,f+.09))
  }
  draw('.st-switch-edge',0,.04)
  tl.to(q('.st-switch .st-token'),{attr:{cy:7,r:2},duration:D(0,.04)},T(0,.2))
  tl.to(q('.st-switch .st-token'),{attr:{cx:125},duration:D(0,.07),ease:'power2.inOut'},T(0,.25))
  tl.to(q('.st-switch .st-token'),{attr:{cy:23,r:10},duration:D(0,.04)},T(0,.33))
  draw('.st-switch-back',0,.4)
  tl.to(q('.st-switch .st-token'),{attr:{cy:38,r:2},duration:D(0,.04)},T(0,.56))
  tl.to(q('.st-switch .st-token'),{attr:{cx:35},duration:D(0,.07),ease:'power2.inOut'},T(0,.61))
  tl.to(q('.st-switch .st-token'),{attr:{cy:23,r:10},duration:D(0,.04)},T(0,.69))
  tl.to(q('.st-switch'),{opacity:0,duration:D(1,.06)},T(1,.02))
  tl.to(q('.st-alarm'),{opacity:1,duration:D(1,.06)},T(1,.13))
  draw('.st-pressure',1,.2)
  tl.to(q('.st-alarm-token'),{attr:{cy:7,r:2},duration:D(1,.03)},T(1,.32))
  tl.to(q('.st-alarm-token'),{attr:{cx:125},duration:D(1,.06),ease:'power2.inOut'},T(1,.36))
  tl.to(q('.st-alarm-token'),{attr:{cy:23,r:10},duration:D(1,.03)},T(1,.43))
  draw('.st-temperature',1,.49)
  draw('.st-restart',1,.64)
  tl.to(q('.st-alarm-token'),{attr:{cy:39,r:2},duration:D(1,.025)},T(1,.77))
  tl.to(q('.st-alarm-token'),{attr:{cx:35},duration:D(1,.05),ease:'power2.inOut'},T(1,.81))
  tl.to(q('.st-alarm-token'),{attr:{cy:23,r:10},duration:D(1,.025)},T(1,.87))
  tl.to(q('.st-formal'),{opacity:1,duration:D(2,.07)},T(2,.08))
  tl.to(q('.st-restart .rm-edge'),{stroke:color('accent'),duration:D(2,.06)},T(2,.24))
  return tl
})
