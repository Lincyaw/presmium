import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, ring } from './lattice.ts'

const WORD={definition:'Every pair',join:'has a join',meet:'and a meet',integers:'Integers with ≤',maximum:'join = max',minimum:'meet = min',words:'Displayed word set',question:'pin ⊔ sin = ?',missing:'No upper bound in this set',powerset:'P({a,b,c}), ordered by ⊆',union:'join = union (∪)',intersection:'meet = intersection (∩)'}
const wordNode=(x:number,y:number,s:string,cls:string)=>group(cls,rect(x-10,y-4,20,8)+text(x,y+1.1,s,'',TYPE.small,'middle'))

export default gsapScene(ctx=>{
  frame(ctx.root,
    text(5,10,WORD.definition,'df5-heavy',TYPE.lead)+text(5,22,WORD.join,'df5-accent',TYPE.lead)+text(5,34,WORD.meet,'df5-ok',TYPE.lead)+
    group('ld-pair',text(111,31,'x     y','',TYPE.lead,'middle')+text(111,13,'x ⊔ y','df5-accent',TYPE.lead,'middle')+text(111,53,'x ⊓ y','df5-ok',TYPE.lead,'middle')+`<path d="M98 25L108 17M124 25L114 17M98 35L108 46M124 35L114 46" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`)+
    group('ld-integers',text(112,9,WORD.integers,'df5-muted',TYPE.small,'middle')+`<path d="M78 34H151" stroke="${ROLE.line}" stroke-width=".5"/>`+text(91,31,'1','',TYPE.big,'middle')+text(138,31,'3','',TYPE.big,'middle')+text(91,48,WORD.minimum,'df5-ok',TYPE.small,'middle')+text(138,48,WORD.maximum,'df5-accent',TYPE.small,'middle'))+
    group('ld-words',text(116,6,WORD.words,'df5-muted',TYPE.small,'middle')+`<path d="M115 17L103 25M119 17L139 25M104 33L108 41M137 33L120 57M110 49L116 57M82 49L114 57" fill="none" stroke="${ROLE.line}" stroke-width=".35"/>`+wordNode(117,13,'singing','ld-w-singing')+wordNode(103,29,'sing','ld-w-sing')+wordNode(139,29,'gin','ld-w-gin')+wordNode(79,45,'pin','ld-w-pin')+wordNode(109,45,'sin','ld-w-sin')+wordNode(117,61,'in','ld-w-in'))+
    group('ld-question',text(5,50,WORD.question,'df5-warn',TYPE.lead))+
    group('ld-no-upper',text(5,61,'No upper bound','df5-warn',TYPE.body)+text(5,68,'in this set','df5-muted',TYPE.small))+
    group('ld-powerset',lattice('ld-ps'))+
    group('ld-set-ops',text(5,48,WORD.union,'df5-accent',TYPE.body)+text(5,58,WORD.intersection,'df5-ok',TYPE.body))+
    ring(4,'ld-union',ROLE.accent)+ring(0,'ld-intersection',ROLE.ok))
  const{tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.ld-integers,.ld-words,.ld-question,.ld-no-upper,.ld-powerset,.ld-set-ops,.ld-union,.ld-intersection')
  hide('.ld-pair',1,.02);show('.ld-integers',1,.27)
  hide('.ld-integers',2,.02);show('.ld-words',2,.24);show('.ld-question',2,.39)
  tl.to(q('.ld-w-pin rect'),{attr:{stroke:ROLE.first,'stroke-width':.8},duration:D(2,.14)},T(2,.45))
  tl.to(q('.ld-w-sin rect'),{attr:{stroke:ROLE.second,'stroke-width':.8},duration:D(2,.14)},T(2,.58))
  show('.ld-no-upper',2,.76)
  hide('.ld-words,.ld-question,.ld-no-upper',3,.02)
  show('.ld-powerset',3,.24);show('.ld-union',3,.43);show('.ld-intersection',3,.60);show('.ld-set-ops',3,.73)
  return tl
})
