import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TRACE, ROUNDS } from './data.ts'
import { cfg, frame, tools } from './kit.ts'
import { factTable, animateTable, initTable, focusMarkup, focusBlock, transferMarkup, runTransfer, packet, travelDemand, panelLine } from './iteration-view.ts'

const WORDS={start:['Sweep 2','Use the previous live sets.'],early:['B5 and B3: unchanged','The exit demand is still empty.'],changed:['Only IN[B4] changed.','OUT[B2] also gained k.','Run one complete sweep again.'],packets:{B4:'k',B2:'y',B1:'k'}}
export default gsapScene(ctx=>{
 const snapshots=[ROUNDS[0]!,TRACE[6]!,TRACE[7]!,TRACE[9]!,ROUNDS[1]!]
 frame(ctx.root,cfg()+focusMarkup()+factTable(snapshots,'ss')+panelLine('ss-start',WORDS.start)+panelLine('ss-early',WORDS.early)+panelLine('ss-changed',WORDS.changed)+
  [TRACE[7]!,TRACE[8]!,TRACE[9]!].map((s,i)=>transferMarkup(`ss-op-${i}`,s,s.block)+(i<2?packet(`ss-packet-${i}`,WORDS.packets[s.block as keyof typeof WORDS.packets]):'')).join(''))
 const clock=tools(ctx),{q,tl,T}=clock
 initTable(ctx,clock,'ss');ctx.gsap.set(q('.it-focus,.ss-start,.ss-early,.ss-changed'),{opacity:0});animateTable(clock,snapshots,'ss')
 tl.to(q('.ss-start'),{opacity:1,duration:.35},T(0,.08));tl.to(q('.ss-start'),{opacity:0,duration:.15},T(1,0))
 focusBlock(clock,'B5',1,.03);focusBlock(clock,'B3',1,.36)
 tl.to(q('.ss-early'),{opacity:1,duration:.35},T(1,.57));tl.to(q('.ss-early'),{opacity:0,duration:.15},T(2,0))
 focusBlock(clock,'B4',2);travelDemand(ctx,clock,'ss-packet-0','B4',2,WORDS.packets.B4);runTransfer(ctx,clock,'ss-op-0',TRACE[7]!, 'B4',2)
 tl.to(q('.ss-op-0-op'),{opacity:0,duration:.14},T(3,0))
 focusBlock(clock,'B2',3);travelDemand(ctx,clock,'ss-packet-1','B2',3,WORDS.packets.B2);runTransfer(ctx,clock,'ss-op-1',TRACE[8]!, 'B2',3)
 // Finish the B2 row before the cursor and operation panel move to B1.
 tl.to(q('.ss-op-1-op'),{opacity:0,duration:.14},T(3,.75))
 focusBlock(clock,'B1',3,.78)
 ctx.gsap.set(q('.ss-op-2-op,.ss-op-2-member'),{opacity:0})
 tl.to(q('.ss-op-2-op'),{opacity:1,duration:.22},T(3,.84))
 tl.to(q('.ss-op-2-op,.it-focus'),{opacity:0,duration:.14},T(4,0))
 tl.to(q('.ss-changed'),{opacity:1,duration:.35},T(4,.15))
 return tl
})
