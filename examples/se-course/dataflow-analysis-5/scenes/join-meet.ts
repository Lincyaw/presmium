import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, ring } from './lattice.ts'

const WORD = { selected:'Selected elements', pair:'S = {{a}, {b}}', candidates:'Upper bounds', upper:'{a,b}   {a,b,c}', join:'Least upper bound', joined:'⊔S = {a,b}', meet:'Greatest lower bound', met:'⊓S = ∅', joinEquation:'{a} ⊔ {b} = {a,b}', meetEquation:'{a} ⊓ {b} = ∅' }

export default gsapScene(ctx => {
  frame(ctx.root, lattice('jm') + ring(1,'jm-a',ROLE.first) + ring(2,'jm-b',ROLE.second) +
    ring(4,'jm-upper-low') + ring(7,'jm-upper-high') + ring(0,'jm-lower',ROLE.ok) +
    text(5,9,WORD.selected,'df5-muted',TYPE.small) + text(5,18,WORD.pair,'',TYPE.lead) +
    group('jm-candidates',text(5,31,WORD.candidates,'df5-accent')+text(5,39,WORD.upper)) +
    group('jm-join',text(5,31,WORD.join,'df5-accent')+text(5,40,WORD.joined,'df5-heavy',TYPE.lead)) +
    group('jm-meet',text(5,52,WORD.meet,'df5-ok')+text(5,61,WORD.met,'df5-heavy',TYPE.lead)) +
    group('jm-equations',text(5,35,WORD.joinEquation,'df5-accent')+text(5,52,WORD.meetEquation,'df5-ok')) +
    arrow('M94 25L108 15',108,15,'jm-compare',ROLE.accent,'up') +
    `<circle class="jm-focus" cx="88" cy="28" r="2" fill="${ROLE.accent}"/>`)
  const {tl,q,T,D,hideAtStart,show,hide,move,draw}=tools(ctx)
  hideAtStart('.jm-upper-low,.jm-upper-high,.jm-lower,.jm-join,.jm-meet,.jm-equations,.jm-focus')
  show('.jm-upper-low',0,.16);show('.jm-upper-high',0,.45)
  draw('.jm-compare',1,.08)
  hide('.jm-candidates',1,.05)
  tl.to(q('.jm-upper-high'),{opacity:.16,duration:D(1,.17)},T(1,.40))
  show('.jm-join',1,.60)
  show('.jm-focus',2,.06)
  move('.jm-focus',28,38,2,.24)
  hide('.jm-focus',2,.53)
  show('.jm-lower',2,.55);show('.jm-meet',2,.70)
  hide('.jm-join,.jm-meet',3,.04)
  show('.jm-equations',3,.35)
  return tl
})
