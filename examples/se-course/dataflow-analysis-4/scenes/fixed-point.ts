import { gsapScene } from '@lincyaw/addon-motion/scene'
import { loop, vectors, OUT } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const table=Object.entries(OUT).map(([b,v],i)=>text(102,25+i*8,`${b} ${v} = ${v}`,'df-mono',TYPE.small)).join('')
  frame(ctx.root,
    loop('fp')+vectors('fp-out',OUT,'df-ok')+text(74,5,'00000','df-mono df-muted')+
    group('fp-back-panel',text(102,8,'Sweep 2','df-heavy',TYPE.lead)+text(102,24,'B4 → B2','df-accent')+text(102,38,'OUT[B4] = 01110','df-mono',TYPE.small)+text(102,56,'B1: 10000 unchanged','df-mono df-muted',TYPE.small))+
    group('fp-b2-panel',text(102,8,'B2','df-heavy',TYPE.lead)+text(102,23,'10000 ∩ 01110','df-mono')+text(102,34,'IN  = 00000','df-mono df-accent')+text(102,49,'gen = 01010','df-mono df-ok')+text(102,64,'OUT = 01010','df-mono df-ok'))+
    group('fp-remaining',text(102,8,'Complete the sweep','df-heavy')+
      text(102,25,'B3 00011','fp-row3 df-mono')+text(102,37,'B4 01110','fp-row4 df-mono')+text(102,49,'B5 01010','fp-row5 df-mono')+text(102,66,'IN[B5] = 00010','fp-in5 df-mono',TYPE.small))+
    group('fp-final',text(102,8,'Fixed point','df-heavy',TYPE.lead)+text(102,16,'Previous = current','df-muted',TYPE.small)+table+text(102,73,'No OUT changes','df-ok'))+
    `<circle class="fp-packet" cx="4" cy="48" r="1.3" fill="${ROLE.accent}"/>`)
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.fp-b2-panel,.fp-remaining,.fp-final,.fp-packet,.fp-row3,.fp-row4,.fp-row5,.fp-in5')
  show('.fp-packet',0,.04)
  // Follow the exact original back edge; facts flow from B4 to B2.
  tl.to(q('.fp-packet'),{motionPath:{path:[{x:0,y:0},{x:-3,y:-17},{x:8,y:-28},{x:24,y:-28},{x:34,y:-21}],curviness:1.2},duration:D(0,.27),ease:'power2.inOut'},T(0,.16))
  tl.to(q('.fp-back .df-shaft'),{attr:{stroke:ctx.color('accent')},duration:D(0,.18)},T(0,.14))
  hide('.fp-packet',0,.56)
  hide('.fp-back-panel',1);show('.fp-b2-panel',1,.17)
  tl.to(q('.fp-B2 rect'),{attr:{stroke:ctx.color('accent')},duration:D(1,.15)},T(1,.3))
  hide('.fp-b2-panel',2);show('.fp-remaining',2,.13)
  for(const [index,b] of ['B3','B4','B5'].entries()){
    const f=.22+index*.21
    tl.to(q(`.fp-${b} rect`),{attr:{stroke:ctx.color('accent')},duration:D(2,.11)},T(2,f))
    show(`.fp-row${index+3}`,2,f+.1)
  }
  show('.fp-in5',2,.84)
  hide('.fp-remaining',3);show('.fp-final',3,.18)
  return tl
})
