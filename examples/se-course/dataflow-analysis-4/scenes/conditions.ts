import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const token=(cls:string)=>group(cls,rect(54,20,24,7,'',ROLE.surface)+text(66,25,'x op y','df-mono df-ok',TYPE.small,'middle'))
export default gsapScene(ctx=>{
  frame(ctx.root,
    text(7,39,'Entry','df-muted',TYPE.body)+
    arrow('M24 37H35',35,37,'co-entry',ROLE.line,'right')+
    group('co-eval',rect(35,30,39,14)+text(54.5,39,'evaluate x op y','df-mono',TYPE.small,'middle'))+
    arrow('M74 37H139',139,37,'co-main',ROLE.line,'right')+
    group('co-point',`<circle cx="143" cy="37" r="3" fill="${ROLE.surface}" stroke="${ROLE.accent}" stroke-width=".7"/>`+text(143,48,'p','df-mono',TYPE.lead,'middle'))+
    group('co-bypass',`<path class="df-shaft" d="M27 37V62H154V37H146" fill="none" stroke="${ROLE.concrete}" stroke-width=".5"/><path class="df-head" d="M148 35.7L146 37L148 38.3" fill="none" stroke="${ROLE.concrete}" stroke-width=".5"/>`+text(83,70,'No evaluation','df-danger',TYPE.body,'middle'))+
    group('co-assign',rect(87,30,29,14)+text(101.5,39,'x = …','df-mono df-danger',TYPE.body,'middle'))+
    token('co-first')+token('co-killed')+token('co-final')+
    group('co-one',text(8,11,'Evaluated before p','df-ok',TYPE.lead))+
    group('co-all',text(8,11,'A bypass breaks availability','df-accent',TYPE.lead))+
    group('co-change',text(8,11,'Redefinition kills availability','df-accent',TYPE.lead))+
    group('co-proof',text(8,11,'Every path + unchanged operands','df-ok',TYPE.lead))+
    group('co-yes',text(127,18,'Available','df-ok',TYPE.body))+
    group('co-no',text(120,18,'Unavailable','df-danger',TYPE.body))+
    group('co-kill-label',text(102,58,'kill','df-danger',TYPE.body,'middle')))
  const {tl,q,T,D,hideAtStart,show,hide,move,draw}=tools(ctx)
  hideAtStart('.co-bypass,.co-assign,.co-killed,.co-final,.co-all,.co-change,.co-proof,.co-yes,.co-no,.co-kill-label')
  ctx.gsap.set(q('.co-first'),{opacity:0})
  show('.co-first',0,.06);move('.co-first',65,0,0,.26);show('.co-yes',0,.60)
  hide('.co-one,.co-yes',1,.0);show('.co-all',1,.14)
  show('.co-bypass',1,.14);draw('.co-bypass',1,.18)
  show('.co-no',1,.71)
  hide('.co-bypass,.co-first,.co-all,.co-no',2,0)
  show('.co-change,.co-assign',2,.13)
  show('.co-killed',2,.15);move('.co-killed',35,0,2,.30)
  tl.to(q('.co-killed rect'),{stroke:ctx.color('danger'),duration:D(2,.10)},T(2,.47))
  tl.to(q('.co-killed text'),{fill:ctx.color('danger'),duration:D(2,.10)},T(2,.47))
  tl.to(q('.co-killed'),{y:4,opacity:0,duration:D(2,.23),ease:'power2.in'},T(2,.58))
  show('.co-kill-label',2,.71);show('.co-no',2,.78)
  hide('.co-assign,.co-change,.co-kill-label,.co-no',3,0)
  show('.co-proof',3,.14);show('.co-final',3,.16);move('.co-final',65,0,3,.34)
  show('.co-yes',3,.70)
  return tl
})
