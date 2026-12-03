import { gsapScene } from '@lincyaw/addon-motion/scene'
import { bits, EXPRESSIONS, loop, vectors, OUT } from './data.ts'
import { frame, group, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const headers=EXPRESSIONS.map((s,i)=>text(111+i*9,16,s,'df-mono',TYPE.small,'middle')).join('')
  frame(ctx.root,
    loop('sj')+vectors('sj-known',{B1:OUT.B1,B2:OUT.B2,B3:OUT.B3,B4:OUT.B4},'df-ok')+
    text(74,5,'00000','df-mono df-muted')+vectors('sj-old',{B5:'11111'},'df-warn')+
    vectors('sj-new',{B5:OUT.B5},'df-ok')+
    group('sj-meet',text(102,6,'Meet before B5','df-heavy')+headers+
      text(100,29,'B3','df-muted',TYPE.small)+bits('00011',111,29,'sj-upper',TYPE.lead,9)+
      text(100,40,'B4','df-muted',TYPE.small)+bits('01110',111,40,'sj-lower',TYPE.lead,9)+
      text(102,54,'∩','df-accent',TYPE.lead)+group('sj-result',bits('00010',111,54,'sj-result-bit',TYPE.lead,9))+
      group('sj-retained',text(106,68,'IN = {e⁷*x}','df-mono df-ok'))+
      text(138,29,'1','sj-carry-upper df-mono df-accent',TYPE.lead,'middle')+
      text(138,40,'1','sj-carry-lower df-mono df-accent',TYPE.lead,'middle'))+
    group('sj-transfer',text(102,7,'B5 transfer','df-heavy')+text(102,22,'IN   00010','df-mono')+text(102,34,'gen  01010','df-mono df-ok')+text(102,46,'kill 00101','df-mono df-danger')+text(102,62,'OUT  01010','df-mono df-ok'))+
    group('sj-sweep',text(102,8,'Sweep 1 complete','df-heavy')+text(102,25,'All OUT changed','df-warn')+text(102,42,'Repeat the sweep','df-accent')+text(102,59,'B1 → B2 → B3','df-mono',TYPE.small)+text(102,67,'→ B4 → B5','df-mono',TYPE.small)))
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.sj-new-out-B5,.sj-result,.sj-retained,.sj-transfer,.sj-sweep,.sj-carry-upper,.sj-carry-lower')
  // The identical retained bits deliberately converge during the meet operation.
  for(const element of q('.sj-carry-upper,.sj-carry-lower')) element.setAttribute('data-behind','')
  // Discard each unmatched 1, then carry the common fourth bit to the meet.
  tl.to(q('.sj-upper-4,.sj-lower-1,.sj-lower-2'),{opacity:.2,duration:D(1,.2)},T(1,.07))
  show('.sj-carry-upper',1,.15);show('.sj-carry-lower',1,.3)
  tl.to(q('.sj-carry-upper'),{y:13,duration:D(1,.2),ease:'power2.inOut'},T(1,.2))
  tl.to(q('.sj-carry-lower'),{y:7,duration:D(1,.2),ease:'power2.inOut'},T(1,.37))
  hide('.sj-carry-upper,.sj-carry-lower',1,.59)
  show('.sj-result',1,.72);show('.sj-retained',1,.79)
  hide('.sj-meet',2);show('.sj-transfer',2,.16)
  tl.to(q('.sj-B5 rect'),{attr:{stroke:ctx.color('accent')},duration:D(2,.18)},T(2,.2))
  hide('.sj-old-out-B5',2,.31);show('.sj-new-out-B5',2,.55)
  hide('.sj-transfer',3);show('.sj-sweep',3,.18)
  return tl
})
