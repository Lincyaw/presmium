import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, chip, arrow, tools } from './kit.ts'

export default gsapScene(ctx=>{
  const {root}=ctx
  frame(root,`${text(7,8,'Basic block B','rd-heavy',TYPE.lead)}
    ${group('bl-boundary',rect(6,14,66,60,'bl-outline',ROLE.accent))}
    ${[0,1,2].map((i)=>`${rect(25,20+i*18,30,10)}${text(40,27+i*18,['s1','s2','sn'][i]!,'rd-mono',TYPE.body,'middle')}`).join('')}
    ${arrow('M40 30V38',40,38,'bl-a1')}${arrow('M40 48V56',40,56,'bl-a2')}
    ${group('bl-token',`<circle cx="40" cy="17" r="1.6" fill="${ROLE.fact}"/>`)}
    ${group('bl-ends',`${text(78,19,'IN[B] = IN[s1]','rd-mono',TYPE.body)}${text(78,70,'OUT[B] = OUT[sn]','rd-mono',TYPE.body)}`)}
    ${group('bl-compose',`${text(78,33,'Transfer function','rd-heavy',TYPE.body)}${text(78,43,'fB = fn ∘ … ∘ f1','rd-mono',TYPE.body)}${text(78,53,'OUT[B] = fB(IN[B])','rd-mono',TYPE.body)}`)}
    ${group('bl-merge',`${text(5,8,'Merge at B','rd-heavy',TYPE.lead)}${rect(22,14,35,10)}${text(39.5,21,'OUT[P1]','rd-mono',TYPE.body,'middle')}${rect(96,14,35,10)}${text(113.5,21,'OUT[P2]','rd-mono',TYPE.body,'middle')}${arrow('M40 24L78 42',78,42,'bl-p1')}${arrow('M114 24L78 42',78,42,'bl-p2')}${rect(55,42,46,13)}${text(78,51,'IN[B]','rd-mono',TYPE.lead,'middle')}`)}
    ${group('bl-formula',`${text(78,66,'IN[B] = ∧ OUT[P]','rd-mono rd-accent',TYPE.lead,'middle')}${text(78,73,'P: a predecessor of B · ∧: meet','rd-muted',TYPE.small,'middle')}`)}${chip(34,28,'a','bl-left',ROLE.fact,10)}${chip(108,28,'b','bl-right',ROLE.fact,10)}`)
  const {tl,q,T,D,hideAtStart,show,move}=tools(ctx)
  hideAtStart('.bl-formula,.bl-boundary,.bl-ends,.bl-compose,.bl-merge,.bl-left,.bl-right')
  q('.bl-outline').forEach(e=>e.setAttribute('fill','none'))
  move('.bl-token',0,19,0,.05);move('.bl-token',0,37,0,.24);move('.bl-token',0,53,0,.43)
  show('.bl-boundary',1,.07);show('.bl-ends',1,.25)
  show('.bl-compose',2,.12)
  // A deliberate cut switches from within-block composition to control-flow merging.
  const old=Array.from(root.querySelector('svg')!.children).filter(e=>!e.classList.contains('bl-merge')&&!e.classList.contains('bl-formula')&&!e.classList.contains('bl-left')&&!e.classList.contains('bl-right'))
  tl.to(old,{opacity:0,duration:D(3,.07)},T(3,0))
  show('.bl-merge',3,.13);show('.bl-left',3,.20);move('.bl-left',30,5,3,.28)
  show('.bl-right',3,.43);move('.bl-right',-29,10,3,.51)
  show('.bl-formula',3,.72)
  return tl
})
