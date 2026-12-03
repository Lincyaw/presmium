import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={
 init:'Initialize',empty:'IN[exit] = ∅',all:'IN[B] = ∅',each:'For each block B',after:'After full sweep',gather:'Gather successors',out:'OUT[B] = ∪ IN[S]',transfer:'Transfer through B',equation:'IN = use ∪ (OUT − def)',changed:'Any IN changed?',yes:'Yes: another sweep',no:'No: stop',s1:'IN[S₁]',s2:'IN[S₂]',demand:'OUT[B]',result:'IN[B]',
}
export default gsapScene(ctx=>{
 const {root,gsap}=ctx
 frame(root,
  rect(6,7,38,24)+text(25,15,WORDS.init,'df-heavy',TYPE.body,'middle')+text(25,22,WORDS.empty,'df-mono',TYPE.small,'middle')+text(25,28,WORDS.all,'df-mono',TYPE.small,'middle')+
  group('al-scope',text(107,3,WORDS.each,'df-heavy',TYPE.body,'middle')+`<path d="M151 5H155V67H151" fill="none" stroke="${ROLE.line}" stroke-width=".4"/>`)+
  group('al-gather',rect(66,7,83,22)+text(107.5,15,WORDS.gather,'df-heavy',TYPE.body,'middle')+text(107.5,24,WORDS.out,'df-mono',TYPE.body,'middle'))+
  group('al-transfer',rect(66,43,83,22)+text(107.5,51,WORDS.transfer,'df-heavy',TYPE.body,'middle')+text(107.5,61,WORDS.equation,'df-mono',TYPE.small,'middle'))+
  group('al-check',rect(6,43,43,13)+text(27.5,51.5,WORDS.changed,'df-heavy',TYPE.body,'middle'))+
  arrow('M45 18H64',64,18,'al-init-arrow',ROLE.line,'right')+
  arrow('M108 30V38',108,38,'al-down')+
  group('al-left',`<path class="df-shaft" d="M108 66V69H54V49H50" fill="none" stroke="${ROLE.line}" stroke-width=".5"/><path class="df-head" d="M52 47.7L50 49L52 50.3" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`+text(90,74,WORDS.after,'df-muted',TYPE.small,'middle'))+
  group('al-loop',`<path d="M27 42V38H57V18H65" fill="none" stroke="${ROLE.accent}" stroke-width=".55"/>`+text(4,35,WORDS.yes,'df-accent',TYPE.small))+
  group('al-stop',arrow('M27 57V64',27,64,'',ROLE.ok)+text(27,72,WORDS.no,'df-ok',TYPE.body,'middle'))+
  chip(73,32,WORDS.s1,'al-s1',ROLE.abstract,22)+chip(119,32,WORDS.s2,'al-s2',ROLE.abstract,22)+
  chip(99,32,WORDS.demand,'al-out',ROLE.abstract,26)+chip(120,66,WORDS.result,'al-in',ROLE.abstract,26),
 )
 const {tl,q,T,D,hideAtStart,show,hide,draw}=tools(ctx)
 hideAtStart('.al-scope,.al-gather,.al-transfer,.al-check,.al-loop,.al-stop,.al-s1,.al-s2,.al-out,.al-in')
 gsap.set(q('.al-init-arrow,.al-down,.al-left'),{opacity:0})
 show('.al-scope,.al-gather,.al-init-arrow',1,.02)
 show('.al-s1,.al-s2',1,.17)
 tl.to(q('.al-s1'),{x:12,y:0,duration:D(1,.22),ease:'power2.inOut'},T(1,.25))
 tl.to(q('.al-s2'),{x:-10,y:0,duration:D(1,.22),ease:'power2.inOut'},T(1,.25))
 hide('.al-s1,.al-s2',1,.5);show('.al-out',1,.62)
 // The OUT token, rather than a new diagram, travels into the transfer operation.
 show('.al-transfer,.al-down',2,.04)
 tl.to(q('.al-out'),{y:8,duration:D(2,.2),ease:'power2.inOut'},T(2,.17))
 hide('.al-out',2,.35);show('.al-in',2,.58)
 show('.al-check,.al-left',3,.04)
 // The grouped equations apply to every block; only a completed sweep
 // leaves the scope through the bottom exit and reaches the change test.
 hide('.al-in',3,.01);show('.al-loop',3,.5);show('.al-stop',3,.74)
 return tl
})
