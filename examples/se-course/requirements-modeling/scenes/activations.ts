import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, box, frame, lines, text, timing, TYPE, ROLE } from './kit.ts'

const WORDS={
  objects:['Client','Terminal','ClientData','Display'], messages:['insertCard()','check(data)','ok / nok','displayMessage(text)'],
  span:'enclosing activation', terminal:'Terminal',session:'Session',start:'start()',log:'log()',close:'close()',
  creation:'creation',destruction:'end of useful lifetime',
}
export default gsapScene(({root,gsap,at,durations})=>{
  const xs=[16,56,100,144]
  const nested=xs.map((x,i)=>`${box(x-14,1,28,8,WORDS.objects[i]!)}<path class="ac-life" d="M${x} 9V64"/>`).join('')
  root.innerHTML=frame('rm-activations',`
    <g class="ac-nested">${nested}
      <rect class="ac-bar ac-outer" x="14.5" y="17" width="3" height="43"/>
      <rect class="ac-bar ac-terminal" x="54.5" y="17" width="3" height="42"/>
      <rect class="ac-bar ac-data" x="98.5" y="29" width="3" height="12"/>
      <rect class="ac-bar ac-display" x="142.5" y="51" width="3" height="6"/>
      <g class="ac-call ac-n0">${arrow(17.5,17,54.5,17)}${text(20,14,WORDS.messages[0]!,'',TYPE.small)}</g>
      <g class="ac-call ac-n1">${arrow(57.5,29,98.5,29)}${text(61,26,WORDS.messages[1]!,'',TYPE.small)}</g>
      <g class="ac-call ac-n2">${arrow(98.5,41,57.5,41)}${text(63,38,WORDS.messages[2]!,'',TYPE.small)}</g>
      <g class="ac-call ac-n3">${arrow(57.5,51,142.5,51)}${text(65,48,WORDS.messages[3]!,'',TYPE.small)}</g>
      ${text(31,67,WORDS.span,'muted',TYPE.small)}
    </g>
    <g class="ac-lifetime">
      ${box(23,1,36,9,WORDS.terminal)}<path class="ac-life" d="M41 10V63"/>
      <rect class="ac-bar" x="39.5" y="22" width="3" height="38"/>
      <g class="ac-create">${arrow(42.5,22,96,22)}${text(54,19,WORDS.start,'',TYPE.small)}${box(96,17,38,10,WORDS.session)}${text(157,23,WORDS.creation,'accent',TYPE.small,'end')}</g>
      <g class="ac-session"><path class="ac-life" d="M115 27V61"/><rect class="ac-bar" x="113.5" y="38" width="3" height="7"/>
       ${arrow(42.5,38,113.5,38)}${text(60,35,WORDS.log,'',TYPE.small)}</g>
      <g class="ac-close">${arrow(42.5,54,113.5,54)}${text(60,51,WORDS.close,'',TYPE.small)}<path class="ac-cross" d="M111 59l8 8m0-8l-8 8"/>${text(115,70,WORDS.destruction,'muted',TYPE.small,'middle')}</g>
    </g>`, 'pp.47–48',`
    .rm-activations .ac-life{fill:none;stroke:${ROLE.line};stroke-width:.3;stroke-dasharray:1 1}
    .rm-activations .ac-bar{fill:${ROLE.accentSoft};stroke:${ROLE.accent};stroke-width:.35}
    .rm-activations .ac-cross{fill:none;stroke:${ROLE.ink};stroke-width:.7}
  `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.ac-call,.ac-lifetime,.ac-create,.ac-session,.ac-close,.ac-data,.ac-display'),{opacity:0})
  gsap.set(q('.ac-call .rm-edge,.ac-create .rm-edge,.ac-session .rm-edge,.ac-close .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.ac-call .rm-head,.ac-create .rm-head,.ac-session .rm-head,.ac-close .rm-head'),{opacity:0})
  const draw=(s:string,k:number,f:number)=>{
    tl.to(q(s),{opacity:1,duration:D(k,.035)},T(k,f))
    tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.09)},T(k,f+.04))
    tl.to(q(`${s} .rm-head`),{opacity:1,duration:D(k,.03)},T(k,f+.13))
  }
  ;[0,1,2,3].forEach(i=>draw(`.ac-n${i}`,0,.04+i*.2))
  tl.to(q('.ac-data'),{opacity:1,duration:D(0,.05)},T(0,.37))
  tl.to(q('.ac-display'),{opacity:1,duration:D(0,.05)},T(0,.77))
  tl.to(q('.ac-nested'),{opacity:0,duration:D(1,.06)},T(1,.02))
  tl.to(q('.ac-lifetime'),{opacity:1,duration:D(1,.05)},T(1,.12))
  draw('.ac-create',1,.22)
  tl.to(q('.ac-session'),{opacity:1,duration:D(1,.05)},T(1,.44))
  tl.to(q('.ac-session .rm-edge'),{drawSVG:'100%',duration:D(1,.1)},T(1,.51))
  tl.to(q('.ac-session .rm-head'),{opacity:1,duration:D(1,.03)},T(1,.62))
  draw('.ac-close',2,.08)
  return tl
})
