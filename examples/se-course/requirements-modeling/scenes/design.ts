import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, lines, box, arrow, timing, TYPE, ROLE } from './kit.ts'

const WORDS={system:'System',architecture:'System design',components:['Filter','Database','Layer'],connectors:'Connectors',detail:'Detailed design',details:['Data structures','Algorithms','Subclass hierarchies'],map:'Map',get:'get(key)',null:'null',questions:['Present key, null value?','Missing key?'],choices:['Return null','Raise exception','Separate result','Return iterator'],noNull:['Null values excluded','Reject put / ignore put'],other:['Iteration order','Thread safety'],missing:'Missing key?'}
export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rm-design',`
    <g class="rg-system"><rect class="rm-panel" x="15" y="19" width="130" height="30" rx="2"/>${text(80,36,WORDS.system,'bold',TYPE.lead,'middle')}</g>
    <g class="rg-architecture">${text(80,10,WORDS.architecture,'bold',TYPE.lead,'middle')}${WORDS.components.map((s,i)=>box(19+i*44,25,34,18,s,`rg-component rg-component-${i}`)).join('')}
      ${arrow(53,34,62,34,'rg-connector rg-connector-0')}${arrow(97,34,106,34,'rg-connector rg-connector-1')}${text(80,57,WORDS.connectors,'',TYPE.body,'middle')}</g>
    <g class="rg-detail">${text(80,9,WORDS.detail,'bold',TYPE.lead,'middle')}${WORDS.details.map((s,i)=>`<path d="M53 34H71V${26+i*13}H79" class="rm-edge"/>${box(80,19+i*13,69,12,s)}`).join('')}</g>
    <g class="rg-map">${text(22,10,WORDS.map,'bold',TYPE.lead)}${box(10,25,38,16,WORDS.get)}${arrow(49,33,68,33)}${text(80,36,WORDS.null,'rg-null accent bold',TYPE.big,'middle')}<g class="rg-questions">${lines(101,28,WORDS.questions,'',TYPE.body,11)}</g>${lines(10,58,WORDS.other,'muted',TYPE.body,6)}</g>
    <g class="rg-choices">${text(80,10,WORDS.missing,'',TYPE.body,'middle')}${WORDS.choices.map((s,i)=>`${arrow(87,34,110,15+i*12,`rg-choice-arrow rg-choice-arrow-${i}`)}${text(114,16.3+i*12,s,'',TYPE.body)}`).join('')}${lines(80,60,WORDS.noNull,'',TYPE.body,6,'middle')}</g>
  `,'pp.15–19',`.rm-design .rg-component .rm-panel{fill:${ROLE.accentSoft};stroke:${ROLE.accent}}`)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rg-system,.rg-architecture,.rg-component,.rg-connector,.rg-detail,.rg-map,.rg-choices'),{opacity:0})
  gsap.set(q('.rg-connector .rm-edge,.rg-detail .rm-edge,.rg-map .rm-edge,.rg-choice-arrow .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rm-head'),{opacity:0})
  const show=(s:string,k:number,f:number)=>tl.to(q(s),{opacity:1,duration:D(k,.08)},T(k,f))
  const draw=(s:string,k:number,f:number)=>{show(s,k,f);tl.to(q(`${s} .rm-edge`),{drawSVG:'100%',duration:D(k,.12)},T(k,f));show(`${s} .rm-head`,k,f+.12)}
  show('.rg-system',0,.02)
  tl.to(q('.rg-system>text'),{opacity:0,duration:D(0,.08)},T(0,.19));show('.rg-architecture',0,.29)
  WORDS.components.forEach((_,i)=>{show(`.rg-component-${i}`,0,.31+i*.18);if(i<2)draw(`.rg-connector-${i}`,0,.4+i*.18)})
  tl.to(q('.rg-system,.rg-architecture>text,.rg-component-1,.rg-component-2,.rg-connector'),{opacity:0,duration:D(1,.08)},T(1,.02))
  show('.rg-detail',1,.2);tl.to(q('.rg-detail .rm-edge'),{drawSVG:'100%',duration:D(1,.13)},T(1,.38))
  tl.to(q('.rg-architecture,.rg-detail'),{opacity:0,duration:D(2,.09)},T(2,.02))
  show('.rg-map',2,.21);tl.to(q('.rg-map .rm-edge'),{drawSVG:'100%',duration:D(2,.12)},T(2,.38));show('.rg-map .rm-head',2,.5)
  tl.to(q('.rg-questions'),{opacity:0,duration:D(3,.08)},T(3,.02))
  tl.set(q('.rg-null'),{textContent:'?'},T(3,.14))
  show('.rg-choices',3,.2)
  q('.rg-choice-arrow').forEach((_,i)=>draw(`.rg-choice-arrow-${i}`,3,.23+i*.13))
  return tl
})
