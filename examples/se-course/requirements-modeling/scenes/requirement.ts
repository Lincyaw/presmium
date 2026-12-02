import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, lines, arrow, timing, TYPE, ROLE } from './kit.ts'

const WORDS={user:'Client',system:'System',feature:'Borrow book',constraint:'Acceptance condition',view:'User-visible behavior',inside:'WHAT',outside:'HOW',implementation:['Architecture','Implementation'],document:['Requirements','specification']}
export default gsapScene(({root,gsap,at,durations,color})=>{
  root.innerHTML=frame('rm-requirement',`
    <g class="rr-base"><circle cx="14" cy="25" r="3" class="rr-user"/><path d="M14 28V40M7 33H21M14 40L8 47M14 40L20 47" class="rr-user"/>${text(14,54,WORDS.user,'',TYPE.body,'middle')}
      <rect x="43" y="16" width="65" height="34" rx="2" class="rm-panel"/>${text(75.5,24,WORDS.system,'bold',TYPE.lead,'middle')}</g>
    ${arrow(25,35,48,35,'rr-link')}
    <g class="rr-feature"><rect x="52" y="29" width="47" height="13" rx="2" class="rr-feature-shape"/>${text(75.5,37,WORDS.feature,'',TYPE.body,'middle')}</g>
    <g class="rr-constraint"><path d="M39 12H112V55H39Z" class="rr-condition"/>${text(75.5,8,WORDS.constraint,'accent',TYPE.body,'middle')}</g>
    <g class="rr-what">${text(43,62,WORDS.inside,'accent bold',TYPE.lead)}${text(59,62,WORDS.view,'',TYPE.body)}</g>
    <g class="rr-how"><path d="M124 18h29v28h-29Z" class="rr-condition"/>${text(138.5,15,WORDS.outside,'muted',TYPE.body,'middle')}${lines(138.5,29,WORDS.implementation,'muted',TYPE.small,6,'middle')}</g>
    ${arrow(109,35,122,35,'rr-to-document')}
    <g class="rr-document"><path d="M123 19H148L156 27V52H123ZM148 19V27H156" class="rm-panel"/>${lines(139,35,WORDS.document,'',TYPE.small,6,'middle')}<path d="M128 45H151" class="rm-edge"/></g>
  `,'pp.5–8',`.rm-requirement .rr-user{fill:none;stroke:${ROLE.user};stroke-width:.7;stroke-linecap:round}.rm-requirement .rr-feature-shape{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.45}.rm-requirement .rr-condition{fill:none;stroke:${ROLE.line};stroke-width:.4;stroke-dasharray:1.4 1}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rr-base,.rr-link,.rr-feature,.rr-constraint,.rr-what,.rr-how,.rr-document,.rr-to-document'),{opacity:0})
  gsap.set(q('.rr-link .rm-edge,.rr-to-document .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rm-head'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.09)},T(k,f))
  const draw=(s:string,k:number,f:number)=>{show(s,k,f);tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.13)},T(k,f));show(`${s} .rm-head`,k,f+.13)}
  show('.rr-base',0,.03);draw('.rr-link',0,.24);show('.rr-feature',0,.47)
  show('.rr-constraint',1,.08)
  tl.to(q('.rr-constraint .rr-condition'),{stroke:color('accent'),duration:D(1,.12)},T(1,.35))
  show('.rr-what',2,.08);show('.rr-how',2,.35)
  tl.to(q('.rr-how'),{opacity:0,duration:D(3,.09)},T(3,.02))
  draw('.rr-to-document',3,.22);show('.rr-document',3,.44)
  return tl
})
