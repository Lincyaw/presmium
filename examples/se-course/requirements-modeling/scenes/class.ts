import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, timing, TYPE, ROLE } from './kit.ts'

const COPY={name:'TariffSchedule',attribute:'zone2price: Table',operations:['getZones(): Enumeration','getPrice(z: Zone): Price'],parts:['Name','Attributes','Operations'],random:'RandomClass',visibility:[['+ name','public'],['- password','private'],['# price','protected']],minimal:'Name only: valid UML'}

export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rmcl',`
    <g class="rmcl-class"><rect class="rm-panel rmcl-frame" x="5" y="7" width="93" height="12" rx="1"/>${text(51.5,15,COPY.name,'bold',TYPE.lead,'middle')}
      <g class="rmcl-attributes"><path class="rm-edge" d="M5 20H98"/>${text(10,32,COPY.attribute,'',TYPE.body)}</g>
      <g class="rmcl-operations"><path class="rm-edge" d="M5 39H98"/>${text(10,48,COPY.operations[0]!,'',TYPE.body)}${text(10,58,COPY.operations[1]!,'',TYPE.body)}</g>
    </g>
    ${COPY.parts.map((s,i)=>`<g class="rmcl-part rmcl-part-${i}"><path class="rmcl-pointer" d="M101 ${[12,29,51][i]}H107"/>${text(110,[13.5,30.5,52.5][i]!,s,'muted',TYPE.small)}</g>`).join('')}
    <g class="rmcl-visibility"><rect class="rm-panel" x="106" y="7" width="52" height="57" rx="1"/>${text(132,15,COPY.random,'bold',TYPE.body,'middle')}<path class="rm-edge" d="M106 20H158"/>
      ${COPY.visibility.map((p,i)=>`${text(110,30+i*12,p[0]!,'',TYPE.small)}${text(154,35+i*12,p[1]!,'muted',TYPE.small,'end')}`).join('')}
    </g><g class="rmcl-minimal">${text(80,61,COPY.minimal,'accent bold',TYPE.lead,'middle')}</g>`,'pp.33–36',`
      .rmcl .rmcl-frame{stroke:${ROLE.user}}
      .rmcl .rmcl-pointer{fill:none;stroke:${ROLE.line};stroke-width:.4}
    `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rmcl-class,.rmcl-attributes,.rmcl-operations,.rmcl-part,.rmcl-visibility,.rmcl-minimal'),{opacity:0})
  tl.to(q('.rmcl-class'),{opacity:1,duration:D(0,.12)},T(0,.06))
  tl.to(q('.rmcl-part-0'),{opacity:1,duration:D(0,.1)},T(0,.34))
  tl.to(q('.rmcl-frame'),{attr:{height:32},duration:D(1,.12),ease:'power2.inOut'},T(1,.04))
  tl.to(q('.rmcl-attributes'),{opacity:1,duration:D(1,.1)},T(1,.22))
  tl.to(q('.rmcl-part-1'),{opacity:1,duration:D(1,.1)},T(1,.42))
  tl.to(q('.rmcl-frame'),{attr:{height:57},duration:D(2,.12),ease:'power2.inOut'},T(2,.04))
  tl.to(q('.rmcl-operations'),{opacity:1,duration:D(2,.1)},T(2,.23))
  tl.to(q('.rmcl-part-2'),{opacity:1,duration:D(2,.1)},T(2,.48))
  tl.to(q('.rmcl-part'),{opacity:0,duration:D(3,.08)},T(3,0))
  tl.to(q('.rmcl-visibility'),{opacity:1,duration:D(3,.12)},T(3,.19))
  tl.to(q('.rmcl-attributes,.rmcl-operations,.rmcl-visibility'),{opacity:0,duration:D(4,.1)},T(4,.03))
  tl.to(q('.rmcl-frame'),{attr:{height:12},duration:D(4,.12),ease:'power2.inOut'},T(4,.22))
  tl.to(q('.rmcl-class'),{x:28.5,y:21,duration:D(4,.12),ease:'power2.inOut'},T(4,.4))
  tl.to(q('.rmcl-minimal'),{opacity:1,duration:D(4,.12)},T(4,.62))
  return tl
})
