import { gsapScene } from '@lincyaw/addon-motion/scene'
import { CODES, EXPRESSIONS, GEN, KILL, OUT } from './data.ts'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const slots=EXPRESSIONS.map((s,i)=>text(65+i*18,8,s,'df-mono',TYPE.small,'middle')).join('')
  const genTokens=[1,3].map(i=>group(`lx-gen-${i}`,rect(57+i*18,31,16,10)+text(65+i*18,38,EXPRESSIONS[i],'df-mono df-ok',TYPE.body,'middle'))).join('')
  const kills=[2,4].map(i=>group(`lx-kill-${i}`,rect(57+i*18,57,16,9)+text(65+i*18,63,EXPRESSIONS[i],'df-mono df-danger',TYPE.body,'middle'))).join('')
  frame(ctx.root,
    text(4,7,'B5','df-muted',TYPE.small)+rect(3,12,46,22,'lx-code-box',ROLE.sunk)+
    text(6,21,CODES.B5[0],'df-mono',TYPE.body)+text(6,29,CODES.B5[1],'df-mono',TYPE.body)+
    slots+
    text(53,20,'IN','df-muted',TYPE.small)+
    group('lx-input',rect(111,13,16,10)+text(119,20,EXPRESSIONS[3],'df-mono',TYPE.body,'middle'))+
    text(5,47,'IN  00010','df-mono',TYPE.body)+
    group('lx-evaluate',text(53,38,'gen','df-muted',TYPE.small)+genTokens+
      text(5,55,`gen ${GEN.B5}`,'df-mono df-ok',TYPE.body))+
    group('lx-kills',text(53,63,'kill','df-muted',TYPE.small)+kills+
      text(5,63,`kill ${KILL.B5}`,'df-mono df-danger',TYPE.body))+
    group('lx-out',arrow('M64 43V44H145V43',145,43,'lx-out-arrow',ROLE.accent)+
      text(105,52,`OUT  ${OUT.B5}`,'df-mono df-accent',TYPE.lead,'middle'))+
    group('lx-final',text(5,74,'Preserve e⁷*x; evaluate z/5','df-accent',TYPE.body)))
  const {tl,q,T,D,hideAtStart,show,hide,move,draw}=tools(ctx)
  hideAtStart('.lx-evaluate,.lx-gen-1,.lx-gen-3,.lx-kills,.lx-out,.lx-final')
  show('.lx-evaluate',1,.02)
  // The existing expression is evaluated again, then the second statement adds z/5.
  show('.lx-gen-3',1,.09,{x:-59,y:-12})
  show('.lx-gen-1',1,.38,{x:-23,y:-9})
  show('.lx-kills',2,.03)
  // Killed expressions are properties of the block, even though neither belongs to this IN.
  move('.lx-kill-2',0,4,2,.14)
  move('.lx-kill-4',0,4,2,.32)
  tl.to(q('.lx-kill-2,.lx-kill-4'),{opacity:.5,duration:D(2,.12)},T(2,.51))
  show('.lx-out',2,.55);draw('.lx-out-arrow',2,.55)
  hide('.lx-input',2,.5)
  show('.lx-final',2,.78)
  return tl
})
