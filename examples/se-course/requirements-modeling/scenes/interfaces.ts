import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, lines, box, arrow, timing, ROLE, TYPE } from './kit.ts'

const WORDS={source:'Source',software:['Software','system'],destination:'Destination',input:'Input',output:'Output',purpose:'Purpose',units:'Units of measure',formats:['Data / command','formats'],screen:['Screen / window','formats'],range:'Valid range',accuracy:'Accuracy / tolerance',relationships:'Relationships to other I/O'}
export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rm-interfaces',`
    ${box(3,24,31,17,WORDS.source,'ri-source')}
    <g class="ri-system"><rect x="63" y="20" width="34" height="25" rx="2" class="rm-panel"/>${lines(80,30,WORDS.software,'bold',TYPE.body,5,'middle')}</g>
    ${box(126,24,31,17,WORDS.destination,'ri-destination')}
    <g class="ri-input">${arrow(35,32.5,62,32.5)}${text(48.5,27,WORDS.input,'',TYPE.body,'middle')}</g>
    <g class="ri-output">${arrow(98,32.5,125,32.5)}${text(111.5,27,WORDS.output,'',TYPE.body,'middle')}</g>
    <g class="ri-format"><path d="M48 24V15H13M112 24V15H147" class="rm-edge"/>${text(13,10,WORDS.purpose,'',TYPE.body)}${text(99,10,WORDS.units,'',TYPE.body)}${lines(21,53,WORDS.formats,'',TYPE.body,5,'middle')}${lines(139,53,WORDS.screen,'',TYPE.body,5,'middle')}<path d="M21 42V47M139 42V47" class="rm-edge"/></g>
    <g class="ri-range"><path d="M43 44H117" class="ri-scale"/>${[43,54,65,76,87,98,109,117].map(x=>`<path d="M${x} 42V46" class="rm-edge"/>`).join('')}${text(80,52,WORDS.range,'accent',TYPE.body,'middle')}${text(80,59,WORDS.accuracy,'',TYPE.body,'middle')}${text(80,67,WORDS.relationships,'',TYPE.body,'middle')}</g>
  `,'p.11',`.rm-interfaces .ri-scale{fill:none;stroke:${ROLE.accent};stroke-width:1.2}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.ri-source,.ri-system,.ri-destination,.ri-input,.ri-output,.ri-format,.ri-range'),{opacity:0})
  gsap.set(q('.ri-input .rm-edge,.ri-output .rm-edge,.ri-format .rm-edge,.ri-scale'),{drawSVG:'0%'})
  gsap.set(q('.ri-input .rm-head,.ri-output .rm-head'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.09)},T(k,f))
  const draw=(s:string,k:number,f:number)=>{show(s,k,f);tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.12)},T(k,f));show(`${s} .rm-head`,k,f+.12)}
  show('.ri-source',0,.03);draw('.ri-input',0,.17);show('.ri-system',0,.34);draw('.ri-output',0,.5);show('.ri-destination',0,.66)
  show('.ri-format',1,.07);tl.to(q('.ri-format .rm-edge'),{drawSVG:'100%',duration:D(1,.14)},T(1,.29))
  show('.ri-range',2,.06);tl.to(q('.ri-scale'),{drawSVG:'100%',duration:D(2,.15)},T(2,.25))
  return tl
})
