import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, chip, edge, tools } from './kit.ts'
import { GEN, KILL, transfer, bits } from './data.ts'

const incoming = [1,3,4]
const outgoing = transfer('B3',incoming)
export default gsapScene(ctx => {
 const { root, color } = ctx
 frame(root,
  `${text(4,10,'B3: x = m − 3','rd-mono',TYPE.lead)}${text(25,17,'IN[B3]','rd-muted',TYPE.body,'middle')}${text(80,17,'B3','rd-muted',TYPE.body,'middle')}${text(135,17,'OUT[B3]','rd-muted',TYPE.body,'middle')}`+
  `${rect(4,20,43,40)}${rect(59,20,43,40)}${rect(114,20,42,40)}`+
  text(25,65,bits(incoming),'rd-mono rd-muted',TYPE.small,'middle')+
  chip(13,25,'D1','rt-d1')+chip(13,35,'D3','rt-d3')+chip(13,45,'D4','rt-d4')+
  group('rt-bin',`${rect(64,49,28,10,'',ROLE.danger)}${text(78,65,`kill: ${KILL.B3.map(d=>`D${d}`).join(', ')}`,'rd-danger',TYPE.small,'middle')}`)+
  group('rt-cross',`${edge('M72 52L83 58','',ROLE.danger)}${edge('M83 52L72 58','',ROLE.danger)}`)+
  chip(70,3,`D${GEN.B3[0]}`,'rt-generated',ROLE.ok)+
  group('rt-survivors',text(136,65,'survivors','rd-muted',TYPE.small,'middle'))+
  group('rt-result',text(136,65,bits(outgoing),'rd-mono rd-ok',TYPE.small,'middle'))+
  group('rt-equation',text(80,74,'OUT[B] = genB ∪ (IN[B] − killB)','rd-mono',TYPE.lead,'middle'))
 )
 const {tl,q,T,hideAtStart,show,hide}=tools(ctx)
 hideAtStart('.rt-bin,.rt-cross,.rt-generated,.rt-survivors,.rt-result,.rt-equation')
 // D1 takes the kill route; D3 and D4 retain their identities on the output side.
 show('.rt-bin',1,.03)
 tl.to(q('.rt-d1'),{x:58,duration:.6,ease:'power2.inOut'},T(1,.08))
 tl.to(q('.rt-d1'),{y:27,duration:.6,ease:'power2.inOut'},T(1,.22))
 tl.to(q('.rt-d1 text'),{fill:color('danger'),duration:.35},T(1,.35))
 show('.rt-cross',1,.37)
 tl.to(q('.rt-d3,.rt-d4'),{x:112,duration:.8,ease:'power2.inOut'},T(1,.43))
 tl.to(q('.rt-survivors'),{opacity:1,duration:.25},T(1,.59))
 // The new definition follows a separate generation route into the same output tray.
 hide('.rt-survivors',2,0)
 show('.rt-generated',2,.08)
 tl.to(q('.rt-generated'),{y:22,duration:.6,ease:'power2.inOut'},T(2,.20))
 tl.to(q('.rt-generated'),{x:55,duration:.65,ease:'power2.inOut'},T(2,.35))
 show('.rt-result',2,.51)
 show('.rt-equation',3,.12)
 return tl
})
