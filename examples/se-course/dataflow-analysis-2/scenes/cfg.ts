import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ORDER, PASSES } from './data.ts'
import { card, cfg, frame, group, outTable, POS, ROLE, text, tools, TYPE } from './kit.ts'

// The loop as source code, with each assignment named by its definition.
const SOURCE:[string,number][]=[['D1',0],['D2',0],['do {',0],['D3',1],['D4',1],['if (…) {',1],['D5',2],['D6',2],['} else {',1],['D7',2],['break',2],['}',1],['} while (…)',0],['D8',0]]
export default gsapScene(ctx => {
  const first=POS.B1
  frame(ctx.root, cfg()+
    `<rect class="cf-focus" x="${first.x-1}" y="${first.y-1}" width="${first.w+2}" height="${first.h+2}" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`+
    group('cf-overview',card(93,3,31,71)+SOURCE.map(([line,indent],i)=>text(96+indent*3,8.6+i*4.9,line,`rd-mono ${/^D/.test(line)?'rd-fact rd-heavy':'rd-muted'}`,TYPE.small)).join('')+text(129,12,'8 definitions','rd-heavy',TYPE.lead)+text(129,20,'5 blocks','',TYPE.body)+text(129,28,'back edge B4 → B2','rd-accent',TYPE.small))+
    group('cf-order',text(129,44,'Visit order','rd-muted',TYPE.small)+text(129,52,'B1 B2 B3 B4 B5','rd-mono',TYPE.body))+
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
