import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={integers:'Integers with ≤',chain:'1 ≤ 2 ≤ 3',self:'1 ≤ 1',valid:'Partial order',strict:'Does < work?',test:'1 < 1 ?',failure:'Reflexivity fails',substring:'Substring relation',words:['in','sin','singing'],incomparable:'Incomparable',left:'pin',right:'sin',reason:'Neither word contains the other'}

export default gsapScene(ctx=>{
  frame(ctx.root,
    group('oe-integers',text(7,10,WORDS.integers,'df5-heavy',TYPE.body)+text(8,26,WORDS.chain,'',TYPE.lead)+text(8,40,WORDS.self,'df5-first',TYPE.body)+text(8,54,WORDS.valid,'df5-ok',TYPE.body))+
    group('oe-strict',rect(91,5,62,51)+text(122,14,WORDS.strict,'df5-heavy',TYPE.body,'middle')+text(122,28,WORDS.test,'',TYPE.lead,'middle'))+
    group('oe-failure',`<path d="M112 33L117 38M117 33L112 38" fill="none" stroke="${ROLE.warn}" stroke-width=".7"/>`+text(122,48,WORDS.failure,'df5-warn',TYPE.body,'middle'))+
    group('oe-substring',text(7,65,WORDS.substring,'df5-heavy',TYPE.body)+chip(7,16,WORDS.words[0]!,'oe-in',ROLE.first,18)+chip(52,16,WORDS.words[1]!,'oe-sin',ROLE.second,24)+chip(102,16,WORDS.words[2]!,'oe-singing',ROLE.compare,49)+text(8,46,'in ⊑ sin ⊑ singing','df5-mono',TYPE.lead))+
    arrow('M28 20.5H50',50,20.5,'oe-sub-a',ROLE.accent,'right')+arrow('M78 20.5H100',100,20.5,'oe-sub-b',ROLE.accent,'right')+
    group('oe-underlines',`<path d="M59 25H70M116 25H127" fill="none" stroke="${ROLE.first}" stroke-width=".8"/>`)+
    group('oe-incomparable',text(80,10,WORDS.incomparable,'df5-heavy',TYPE.body,'middle')+chip(27,18,WORDS.left,'',ROLE.first,32)+chip(101,18,WORDS.right,'',ROLE.second,32)+text(80,27,'?','df5-warn',TYPE.lead,'middle')+text(80,48,WORDS.reason,'df5-muted',TYPE.body,'middle')))
  const{tl,hideAtStart,show,hide,draw}=tools(ctx)
  hideAtStart('.oe-integers,.oe-strict,.oe-failure,.oe-substring,.oe-underlines,.oe-incomparable')
  show('.oe-integers',0,.06)
  show('.oe-strict',1,.02);show('.oe-failure',1,.63)
  hide('.oe-integers,.oe-strict,.oe-failure',2,.01)
  show('.oe-substring',2,.19);draw('.oe-sub-a',2,.33);draw('.oe-sub-b',2,.5);show('.oe-underlines',2,.72)
  hide('.oe-substring,.oe-underlines',3,.01)
  // The graph edges leave before the isolated incomparable pair appears.
  tl.to(ctx.root.querySelectorAll('.oe-sub-a,.oe-sub-b'),{opacity:0,duration:.42},(ctx.at(3)+60)/1000)
  show('.oe-incomparable',3,.24)
  return tl
})
