import { gsapScene } from '@lincyaw/addon-motion/scene'
import { EXPRESSIONS } from './data.ts'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const X=[20,50,80,110,140]
export default gsapScene(ctx=>{
  frame(ctx.root,
    text(8,7,'U: all expressions','df-muted',TYPE.body)+
    EXPRESSIONS.map((e,i)=>group(`bv-label-${i}`,text(X[i],25,e,'df-mono',TYPE.lead,'middle'))).join('')+
    group('bv-slots',X.map((x,i)=>rect(x-10,33,20,15)+text(x,30,`E${i+1}`,'df-muted',TYPE.small,'middle')).join(''))+
    X.map((x,i)=>group(`bv-bit-${i}`,text(x,44,'01010'[i],'df-mono',TYPE.big,'middle'))).join('')+
    group('bv-map',text(152,7,'bit i ↔ Ei · 1 = included · 0 = absent','df-muted',TYPE.body,'end'))+
    group('bv-selected',`<rect x="40" y="33" width="20" height="15" rx="2" fill="none" stroke="${ROLE.ok}" stroke-width=".8"/><rect x="100" y="33" width="20" height="15" rx="2" fill="none" stroke="${ROLE.ok}" stroke-width=".8"/>`)+
    group('bv-guides',arrow('M50 49V69H58',58,69,'',ROLE.ok,'right')+`<g><path class="df-shaft" d="M110 49V69H102" fill="none" stroke="${ROLE.ok}" stroke-width=".5"/><path class="df-head" d="M104 67.7L102 69L104 70.3" fill="none" stroke="${ROLE.ok}" stroke-width=".5"/></g>`)+
    group('bv-result',text(80,70.6,'{ z/5, e⁷*x }','df-mono df-ok',TYPE.lead,'middle')))
  const {tl,q,T,D,hideAtStart,show,move,draw}=tools(ctx)
  hideAtStart('.bv-slots,[class^="bv-bit-"],.bv-map,.bv-selected,.bv-guides,.bv-result')
  X.forEach((_,i)=>move(`.bv-label-${i}`,0,-9,1,.04+i*.025))
  show('.bv-slots',1,.24)
  X.forEach((_,i)=>show(`.bv-bit-${i}`,1,.32+i*.075,{y:-7}))
  show('.bv-map',1,.76)
  show('.bv-selected',2,.08)
  tl.to(q('.bv-bit-1 text,.bv-bit-3 text'),{fill:ctx.color('ok'),duration:D(2,.14)},T(2,.20))
  // Decode the same two included positions, without reordering the vector.
  show('.bv-guides',2,.31);draw('.bv-guides',2,.35);show('.bv-result',2,.68)
  return tl
})
