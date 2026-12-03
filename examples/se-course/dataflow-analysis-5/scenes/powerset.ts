import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'
import { lattice, POS, ring, SETS } from './lattice.ts'

const WORDS={base:'Base set {a,b,c}',all:'Every subset',power:'P({a,b,c})',order:'Subset order ⊆',example:'{a} ⊆ {a,b}',full:'{a,b} ⊆ {a,b,c}',incomparable:'{a} and {b}',neither:'Neither contains the other'}

export default gsapScene(ctx=>{
  const token=(cls:string,index:number)=>{const p=POS[index]!;return `<circle class="${cls}" cx="${p.x}" cy="${p.y}" r="1.1" fill="${ROLE.accent}"/>`}
  frame(ctx.root,
    lattice('pw')+
    group('pw-intro',text(7,12,WORDS.base,'df5-heavy',TYPE.body)+text(7,27,WORDS.all,'df5-muted',TYPE.body)+text(7,41,WORDS.power,'df5-accent',TYPE.lead))+
    group('pw-order-name',text(7,59,WORDS.order,'',TYPE.body))+
    group('pw-comparison',text(7,12,WORDS.example,'df5-first',TYPE.body)+text(7,24,WORDS.full,'df5-first',TYPE.body))+
    group('pw-incomparable',text(7,12,WORDS.incomparable,'df5-heavy',TYPE.body)+text(7,25,WORDS.neither,'df5-muted',TYPE.small))+
    ring(1,'pw-ring-a',ROLE.first)+ring(2,'pw-ring-b',ROLE.second)+ring(4,'pw-ring-ab',ROLE.accent)+ring(7,'pw-ring-all',ROLE.accent)+
    token('pw-walker',1))
  const{tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.pw-intro,.pw-order-name,.pw-comparison,.pw-incomparable,.pw-ring-a,.pw-ring-b,.pw-ring-ab,.pw-ring-all,.pw-walker')
  ctx.gsap.set(q('.pw-edges path'),{drawSVG:'0%'})
  SETS.forEach((_,i)=>{hideAtStart(`.pw-n-${i}`);show(`.pw-n-${i}`,0,.04+i*.09)})
  show('.pw-intro',0,.03)
  tl.to(q('.pw-edges path'),{drawSVG:'100%',duration:.8,stagger:.06,ease:'power2.inOut'},T(1,.12))
  show('.pw-order-name',1,.74)
  hide('.pw-intro',2,.01);show('.pw-comparison',2,.18);show('.pw-ring-a',2,.12);show('.pw-walker',2,.15)
  tl.to(q('.pw-walker'),{y:-20,duration:D(2,.23),ease:'power2.inOut'},T(2,.26));show('.pw-ring-ab',2,.5)
  tl.to(q('.pw-walker'),{x:28,y:-39,duration:D(2,.23),ease:'power2.inOut'},T(2,.57));show('.pw-ring-all',2,.82)
  hide('.pw-walker',2,.83)
  hide('.pw-comparison,.pw-ring-ab,.pw-ring-all,.pw-walker',3,.01)
  show('.pw-ring-b',3,.24);show('.pw-incomparable',3,.45)
  return tl
})
