import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={reflexivity:'Reflexivity',antisymmetry:'Antisymmetry',transitivity:'Transitivity',self:'x ⊑ x',twoWay:'x ⊑ y ∧ y ⊑ x',equal:'x = y',links:'x ⊑ y ∧ y ⊑ z',shortcut:'x ⊑ z',poset:'Poset (P, ⊑)',rule:'A set P with a partial order'}

export default gsapScene(ctx=>{
  const panel=(x:number,title:string)=>rect(x,6,48,52)+text(x+24,14,title,'df5-heavy',TYPE.body,'middle')
  frame(ctx.root,
    group('po-reflexive',panel(4,WORDS.reflexivity)+chip(20,26,'x','',ROLE.first,16)+text(28,51,WORDS.self,'df5-mono',TYPE.body,'middle'))+
    arrow('M36 29C46 16 10 16 20 29',20,29,'po-self',ROLE.first,'right')+
    group('po-antisymmetric',panel(56,WORDS.antisymmetry)+group('po-pair',chip(67,26,'x','po-left',ROLE.first,12)+chip(84,26,'y','po-right',ROLE.second,12))+text(80,46,WORDS.twoWay,'df5-mono',TYPE.small,'middle'))+
    arrow('M73 26V21H90V26',90,26,'po-forward',ROLE.accent,'down')+arrow('M90 35V39H73V35',73,35,'po-back',ROLE.accent,'up')+
    group('po-equal',text(80,54,WORDS.equal,'df5-ok',TYPE.body,'middle'))+
    group('po-transitive',panel(108,WORDS.transitivity)+text(116,31,'x','df5-first',TYPE.lead,'middle')+text(132,31,'y','df5-second',TYPE.lead,'middle')+text(148,31,'z','df5-compare',TYPE.lead,'middle')+text(132,46,WORDS.links,'df5-mono',TYPE.small,'middle'))+
    arrow('M120 29H127',127,29,'po-xy',ROLE.line,'right')+arrow('M136 29H143',143,29,'po-yz',ROLE.line,'right')+
    arrow('M116 23V20H148V23',148,23,'po-shortcut',ROLE.accent,'down')+
    group('po-derived',text(132,54,WORDS.shortcut,'df5-ok',TYPE.body,'middle'))+
    group('po-name',text(80,67,WORDS.poset,'df5-heavy',TYPE.lead,'middle')+text(80,74,WORDS.rule,'df5-muted',TYPE.small,'middle')))
  const{tl,hideAtStart,show,draw,move}=tools(ctx)
  hideAtStart('.po-reflexive,.po-antisymmetric,.po-transitive,.po-equal,.po-derived,.po-name')
  show('.po-reflexive',0,.02);draw('.po-self',0,.25)
  show('.po-antisymmetric',1,.02);draw('.po-forward',1,.14);draw('.po-back',1,.33)
  move('.po-left',1,0,1,.51);move('.po-right',-1,0,1,.51);show('.po-equal',1,.77)
  show('.po-transitive',2,.02);draw('.po-xy',2,.12);draw('.po-yz',2,.31);draw('.po-shortcut',2,.51);show('.po-derived',2,.77)
  show('.po-name',3,.1)
  return tl
})
