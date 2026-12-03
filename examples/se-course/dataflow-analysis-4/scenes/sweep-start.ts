import { gsapScene } from '@lincyaw/addon-motion/scene'
import { loop, vectors, legend } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  frame(ctx.root,
    loop('ss') + text(74,5,'00000','df-mono df-muted',TYPE.body) +
    vectors('ss-old',{B1:'11111',B2:'11111',B3:'11111',B4:'11111',B5:'11111'},'df-warn') +
    vectors('ss-new',{B1:'10000',B2:'01010'},'df-ok') +
    group('ss-initial',text(102,6,'Sweep 1','df-heavy',TYPE.lead)+legend(102,18)+text(102,55,'Entry: ∅','df-muted')+text(102,64,'Other OUT: U','df-warn')) +
    group('ss-b1-panel',text(102,8,'B1','df-heavy',TYPE.lead)+text(102,20,'IN    00000','df-mono')+text(102,32,'gen   10000','df-mono df-ok')+text(102,44,'kill  00101','df-mono df-danger')+text(102,60,'OUT   10000','df-mono df-ok')) +
    group('ss-meet-panel',text(102,8,'B2 predecessors','df-heavy')+text(102,22,'B1    10000','df-mono')+text(102,34,'B4    11111','df-mono df-warn')+text(102,48,'∩     10000','df-mono df-accent')+text(102,65,'B4: still at U','df-muted',TYPE.small)) +
    group('ss-b2-panel',text(102,8,'B2','df-heavy',TYPE.lead)+text(102,20,'IN    10000','df-mono')+text(102,32,'kill  10000','df-mono df-danger')+text(102,44,'gen   01010','df-mono df-ok')+text(102,60,'OUT   01010','df-mono df-ok')) +
    `<circle class="ss-packet" cx="55" cy="5" r="1.3" fill="${ROLE.accent}"/>`)
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.ss-new-out-B1,.ss-new-out-B2,.ss-b1-panel,.ss-meet-panel,.ss-b2-panel,.ss-packet')
  hide('.ss-initial',1); show('.ss-b1-panel',1,.17)
  show('.ss-packet',1,.04)
  tl.to(q('.ss-packet'),{attr:{cy:8},duration:D(1,.16),ease:'none'},T(1,.12))
  tl.to(q('.ss-B1 rect'),{attr:{stroke:ctx.color('accent')},duration:D(1,.15)},T(1,.22))
  hide('.ss-old-out-B1',1,.3);show('.ss-new-out-B1',1,.5);hide('.ss-packet',1,.5)
  hide('.ss-b1-panel',2);show('.ss-meet-panel',2,.16)
  // Follow the incoming back edge while its value remains the initialized U.
  tl.to(q('.ss-back .df-shaft'),{attr:{stroke:ctx.color('accent')},duration:D(2,.15)},T(2,.08))
  tl.to(q('.ss-12 .df-shaft'),{attr:{stroke:ctx.color('accent')},duration:D(2,.15)},T(2,.3))
  hide('.ss-meet-panel',3);show('.ss-b2-panel',3,.18)
  tl.to(q('.ss-B1 rect'),{attr:{stroke:ctx.color('line-strong')},duration:D(3,.1)},T(3,.03))
  tl.to(q('.ss-B2 rect'),{attr:{stroke:ctx.color('accent')},duration:D(3,.16)},T(3,.14))
  hide('.ss-old-out-B2',3,.25);show('.ss-new-out-B2',3,.47)
  tl.to(q('.ss-24 .df-shaft,.ss-23 .df-shaft'),{attr:{stroke:ctx.color('accent')},duration:D(3,.18)},T(3,.5))
  return tl
})
