import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ORDER, PASSES } from './data.ts'
import { cfg, frame, group, outTable, POS, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const first=POS.B1
  frame(ctx.root, cfg()+
    `<rect class="cf-focus" x="${first.x-1}" y="${first.y-1}" width="${first.w+2}" height="${first.h+2}" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`+
    group('cf-overview',text(95,15,'8 definitions','rd-heavy',TYPE.big)+text(95,27,'5 basic blocks','rd-muted',TYPE.lead)+text(95,42,'Forward analysis','rd-fact',TYPE.lead)+text(95,53,'One back edge','rd-muted',TYPE.body))+
    group('cf-order',text(94,62,'Visit order','rd-muted',TYPE.small)+text(94,71,'B1  B2  B3  B4  B5','rd-mono',TYPE.body))+
    outTable(PASSES[0]!.outgoing,'cf-zero',94,27)+
    group('cf-bit-key',text(94,12,'D1 → D8','rd-fact rd-mono',TYPE.body)+text(94,72,'Initialization: all OUT = ∅','rd-muted',TYPE.small)))
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.cf-focus, .cf-order, .cf-zero, .cf-bit-key')
  ctx.gsap.set(q('.cf-zero .out-B1, .cf-zero .out-B2, .cf-zero .out-B3, .cf-zero .out-B4, .cf-zero .out-B5'),{opacity:0,x:5})
  show('.cf-order',1,.03)
  show('.cf-focus',1,.08)
  ORDER.forEach((block,i)=>{
    const p=POS[block]
    tl.to(q('.cf-focus'),{attr:{x:p.x-1,y:p.y-1,width:p.w+2,height:p.h+2},duration:D(1,.085),ease:'power2.inOut'},T(1,.08+i*.10))
  })
  hide('.cf-overview, .cf-order, .cf-focus',2,0)
  show('.cf-zero, .cf-bit-key',2,.12)
  // Highlight each membership row as it is initialized; the graph remains fixed.
  ORDER.forEach((block,i)=>{
    tl.to(q(`.cf-zero .out-${block}`),{x:0,opacity:1,duration:D(2,.08)},T(2,.15+i*.075))
  })
  return tl
})
