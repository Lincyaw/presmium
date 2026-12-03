import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cfg, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS={structure:'Possible control flow',fork:'B2 → B4 or B3',join:'B4 or B3 → B5',loop:'B4 → B2',order:'Backward sweep',steps:['B5','B3','B4','B2','B1'],boundary:'IN[exit] = ∅',repeat:'Revisit the loop',control:'Control flow',demand:'Future demand'}
export default gsapScene(ctx=>{
 const {root,gsap,color}=ctx
 frame(root,cfg()+
  group('cg-summary',text(102,9,WORDS.structure,'df-muted',TYPE.small))+
  group('cg-structure',text(102,19,WORDS.fork,'df-mono',TYPE.small)+text(102,28,WORDS.join,'df-mono',TYPE.small)+text(102,37,WORDS.loop,'df-mono df-accent',TYPE.small))+
  group('cg-loop-note',text(102,48,WORDS.repeat,'df-accent',TYPE.body))+
  group('cg-order',rect(100,7,57,63)+text(104,16,WORDS.order,'df-heavy',TYPE.body)+WORDS.steps.map((s,i)=>text(108,26+i*7,s,'cg-order-'+s+' df-mono',TYPE.body)).join('')+text(104,65,WORDS.boundary,'df-mono df-muted',TYPE.small))+
  `<circle class="cg-cursor" cx="103" cy="24.8" r="1.1" fill="${ROLE.accent}"/>`+
  group('cg-demand',`<path d="M50 62V59M50 60L48.6 62M50 60L51.4 62" stroke="${ROLE.abstract}" stroke-width=".7" fill="none"/>`),
 )
 const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
 hideAtStart('.cg-structure,.cg-loop-note,.cg-order,.cg-cursor,.cg-demand')
 gsap.set(q('.g-edge'),{opacity:.28})
 show('.cg-structure',1,.04)
 for(const [s,f] of [['.g-24,.g-23',.12],['.g-45,.g-35',.37],['.g-loop',.62]] as const)
  tl.to(q(s),{opacity:1,duration:D(1,.14)},T(1,f))
 tl.to(q('.g-loop path'),{stroke:color('accent'),duration:D(1,.14)},T(1,.62))
 show('.cg-loop-note',1,.8)
 hide('.cg-summary,.cg-structure,.cg-loop-note',2,.01)
 show('.cg-order',2,.11);show('.cg-cursor,.cg-demand',2,.24)
 for(const [i,id] of WORDS.steps.entries()){
  const t=T(2,.28+i*.12)
  tl.to(q('.cg-cursor'),{attr:{cy:24.8+i*7},duration:.28,ease:'power2.inOut'},t)
  tl.to(q('.g-box-'+id),{stroke:color('accent'),duration:.2},t)
  if(i<4)tl.to(q('.g-box-'+id),{stroke:color('line-strong'),duration:.2},T(2,.28+(i+1)*.12))
 }
 return tl
})
