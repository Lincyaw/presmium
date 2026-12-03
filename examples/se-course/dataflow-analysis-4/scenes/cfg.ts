import { gsapScene } from '@lincyaw/addon-motion/scene'
import { legend, loop } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  frame(ctx.root,loop('cf')+
    group('cf-intro',text(103,10,'Program → CFG','df-accent',TYPE.lead)+
      text(103,19,'Five basic blocks','df-muted',TYPE.body))+
    group('cf-branch-note',text(103,31,'B3: right branch','',TYPE.body)+text(103,39,'B4: left branch','',TYPE.body))+
    group('cf-back-note',text(103,51,'B4 → B2','df-accent',TYPE.lead)+text(103,59,'Loop back edge','df-muted',TYPE.body))+
    group('cf-facts',text(103,5,'Expression universe','df-muted',TYPE.small)+legend(103,15))+
    `<circle class="cf-back-dot" cx="4" cy="48" r="1.4" fill="${ROLE.accent}"/>`)
  const {tl,q,T,D,hideAtStart,show,hide,draw}=tools(ctx)
  hideAtStart('.cf-branch-note,.cf-back-note,.cf-facts,.cf-back-dot')
  // Keep the code and node geometry fixed while paths are established.
  ctx.gsap.set(q('.cf-23,.cf-24,.cf-35,.cf-45,.cf-back'),{opacity:.23})
  ;['23','24','35','45'].forEach((name,i)=>{
    tl.to(q(`.cf-${name}`),{opacity:1,duration:D(1,.1)},T(1,.04+i*.16))
    draw(`.cf-${name}`,1,.04+i*.16)
  })
  show('.cf-branch-note',1,.7)
  tl.to(q('.cf-back'),{opacity:1,duration:D(2,.12)},T(2,.05));draw('.cf-back',2,.06)
  show('.cf-back-dot',2,.08)
  tl.to(q('.cf-back-dot'),{keyframes:[{x:-3,y:-12},{x:1,y:-24},{x:18,y:-28},{x:34,y:-21}],duration:.85,ease:'none'},T(2,.12))
  hide('.cf-back-dot',2,.49)
  show('.cf-back-note',2,.52)
  hide('.cf-intro,.cf-branch-note,.cf-back-note',3,.02)
  show('.cf-facts',3,.15)
  return tl
})
