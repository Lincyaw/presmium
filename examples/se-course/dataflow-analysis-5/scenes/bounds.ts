import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, POS, ring } from './lattice.ts'

const WORDS={selected:'Selected elements',pair:'S = {{a}, {b}}',upper:'Upper bounds',up:'Above every member of S',lower:'Lower bounds',down:'Below every member of S',ambient:'Bounds belong to P',outside:'They may lie outside S'}

export default gsapScene(ctx=>{
  const dot=(cls:string,index:number,role:string)=>{const p=POS[index]!;return `<circle class="${cls}" cx="${p.x}" cy="${p.y}" r="1.1" fill="${role}"/>`}
  frame(ctx.root,
    lattice('bd')+ring(1,'bd-select-a',ROLE.first)+ring(2,'bd-select-b',ROLE.second)+
    group('bd-selection',text(7,11,WORDS.selected,'df5-heavy',TYPE.body)+text(7,22,WORDS.pair,'',TYPE.body))+
    group('bd-upper-label',text(7,37,WORDS.upper,'df5-accent',TYPE.body)+text(7,45,WORDS.up,'df5-muted',TYPE.small))+
    ring(4,'bd-upper-ab',ROLE.accent)+ring(7,'bd-upper-abc',ROLE.accent)+
    group('bd-lower-label',text(7,58,WORDS.lower,'df5-compare',TYPE.body)+text(7,66,WORDS.down,'df5-muted',TYPE.small))+
    ring(0,'bd-lower',ROLE.compare)+
    group('bd-ambient',text(7,37,WORDS.ambient,'df5-heavy',TYPE.body)+text(7,49,WORDS.outside,'df5-muted',TYPE.body))+
    dot('bd-up-a',1,ROLE.first)+dot('bd-up-b',2,ROLE.second)+dot('bd-down-a',1,ROLE.first)+dot('bd-down-b',2,ROLE.second))
  const{tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.bd-selection,.bd-select-a,.bd-select-b,.bd-upper-label,.bd-upper-ab,.bd-upper-abc,.bd-lower-label,.bd-lower,.bd-ambient,.bd-up-a,.bd-up-b,.bd-down-a,.bd-down-b')
  show('.bd-selection',0,.02);show('.bd-select-a',0,.22);show('.bd-select-b',0,.43)
  show('.bd-up-a,.bd-up-b',1,.02)
  tl.to(q('.bd-up-a'),{y:-20,duration:D(1,.22),ease:'power2.inOut'},T(1,.13))
  tl.to(q('.bd-up-b'),{x:-28,y:-20,duration:D(1,.22),ease:'power2.inOut'},T(1,.37))
  show('.bd-upper-ab',1,.63)
  tl.to(q('.bd-up-a'),{x:28,y:-39,duration:D(1,.16),ease:'power2.inOut'},T(1,.67))
  tl.to(q('.bd-up-b'),{x:0,y:-39,duration:D(1,.16),ease:'power2.inOut'},T(1,.67))
  show('.bd-upper-abc,.bd-upper-label',1,.84)
  hide('.bd-up-a,.bd-up-b',1,.84)
  hide('.bd-up-a,.bd-up-b',2,.01);show('.bd-down-a,.bd-down-b',2,.03)
  tl.to(q('.bd-down-a'),{x:28,y:18,duration:D(2,.22),ease:'power2.inOut'},T(2,.14))
  tl.to(q('.bd-down-b'),{y:18,duration:D(2,.22),ease:'power2.inOut'},T(2,.4))
  show('.bd-lower,.bd-lower-label',2,.68)
  hide('.bd-down-a,.bd-down-b',2,.77)
  hide('.bd-upper-label,.bd-lower-label,.bd-down-a,.bd-down-b',3,.01)
  show('.bd-ambient',3,.25)
  return tl
})
