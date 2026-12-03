import { gsapScene } from '@lincyaw/addon-motion/scene'
import { BLOCKS, ROUNDS, setLabel } from './data.ts'
import { frame, text, rect, group, chip, arrow, TYPE, ROLE, tools } from './kit.ts'

const b4=BLOCKS.find(b=>b.id==='B4')!,final=ROUNDS[2]!
const WORDS={block:'B4',code:b4.code,ask:'At IN[B4], which old value is live?',x:'old x',y:'old y',xAnswer:'x is overwritten.',yAnswer:'y is read.',input:`IN[B4] ${setLabel(final.input.B4!)}`,rules:['Successor union','Remove def','Add use','Repeat until stable'],reuse:'Reuse a register holding a dead value.',oldX:'x',oldY:'y'}
export default gsapScene(ctx=>{
 frame(ctx.root,text(80,7,WORDS.ask,'df-heavy',TYPE.lead,'middle')+
 rect(61,19,38,23,'')+text(64,25,WORDS.block,'df-muted',TYPE.small)+WORDS.code.map((s,i)=>text(66,32+i*6,s,'df-mono',TYPE.lead)).join('')+
 chip(20,22,WORDS.oldX,'tk-x',ROLE.concrete,10)+text(18,41,WORDS.x,'df-muted',TYPE.small)+
 chip(127,22,WORDS.oldY,'tk-y',ROLE.concrete,10)+text(125,41,WORDS.y,'df-muted',TYPE.small)+
 arrow('M32 26H59',59,26,'tk-x-path',ROLE.line,'right')+group('tk-y-path', `<path d="M126 35H101M103 33.7L101 35L103 36.3" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`)+
 group('tk-answer',text(18,52,WORDS.xAnswer,'df-danger',TYPE.body)+text(108,52,WORDS.yAnswer,'df-accent',TYPE.body)+text(80,66,WORDS.input,'df-accent df-heavy',TYPE.lead,'middle'))+
 group('tk-rules',WORDS.rules.map((s,i)=>group(`tk-rule-${i}`,rect(4+i*39,19,35,15,'')+text(21.5+i*39,28,s,'df-heavy',TYPE.small,'middle'))).join('')+
 [0,1,2].map(i=>arrow(`M${39+i*39} 26.5H${43+i*39}`,43+i*39,26.5,`tk-rule-edge-${i}`,ROLE.accent,'right')).join('')+
 text(80,53,WORDS.reuse,'df-accent',TYPE.lead,'middle')))
 const clock=tools(ctx),{q,tl,T}=clock
 ctx.gsap.set(q('.tk-answer,.tk-rules'),{opacity:0})
 tl.to(q('.tk-x'),{x:25,y:0,duration:.6,ease:'power2.inOut'},T(1,.08))
 tl.to(q('.tk-x'),{opacity:.15,duration:.3},T(1,.31))
 tl.to(q('.tk-y'),{x:-26,y:9,duration:.6,ease:'power2.inOut'},T(1,.37))
 tl.to(q('.tk-answer'),{opacity:1,duration:.4},T(1,.65))
 // Carry the answered block into the final rule sequence by clearing the question first.
 tl.to(q('.df-frame > text,.df-frame > rect,.tk-x,.tk-y,.tk-x-path,.tk-y-path,.tk-answer'),{opacity:0,duration:.24},T(2,.02))
 tl.to(q('.tk-rules'),{opacity:1,duration:.3},T(2,.18))
 ctx.gsap.set(q('.tk-rule-edge-0,.tk-rule-edge-1,.tk-rule-edge-2'),{opacity:0})
 for(let i=0;i<3;i++)tl.to(q(`.tk-rule-edge-${i}`),{opacity:1,duration:.3},T(2,.35+i*.15))
 return tl
})
