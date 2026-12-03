import { gsapScene } from '@lincyaw/addon-motion/scene'
import { EXPRESSIONS } from './data.ts'
import { frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const cells = EXPRESSIONS.map((s,i) => {
    const x=29+i*10
    return text(x,22,s,'df-mono',TYPE.small,'middle')+rect(x-4,25,8,9)+
      group(`in-candidate-${i}`,text(x,31.5,'1','df-mono df-warn',TYPE.lead,'middle'))
  }).join('')
  const pseudocode = [
    'OUT[entry] = ∅', 'OUT[B] = U   (B ≠ entry)',
    'repeat', '  IN[B] = ∩ OUT[P]',
    '  OUT[B] = gen ∪ (IN − kill)', 'until no OUT changes',
  ].map((s,i)=>text(88,16+i*8,s,'df-mono',TYPE.small)).join('')
  frame(ctx.root,
    text(4,7,'Boundary','df-muted',TYPE.small)+text(4,15,'OUT[entry] = ∅','df-mono',TYPE.lead)+
    group('in-universe',text(4,31,'OUT[B]','df-mono',TYPE.small)+cells+
      text(29,39,'U: expression candidates','df-muted',TYPE.small))+
    group('in-meet',text(4,48,'OUT[P]','df-mono',TYPE.small)+text(4,57,'OUT[Q]','df-mono',TYPE.small)+
      text(4,70,'IN[B]','df-mono',TYPE.small)+text(21,65,'∩','df-accent',TYPE.lead)+
      group('in-input-p',text(47,48,'11111','df-mono',TYPE.lead,'middle'))+
      group('in-input-q',text(47,57,'11111','df-mono',TYPE.lead,'middle'))+
      `<g class="in-token-p" data-behind>${text(47,48,'11111','df-mono',TYPE.lead,'middle')}</g>`+
      `<g class="in-token-q" data-behind>${text(47,57,'11111','df-mono',TYPE.lead,'middle')}</g>`+
      group('in-result',text(47,70,'11111','df-mono df-accent',TYPE.lead,'middle')))+
    group('in-transfer',text(5,53,'OUT = gen ∪ (IN − kill)','df-mono',TYPE.body)+
      group('in-repeat-arrow',`<path class="df-shaft" d="M57 59H72V71H13V59" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/><path class="df-head" d="M11.7 61L13 59L14.3 61" fill="none" stroke="${ROLE.accent}" stroke-width=".5"/>`)+
      text(42,65,'repeat','df-accent',TYPE.body,'middle'))+
    text(88,7,'Iterative algorithm','df-muted',TYPE.small)+
    rect(85,11,73,7,'in-code-hit',ROLE.sunk)+pseudocode+
    group('in-stop',text(88,71,'Stop: no OUT changes','df-accent',TYPE.body)))
  const {tl,q,T,D,hideAtStart,show,hide,move,draw}=tools(ctx)
  hideAtStart('.in-universe,.in-meet,.in-transfer,.in-stop,.in-result,.in-token-p,.in-token-q')
  ctx.gsap.set(q('[class^="in-candidate-"]'),{opacity:0})
  show('.in-universe',1,.03)
  EXPRESSIONS.forEach((_,i)=>show(`.in-candidate-${i}`,1,.12+i*.12,{y:-5}))
  move('.in-code-hit',0,8,1,.05)
  show('.in-meet',2,.03)
  move('.in-code-hit',0,24,2,.04)
  // Fixed inputs remain readable; only their copies travel into the intersection.
  tl.set(q('.in-token-p'),{opacity:1},T(2,.18))
  move('.in-token-p',0,22,2,.18)
  tl.set(q('.in-token-q'),{opacity:1},T(2,.4))
  move('.in-token-q',0,13,2,.4)
  hide('.in-token-p,.in-token-q',2,.67)
  show('.in-result',2,.77)
  hide('.in-meet',3,.02)
  show('.in-transfer',3,.18)
  move('.in-code-hit',0,32,3,.16)
  draw('.in-repeat-arrow',3,.35)
  move('.in-code-hit',0,40,3,.62)
  show('.in-stop',3,.72)
  return tl
})
