import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = { before: 'OUT values', update: 'Update', after: 'New OUT values', merge: 'IN[B] = ⋃ OUT[P]', transfer: 'OUT[B] = gen[B] ∪ (IN[B] − kill[B])', again: 'Changed? Repeat.', first: 'Termination', second: 'Solution', third: 'When?' }

export default gsapScene(ctx => {
  frame(ctx.root,
    group('it-before', text(24,15,WORDS.before,'df5-muted',TYPE.small,'middle')+chip(10,23,'OUT','it-token',ROLE.first,28))+
    group('it-update',rect(59,21,42,15)+text(80,31,WORDS.update,'df5-heavy',TYPE.lead,'middle'))+
    group('it-after',text(136,15,WORDS.after,'df5-muted',TYPE.small,'middle')+chip(122,23,'OUT′','',ROLE.second,28))+
    arrow('M40 28H56',56,28,'it-in',ROLE.first,'right')+arrow('M104 28H120',120,28,'it-out',ROLE.second,'right')+
    arrow('M136 35V45H24V35',24,35,'it-loop',ROLE.accent,'up')+
    group('it-repeat',text(80,51,WORDS.again,'df5-accent',TYPE.body,'middle'))+
    group('it-equations',text(7,60,WORDS.merge,'df5-mono',TYPE.small)+text(7,67,WORDS.transfer,'df5-mono',TYPE.small))+
    group('it-goals',text(22,74,WORDS.first,'df5-heavy',TYPE.body,'middle')+text(80,74,WORDS.second,'df5-heavy',TYPE.body,'middle')+text(139,74,WORDS.third,'df5-heavy',TYPE.body,'middle'))+
    `<circle class="it-travel" cx="136" cy="37" r="1.1" fill="${ROLE.accent}"/>`)
  const {tl,q,T,D,hideAtStart,show,draw}=tools(ctx)
  hideAtStart('.it-before,.it-update,.it-after,.it-equations,.it-repeat,.it-goals,.it-travel')
  show('.it-before',0,.02);draw('.it-in',0,.18);show('.it-update',0,.38);draw('.it-out',0,.54);show('.it-after',0,.76)
  draw('.it-loop',1,.02);show('.it-travel',1,.08)
  tl.to(q('.it-travel'),{y:8,duration:D(1,.14),ease:'none'},T(1,.24))
  tl.to(q('.it-travel'),{x:-112,duration:D(1,.24),ease:'none'},T(1,.4))
  tl.to(q('.it-travel'),{y:-2,duration:D(1,.14),ease:'none'},T(1,.65))
  show('.it-repeat',1,.78);show('.it-equations',1,.2)
  show('.it-goals',2,.17)
  return tl
})
