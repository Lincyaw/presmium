import { gsapScene } from '@lincyaw/addon-motion/scene'
import { cfg, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'
import { BLOCKS, setLabel } from './data.ts'

const WORDS={head:'Block-local facts',block:'B',use:'use_B',def:'def_B',read:'Read before definition',b2:'m is defined before its read',b3:'x is read, then defined',rows:BLOCKS.map(b=>({id:b.id,use:setLabel(b.use),def:setLabel(b.def)}))}
export default gsapScene(ctx=>{
 const {root,gsap,color}=ctx
 const xs={b:101,use:115,def:139}
 frame(root,cfg()+text(101,7,WORDS.head,'df-heavy',TYPE.body)+
  text(xs.b,17,WORDS.block,'df-muted',TYPE.small)+text(xs.use,17,WORDS.use,'df-muted',TYPE.small)+text(xs.def,17,WORDS.def,'df-muted',TYPE.small)+
  WORDS.rows.map((r,i)=>group('bs-row bs-'+r.id,
   rect(98,21+i*8,60,7.5,'',ROLE.surface)+text(xs.b,26.3+i*8,r.id,'df-mono',TYPE.small)+text(xs.use,26.3+i*8,r.use,'df-mono',TYPE.small)+text(xs.def,26.3+i*8,r.def,'df-mono',TYPE.small))).join('')+
  group('bs-note-b2',text(100,69,WORDS.b2,'df-accent',TYPE.small))+
  group('bs-note-b3',text(100,69,WORDS.b3,'df-accent',TYPE.small))+
  `<circle class="bs-fact" cx="94" cy="15" r="1.1" fill="${ROLE.abstract}"/>`,
 )
 const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
 hideAtStart('.bs-row,.bs-note-b2,.bs-note-b3,.bs-fact')
 for(const [i,b] of BLOCKS.entries()){
  if(i>0)tl.to(q('.g-box-'+BLOCKS[i-1]!.id),{stroke:color('line-strong'),duration:D(i,.13)},T(i,.02))
  tl.to(q('.g-box-'+b.id),{stroke:color('accent'),duration:D(i,.13)},T(i,.04))
  // A local fact travels out of the selected block into its persistent table row.
  const startY={B1:15,B2:34,B3:53,B4:53,B5:66}[b.id]!
  tl.set(q('.bs-fact'),{attr:{cx:94,cy:startY},opacity:1},T(i,.21))
  tl.to(q('.bs-fact'),{attr:{cx:101,cy:24.5+i*8},duration:D(i,.21),ease:'power2.inOut'},T(i,.24))
  tl.to(q('.bs-fact'),{opacity:0,duration:D(i,.08)},T(i,.47))
  show('.bs-'+b.id,i,.54)
 }
 show('.bs-note-b2',1,.7);hide('.bs-note-b2',2,.01)
 show('.bs-note-b3',2,.7);hide('.bs-note-b3',3,.01)
 return tl
})
