import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, arrow, edge, tools } from './kit.ts'
import { ORDER, PASSES, bits, union, transfer } from './data.ts'

const incoming=union(PASSES[1]!.outgoing.B1,PASSES[1]!.outgoing.B4)
const outgoing=transfer('B2',incoming)
const lines=[
 'OUT[entry] = ∅',
 'for B ≠ entry: OUT[B] = ∅',
 'repeat',
 '  for B in B1…B5:',
 '    IN[B] = ⋃ OUT[P]',
 '    OUT[B] = genB ∪ (IN[B] − killB)',
 'until no OUT changes',
]
export default gsapScene(ctx=>{
 const{root,color}=ctx
 frame(root,
  group('ra-boundary',`${rect(24,7,33,13)}${text(40.5,15.5,'Entry','rd-heavy',TYPE.lead,'middle')}${text(40.5,32,'OUT = ∅','rd-mono',TYPE.lead,'middle')}`)+
  group('ra-init',ORDER.map((b,i)=>`${rect(2+i*15.5,42,14,16)}${text(9+i*15.5,48,b,'rd-muted',TYPE.small,'middle')}${text(9+i*15.5,55,'∅','rd-mono',TYPE.lead,'middle')}`).join(''))+
  group('ra-flow',`${rect(2,7,35,15)}${rect(44,7,35,15)}${text(19.5,12,'B1','rd-muted',TYPE.small,'middle')}${text(61.5,12,'B4','rd-muted',TYPE.small,'middle')}${text(19.5,19,bits(PASSES[1]!.outgoing.B1),'rd-mono',TYPE.small,'middle')}${text(61.5,19,bits(PASSES[1]!.outgoing.B4),'rd-mono',TYPE.small,'middle')}${text(41,32,'IN[B2]','rd-muted',TYPE.small,'middle')}${rect(18,35,46,10)}${text(41,42,bits(incoming),'ra-in rd-mono',TYPE.lead,'middle')}${rect(18,51,46,10)}${text(41,58,'B2: gen / kill','rd-mono',TYPE.small,'middle')}${text(41,68,'OUT[B2]','rd-muted',TYPE.small,'middle')}${text(41,75,bits(outgoing),'ra-out rd-mono rd-ok',TYPE.lead,'middle')}${arrow('M19 22V27H30V35',30,35,'ra-edge-one')}${arrow('M61 22V27H52V35',52,35,'ra-edge-two')}${arrow('M41 45V51',41,51,'ra-edge-transfer')}${group('ra-edge-result',`${edge('M64 56H72V73H63','rd-shaft')}${edge('M65 71.7L63 73L65 74.3','rd-head')}`)}`)+
  group('ra-particle-one',`<circle cx="19" cy="23" r="1.6" fill="${ROLE.accent}"/>`)+
  group('ra-particle-two',`<circle cx="61" cy="23" r="1.6" fill="${ROLE.fact}"/>`)+
  rect(85,7,74,8,'ra-code-focus',ROLE.accent)+
  group('ra-code',lines.map((line,i)=>text(88,13+i*8,line,`ra-line-${i} rd-mono`,TYPE.small)).join(''))+
  arrow('M88 65H82V31H88',88,31,'ra-loop','right',ROLE.accent)
 )
 const{tl,q,T,hideAtStart,show,hide,draw}=tools(ctx)
 hideAtStart('.ra-init,.ra-flow,.ra-in,.ra-out,.ra-particle-one,.ra-particle-two')
 // Keep the entry boundary separate from the set of blocks that are iterated.
 tl.to(q('.ra-code-focus'),{y:8,duration:.5,ease:'power2.inOut'},T(1,.08))
 show('.ra-init',1,.22)
 hide('.ra-boundary,.ra-init',2,0)
 show('.ra-flow',2,.09)
 draw('.ra-edge-one',2,.13);draw('.ra-edge-two',2,.13)
 tl.to(q('.ra-code-focus'),{y:32,duration:.4,ease:'power2.inOut'},T(2,.12))
 show('.ra-particle-one,.ra-particle-two',2,.14)
 tl.to(q('.ra-particle-one'),{x:11,y:12,duration:.65,ease:'power2.inOut'},T(2,.19))
 tl.to(q('.ra-particle-two'),{x:-9,y:12,duration:.65,ease:'power2.inOut'},T(2,.19))
 hide('.ra-particle-one,.ra-particle-two',2,.34)
 show('.ra-in',2,.35)
 tl.to(q('.ra-code-focus'),{y:40,duration:.35,ease:'power2.inOut'},T(2,.41))
 draw('.ra-edge-transfer',2,.42)
 tl.to(q('.ra-line-5'),{fill:color('accent'),duration:.25},T(2,.44))
 draw('.ra-edge-result',2,.48)
 show('.ra-out',2,.57)
 // A changed output sends control back to the sweep, not back through Entry.
 tl.to(q('.ra-code-focus'),{y:48,duration:.4,ease:'power2.inOut'},T(3,.08))
 draw('.ra-loop',3,.23)
 tl.to(q('.ra-code-focus'),{y:16,duration:.65,ease:'power2.inOut'},T(3,.43))
 return tl
})
