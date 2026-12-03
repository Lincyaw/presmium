import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORD={integers:'ℤ with ≤',pair:'Pair: {1,3}',minimum:'min = 1',maximum:'max = 3',positive:'All positive integers',candidate:'Proposed upper bound: u',larger:'u + 1 > u',fails:'u fails to bound the subset',conclusion:'No least upper bound in ℤ',outside:'+∞ is not an integer'}

export default gsapScene(ctx=>{
  frame(ctx.root,text(5,8,WORD.integers,'df5-muted',TYPE.small)+
    `<path d="M12 32H145" stroke="${ROLE.line}" stroke-width=".5" fill="none"/>`+
    text(25,28,'1','',TYPE.big,'middle')+text(65,28,'3','',TYPE.big,'middle')+
    group('if-pair',text(80,12,WORD.pair,'',TYPE.lead,'middle')+text(25,44,WORD.minimum,'df5-ok',TYPE.body,'middle')+text(65,44,WORD.maximum,'df5-accent',TYPE.body,'middle'))+
    group('if-positive',text(80,12,WORD.positive,'',TYPE.lead,'middle')+text(45,28,'2','',TYPE.big,'middle')+text(90,28,'…','',TYPE.big,'middle'))+
    arrow('M145 32H155',155,32,'if-ray',ROLE.line,'right')+
    group('if-candidate',rect(107,18,18,16)+text(116,29,'u','df5-warn',TYPE.big,'middle')+text(5,54,WORD.candidate,'df5-warn',TYPE.body))+
    group('if-larger',text(141,28,'u+1','df5-heavy',TYPE.lead,'middle')+text(96,45,WORD.larger,'df5-accent',TYPE.body))+
    group('if-fails',text(5,65,WORD.fails,'df5-warn',TYPE.body))+
    group('if-conclusion',text(5,55,WORD.conclusion,'df5-heavy',TYPE.lead)+text(5,67,WORD.outside,'df5-muted',TYPE.body))+
    `<circle class="if-token" cx="116" cy="37" r="1.7" fill="${ROLE.accent}"/>`)
  const{tl,q,T,D,hideAtStart,show,hide,move,draw}=tools(ctx)
  hideAtStart('.if-positive,.if-candidate,.if-larger,.if-fails,.if-conclusion,.if-token')
  hide('.if-pair',1,.02);show('.if-positive',1,.28);draw('.if-ray',1,.47)
  show('.if-candidate',2,.06);show('.if-token',2,.26)
  move('.if-token',25,0,2,.40);show('.if-larger',2,.61);show('.if-fails',2,.78)
  hide('.if-candidate,.if-fails,.if-token',3,.02)
  show('.if-conclusion',3,.31)
  return tl
})
