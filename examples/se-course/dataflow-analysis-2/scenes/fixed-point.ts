import { gsapScene } from '@lincyaw/addon-motion/scene'
import { bits, ORDER, PASSES } from './data.ts'
import { cfg, frame, group, outTable, POS, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const stable=PASSES[3]!,p=POS.B1
  frame(ctx.root,cfg()+text(94,6,'Pass 3','rd-accent rd-heavy',TYPE.lead)+outTable(PASSES[2]!.outgoing,'fx-table',94,25)+
    `<rect class="fx-focus" x="${p.x-1}" y="${p.y-1}" width="${p.w+2}" height="${p.h+2}" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`+
    ORDER.map((block,i)=>group(`fx-same fx-same-${block}`,text(147,25+i*8,'same','rd-ok',TYPE.small))).join('')+
    group('fx-start',text(94,71,'Start from completed pass 2','rd-muted',TYPE.small))+
    group('fx-in',text(94,67,`IN[B2] ${bits(stable.incoming.B2)}`,'rd-mono rd-accent',TYPE.body)+text(94,74,'Its OUT is unchanged too','rd-muted',TYPE.small))+
    group('fx-stable',text(94,71,'0 changed OUT sets','rd-ok rd-heavy',TYPE.lead)))
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.fx-focus, .fx-same, .fx-in, .fx-stable')
  hide('.fx-start',1,0);show('.fx-focus',1,.04)
  // Recompute every block in the source order. Every held OUT value remains
  // exactly its pass-2 value; the row confirmation follows each visit.
  ORDER.forEach((block,i)=>{
    const p=POS[block],f=.06+i*.10
    tl.to(q('.fx-focus'),{attr:{x:p.x-1,y:p.y-1,width:p.w+2,height:p.h+2},duration:D(1,.075),ease:'power2.inOut'},T(1,f))
    show(`.fx-same-${block}`,1,f+.08)
  })
  const b2=POS.B2
  tl.to(q('.fx-focus'),{attr:{x:b2.x-1,y:b2.y-1,width:b2.w+2,height:b2.h+2},duration:D(2,.15),ease:'power2.inOut'},T(2,.06))
  tl.to(q('.cfg-edge-b1-b2 path'),{stroke:ctx.color('accent'),duration:D(2,.10)},T(2,.23))
  tl.to(q('.cfg-edge-back path'),{stroke:ctx.color('accent'),duration:D(2,.10)},T(2,.35))
  show('.fx-in',2,.49)
  hide('.fx-in',3,0);hide('.fx-focus',3,.06)
  ORDER.forEach((block,i)=>tl.to(q(`.cfg-${block} .cfg-box`),{stroke:ctx.color('ok'),duration:D(3,.08)},T(3,.12+i*.065)))
  show('.fx-stable',3,.51)
  return tl
})
