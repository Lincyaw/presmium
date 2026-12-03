import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={stop:'Does it stop?',one:'How many solutions?',best:'Which one?',unknown:'?',candidate:['p','q','r'],order:'Order',lattice:'Lattice',monotone:'Monotonicity'}

export default gsapScene(ctx=>{
  frame(ctx.root,
    group('qu-main',chip(7,23,'X','',ROLE.first,23)+chip(53,23,'F(X)','',ROLE.second,28)+text(8,13,WORDS.stop,'df5-heavy',TYPE.body))+
    arrow('M32 27.5H50',50,27.5,'qu-next',ROLE.line,'right')+
    group('qu-end',text(105,31,WORDS.unknown,'df5-warn',TYPE.big,'middle'))+
    group('qu-many',text(89,7,WORDS.one,'df5-heavy',TYPE.body)+WORDS.candidate.map((s,i)=>chip(132,13+i*17,s,`qu-candidate-${i}`,ROLE.compare,20)).join(''))+
    arrow('M109 27L130 17.5',130,17.5,'qu-branch-0',ROLE.line,'right')+arrow('M109 28L130 34.5',130,34.5,'qu-branch-1',ROLE.line,'right')+arrow('M109 29L130 51.5',130,51.5,'qu-branch-2',ROLE.line,'right')+
    group('qu-compare',text(9,49,WORDS.best,'df5-heavy',TYPE.body)+text(9,59,'p ⊑ q ?','df5-accent',TYPE.lead)+`<rect x="129" y="10" width="26" height="51" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".7"/>`)+
    group('qu-route',text(9,72,WORDS.order,'',TYPE.body)+text(59,72,WORDS.lattice,'',TYPE.body)+text(111,72,WORDS.monotone,'',TYPE.body))+
    arrow('M29 70H54',54,70,'qu-route-a',ROLE.accent,'right')+arrow('M84 70H106',106,70,'qu-route-b',ROLE.accent,'right'))
  const{hideAtStart,show,draw,tl}=tools(ctx)
  hideAtStart('.qu-main,.qu-end,.qu-many,.qu-compare,.qu-route')
  show('.qu-main',0,.04);draw('.qu-next',0,.25);show('.qu-end',0,.64)
  show('.qu-many',1,.08);draw('.qu-branch-0',1,.25);draw('.qu-branch-1',1,.4);draw('.qu-branch-2',1,.55)
  show('.qu-compare',2,.13)
  show('.qu-route',3,.07);draw('.qu-route-a',3,.23);draw('.qu-route-b',3,.43)
  return tl
})
