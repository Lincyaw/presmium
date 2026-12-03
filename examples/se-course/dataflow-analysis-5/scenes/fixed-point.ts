import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={initial:'X₀ = (∅, …, ∅)',first:'X₁ = F(X₀)',second:'X₂ = F(X₁)',iterate:'F',stable:'Xᵢ₊₁ = F(Xᵢ)',equal:'Xᵢ₊₁ = Xᵢ',name:'Fixed point',definition:'F(X) = X'}

export default gsapScene(ctx=>{
  frame(ctx.root,
    group('fp-initial',text(7,12,WORDS.initial,'df5-mono',TYPE.body))+
    group('fp-first',text(7,26,WORDS.first,'df5-mono',TYPE.body))+
    group('fp-second',text(7,40,WORDS.second,'df5-mono',TYPE.body))+
    arrow('M27 15V20',27,20,'fp-down-1')+arrow('M27 29V34',27,34,'fp-down-2')+
    group('fp-loop',chip(83,18,'Xᵢ','fp-current',ROLE.first,24)+rect(121,18,20,9)+text(131,24.5,WORDS.iterate,'df5-heavy',TYPE.body,'middle'))+
    arrow('M109 22.5H119',119,22.5,'fp-to-f',ROLE.accent,'right')+
    arrow('M143 22.5H150V45H95V29',95,29,'fp-return',ROLE.accent,'up')+
    group('fp-evaluation',text(117,54,WORDS.stable,'df5-mono',TYPE.small,'middle'))+
    group('fp-equal',text(7,57,WORDS.equal,'df5-ok',TYPE.lead))+
    group('fp-name',text(7,70,WORDS.name,'df5-heavy',TYPE.body)+text(117,70,WORDS.definition,'df5-accent',TYPE.lead,'middle'))+
    `<circle class="fp-token" cx="109" cy="22.5" r="1.2" fill="${ROLE.first}"/>`)
  const{tl,q,T,D,hideAtStart,show,draw}=tools(ctx)
  hideAtStart('.fp-initial,.fp-first,.fp-second,.fp-loop,.fp-evaluation,.fp-equal,.fp-name,.fp-token')
  show('.fp-initial',0,.06)
  draw('.fp-down-1',1,.03);show('.fp-first',1,.27);draw('.fp-down-2',1,.43);show('.fp-second',1,.7)
  show('.fp-loop',2,.02);draw('.fp-to-f',2,.13);draw('.fp-return',2,.26);show('.fp-token',2,.14)
  tl.to(q('.fp-token'),{x:41,duration:D(2,.17),ease:'none'},T(2,.28))
  tl.to(q('.fp-token'),{y:22.5,duration:D(2,.13),ease:'none'},T(2,.45))
  tl.to(q('.fp-token'),{x:-14,duration:D(2,.17),ease:'none'},T(2,.59))
  tl.to(q('.fp-token'),{y:6.5,duration:D(2,.13),ease:'none'},T(2,.69))
  show('.fp-evaluation',2,.38);show('.fp-equal',2,.84)
  show('.fp-name',3,.09)
  return tl
})
