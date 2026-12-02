import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, lines, box, arrow, timing, TYPE, ROLE } from './kit.ts'

const COPY={classes:['University','Student','Program'],choices:[['Set of students','students: Set<Student>'],['Student → program map','enrollment: Map<Student, Program>']],question:'How do the objects collaborate?',label:'Structure',choice:'Data structure',next:'Behavior'}

export default gsapScene(({root,gsap,at,durations})=>{
  root.innerHTML=frame('rmb',`
    <g class="rmb-structure">${text(40,5,COPY.label,'bold',TYPE.lead,'middle')}${COPY.classes.map((s,i)=>box(17,10+i*22,46,12,s,`rmb-class rmb-class-${i}`)).join('')}<path class="rmb-link" d="M40 22V32M40 44V54"/>${text(44,30,'*','bold',TYPE.lead)}${text(44,48,'*','bold',TYPE.lead)}</g>
    <g class="rmb-alternatives">${text(116,5,COPY.choice,'bold',TYPE.lead,'middle')}
      <g class="rmb-choice rmb-choice-0">${box(78,10,79,24,'')}${text(82,18,COPY.choices[0]![0]!,'bold',TYPE.body)}${text(82,25,COPY.choices[0]![1]!,'',TYPE.small)}${text(82,31,'Student: major: Program','muted',TYPE.small)}</g>
      <g class="rmb-choice rmb-choice-1">${box(78,40,79,25,'')}${text(82,47,COPY.choices[1]![0]!,'bold',TYPE.body)}${lines(82,55,['enrollment:', 'Map<Student, Program>'],'',TYPE.small,6)}</g>
      <path class="rmb-possibility" d="M64 38H71V21H77M71 38V52H77"/>
    </g>
    <g class="rmb-behavior">${arrow(68,37,85,37,'rmb-question-arrow')}${text(119,24,COPY.next,'accent bold',TYPE.lead,'middle')}${box(91,30,57,21,'','rmb-question')}${text(119.5,44,'?','accent bold',TYPE.big,'middle')}${lines(119,60,['How do the objects','collaborate?'],'',TYPE.body,6,'middle')}</g>`,'pp.43–44',`
      .rmb .rmb-link,.rmb .rmb-possibility{fill:none;stroke:${ROLE.line};stroke-width:.45}
      .rmb .rmb-class .rm-panel{stroke:${ROLE.user}}
      .rmb .rmb-question .rm-panel{fill:${ROLE.accentSoft};stroke:${ROLE.accent}}
    `)
  const q=(s:string)=>[...root.querySelectorAll<SVGElement>(s)],{T,D}=timing(at,durations),tl=gsap.timeline()
  gsap.set(q('.rmb-structure,.rmb-alternatives,.rmb-choice,.rmb-behavior'),{opacity:0})
  gsap.set(q('.rmb-link,.rmb-possibility,.rmb-question-arrow .rm-edge'),{drawSVG:'0%'})
  gsap.set(q('.rmb-question-arrow .rm-head'),{opacity:0})
  tl.to(q('.rmb-structure'),{opacity:1,duration:D(0,.12)},T(0,.06))
  tl.to(q('.rmb-link'),{drawSVG:'100%',duration:D(0,.14)},T(0,.29))
  tl.set(q('.rmb-alternatives'),{opacity:1},T(1,.05))
  tl.to(q('.rmb-possibility'),{drawSVG:'100%',duration:D(1,.12)},T(1,.1))
  tl.to(q('.rmb-choice-0'),{opacity:1,duration:D(1,.12)},T(1,.27))
  tl.to(q('.rmb-choice-1'),{opacity:1,duration:D(1,.12)},T(1,.51))
  tl.to(q('.rmb-alternatives'),{opacity:0,duration:D(2,.1)},T(2,.03))
  tl.to(q('.rmb-behavior'),{opacity:1,duration:D(2,.1)},T(2,.19))
  tl.to(q('.rmb-question-arrow .rm-edge'),{drawSVG:'100%',duration:D(2,.12)},T(2,.34))
  tl.to(q('.rmb-question-arrow .rm-head'),{opacity:1,duration:D(2,.04)},T(2,.48))
  return tl
})
