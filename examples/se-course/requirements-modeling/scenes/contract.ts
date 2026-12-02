import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, lines, box, arrow, timing, ROLE, TYPE } from './kit.ts'

const WORDS={input:'Inputs',validity:['Validity','checks'],operations:'Ordered operations',parameters:'Parameters',output:'Outputs',normal:'Input–output relation',abnormal:['Abnormal','situation'],response:'Response'}
export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rm-contract',`
    <g class="rc-input">${text(15,25,WORDS.input,'bold',TYPE.lead,'middle')}<circle cx="15" cy="36" r="3" class="rc-token"/></g>
    <g class="rc-gate"><path d="M40 24L51 36L40 48L29 36Z" class="rm-panel"/>${lines(40,34,WORDS.validity,'',TYPE.small,5,'middle')}</g>
    ${arrow(20,36,28,36,'rc-to-gate')}
    <g class="rc-process"><rect x="63" y="26" width="51" height="20" rx="1.5" class="rm-panel"/>${text(88.5,31,WORDS.operations,'',TYPE.body,'middle')}<path d="M72 38H105" class="rm-edge"/>${[72,88,104].map((x,i)=>`<circle cx="${x}" cy="38" r="2.8" class="rc-operation"/>${text(x,39.1,String(i+1),'',TYPE.small,'middle')}`).join('')}${text(88.5,17,WORDS.parameters,'',TYPE.body,'middle')}<path d="M88.5 19V25" class="rm-edge"/></g>
    ${arrow(52,36,62,36,'rc-to-process')}
    ${arrow(115,36,132,36,'rc-to-output')}
    <g class="rc-output"><circle cx="143" cy="36" r="6" class="rc-result"/>${text(143,25,WORDS.output,'bold',TYPE.lead,'middle')}</g>
    <g class="rc-relation"><path d="M15 12H143" class="rm-edge"/>${text(79,8,WORDS.normal,'accent',TYPE.body,'middle')}</g>
    <g class="rc-abnormal"><path d="M40 48V59H85" class="rm-edge rc-branch"/><path d="M85 59l-2 -1v2Z" class="rm-head rc-branch-head"/>${lines(47,50,WORDS.abnormal,'',TYPE.small,5)}${box(88,52,54,14,WORDS.response)}</g>
  `,'p.10',`.rm-contract .rc-token{fill:${ROLE.user}}.rm-contract .rc-operation{fill:${ROLE.surface};stroke:${ROLE.accent};stroke-width:.4}.rm-contract .rc-result{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.5}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rc-input,.rc-gate,.rc-to-gate,.rc-process,.rc-to-process,.rc-output,.rc-to-output,.rc-relation,.rc-abnormal'),{opacity:0})
  gsap.set(q('.rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rm-head'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.09)},T(k,f))
  const draw=(s:string,k:number,f:number)=>{show(s,k,f);tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.12)},T(k,f));show(`${s} .rm-head`,k,f+.12)}
  show('.rc-input',0,.03);draw('.rc-to-gate',0,.21);show('.rc-gate',0,.44)
  draw('.rc-to-process',1,.03);show('.rc-process',1,.24)
  tl.to(q('.rc-process .rm-edge'),{drawSVG:'100%',duration:D(1,.13)},T(1,.38))
  draw('.rc-to-output',2,.04);show('.rc-output',2,.27);show('.rc-relation',2,.46)
  tl.to(q('.rc-relation .rm-edge'),{drawSVG:'100%',duration:D(2,.15)},T(2,.62))
  show('.rc-abnormal',3,.05);tl.to(q('.rc-branch'),{drawSVG:'100%',duration:D(3,.14)},T(3,.22));show('.rc-branch-head',3,.36)
  return tl
})
