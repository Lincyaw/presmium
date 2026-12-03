import { gsapScene } from '@lincyaw/addon-motion/scene'
import { diamond } from './data.ts'
import { arrow, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const centers=[32,81,131]
  const names=['Reaching definitions','Live variables','Available expressions']
  const headings=names.map((s,i)=>text(centers[i],8,s,'df-heavy',TYPE.body,'middle')).join('')
  frame(ctx.root,
    group('su-table',headings+
      `<path d="M6 15H155" fill="none" stroke="${ROLE.line}" stroke-width=".4"/>`+
      text(6,25,'Boundary','df-muted',TYPE.small)+
      text(centers[0],37,'OUT[entry] = ∅','df-mono',TYPE.small,'middle')+
      text(centers[1],37,'IN[exit] = ∅','df-mono',TYPE.small,'middle')+
      text(centers[2],37,'OUT[entry] = ∅','df-mono',TYPE.small,'middle')+
      group('su-init',text(6,48,'Other blocks','df-muted',TYPE.small)+
        text(centers[0],60,'OUT[B] = ∅','df-mono',TYPE.body,'middle')+
        text(centers[1],60,'IN[B] = ∅','df-mono',TYPE.body,'middle')+
        text(centers[2],60,'OUT[B] = U','df-mono df-warn',TYPE.body,'middle')))+
    group('su-transfer',text(80,11,'One transfer structure','df-heavy',TYPE.lead,'middle')+
      text(80,31,'OUT / IN = gen ∪ (IN / OUT − kill)','df-mono',TYPE.lead,'middle')+
      text(31,51,'Forward','df-accent',TYPE.body,'middle')+arrow('M15 58H47',47,58,'su-forward',ROLE.accent,'right')+
      text(31,69,'IN → OUT','df-mono',TYPE.body,'middle')+
      text(124,51,'Backward','df-accent',TYPE.body,'middle')+
      `<path class="su-backward" d="M141 58H108M110 56.7L108 58L110 59.3" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/>`+
      text(124,69,'OUT → IN','df-mono',TYPE.body,'middle'))+
    group('su-reuse',diamond('su-d','temporary')+
      text(124,12,'Every path','df-accent',TYPE.body)+text(124,23,'evaluated','',TYPE.small)+
      text(124,43,'Operands','df-accent',TYPE.body)+text(124,54,'preserved','',TYPE.small)+
      text(124,70,'Reuse t','df-ok',TYPE.lead))+
    `<circle class="su-left-fact" cx="48" cy="18" r="1.3" fill="${ROLE.concrete}"/><circle class="su-right-fact" cx="77" cy="18" r="1.3" fill="${ROLE.abstract}"/>`)
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.su-init,.su-transfer,.su-reuse,.su-left-fact,.su-right-fact')
  show('.su-init',1,.17)
  // The universe supplies candidates for a must analysis; earlier may analyses start empty.
  tl.to(q('.su-init text:last-child'),{fill:ctx.color('accent'),duration:D(1,.2)},T(1,.42))
  hide('.su-table',2);show('.su-transfer',2,.17)
  hide('.su-transfer',3);show('.su-reuse',3,.17)
  show('.su-left-fact,.su-right-fact',3,.31)
  tl.to(q('.su-left-fact'),{attr:{cx:23,cy:31},duration:D(3,.15),ease:'none'},T(3,.34))
  tl.to(q('.su-left-fact'),{attr:{cx:49,cy:58},duration:D(3,.18),ease:'power2.inOut'},T(3,.5))
  tl.to(q('.su-right-fact'),{attr:{cx:104,cy:31},duration:D(3,.15),ease:'none'},T(3,.34))
  tl.to(q('.su-right-fact'),{attr:{cx:77,cy:58},duration:D(3,.18),ease:'power2.inOut'},T(3,.5))
  hide('.su-left-fact,.su-right-fact',3,.77)
  return tl
})
