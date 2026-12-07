import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const columns=[{x:41,title:['Reaching','definitions'],domain:'Set of definitions',direction:'Forwards',kind:'May',meet:'∪'},
  {x:86,title:['Live','variables'],domain:'Set of variables',direction:'Backwards',kind:'May',meet:'∪'},
  {x:132,title:['Available','expressions'],domain:'Set of expressions',direction:'Forwards',kind:'Must',meet:'∩'}]

export default gsapScene(ctx => {
  const body=columns.map((c,i)=>group(`co-col${i}`,
    c.title.map((s,j)=>text(c.x,7+j*5,s,'df-heavy',TYPE.body,'middle')).join('')+
    text(c.x,27,c.domain,'',TYPE.body,'middle')+
    group('co-direction',text(c.x,43,c.direction,'df-accent',TYPE.body,'middle')+
      (c.direction==='Forwards'?arrow(`M${c.x-10} 34H${c.x+10}`,c.x+10,34,`co-arrow${i}`,ROLE.accent,'right'):
        `<g class="co-arrow${i}"><path class="df-shaft" d="M${c.x+10} 34H${c.x-10}" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/><path class="df-head" d="M${c.x-8} 32.7L${c.x-10} 34L${c.x-8} 35.3" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/></g>`))+
    group('co-kind',text(c.x,56,c.kind,'',TYPE.lead,'middle'))+
    group('co-meet',text(c.x,70,c.meet,'df-accent',TYPE.big,'middle')))).join('')
  frame(ctx.root,
    `<path d="M17 18H155M17 30H155M17 47H155M17 59H155" fill="none" stroke="${ROLE.line}" stroke-width=".25"/>`+
    text(2,27,'Domain','df-muted',TYPE.small)+
    group('co-dir-label',text(2,42,'Direction','df-muted',TYPE.small))+
    group('co-kind-label',text(2,55,'May/Must','df-muted',TYPE.small))+
    group('co-meet-label',text(2,69,'Meet','df-muted',TYPE.small))+body)
  const {tl,q,T,D,hideAtStart,show,draw}=tools(ctx)
  hideAtStart('.co-direction,.co-kind,.co-meet,.co-dir-label,.co-kind-label,.co-meet-label')
  show('.co-direction,.co-dir-label',1,.06)
  columns.forEach((_,i)=>draw(`.co-arrow${i}`,1,.18+i*.19))
  show('.co-kind-label',2,.06)
  show('.co-kind',2,.17)
  // Converging outlines make the relation between the analysis question and its meet explicit.
  tl.to(q('.co-col2 .co-kind text'),{fill:ctx.color('accent'),duration:D(2,.2)},T(2,.42))
  show('.co-meet-label',3,.06)
  show('.co-col0 .co-meet',3,.16,{y:-7})
  show('.co-col1 .co-meet',3,.37,{y:-7})
  show('.co-col2 .co-meet',3,.58,{y:-7})
  return tl
})
