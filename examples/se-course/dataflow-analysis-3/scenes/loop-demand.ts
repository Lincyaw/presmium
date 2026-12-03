import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROUNDS, TRACE, BLOCKS, setLabel } from './data.ts'
import { cfg, frame, group, text, TYPE, ROLE, tools } from './kit.ts'
import { focusMarkup, focusBlock, packet } from './iteration-view.ts'

const first=ROUNDS[0]!,second=TRACE[7]!,b4=BLOCKS.find(b=>b.id==='B4')!
const WORDS={
 source:'Successor demand',b2:`IN[B2] ${setLabel(first.input.B2!)}`,b5:`IN[B5] ${setLabel(first.input.B5!)}`,
 union:'OUT[B4] = successor union',oldOut:`OUT[B4] ${setLabel(first.output.B4!)}`,oldIn:`IN[B4] ${setLabel(first.input.B4!)}`,
 before:'End of sweep 1',follow:'Follow k backwards.',newOut:`OUT[B4] ${setLabel(second.output.B4!)}`,def:`def_B4 ${setLabel(b4.def)}`,
 operation:'Remove x; add local y.',newIn:`IN[B4] ${setLabel(second.input.B4!)}`,new:'k is newly live.',k:'k',x:'x',y:'y'
}
export default gsapScene(ctx=>{
 frame(ctx.root,cfg()+focusMarkup()+
 text(101,7,WORDS.source,'df-heavy',TYPE.body)+text(101,15,WORDS.b2,'df-mono',TYPE.small)+text(101,22,WORDS.b5,'df-mono',TYPE.small)+text(101,31,WORDS.union,'df-muted',TYPE.small)+
 group('ld-old',text(101,42,WORDS.oldOut,'',TYPE.small)+text(101,51,WORDS.oldIn,'',TYPE.small))+
 group('ld-before',text(101,68,WORDS.before,'df-muted',TYPE.small))+
 group('ld-follow',text(101,68,WORDS.follow,'df-accent',TYPE.small))+
 group('ld-out',text(101,42,WORDS.newOut,'df-heavy',TYPE.small)+text(101,51,WORDS.def,'df-muted',TYPE.small))+
 group('ld-operation',text(101,68,WORDS.operation,'df-accent',TYPE.small))+
 group('ld-result',text(101,66,WORDS.newIn,'df-accent df-heavy',TYPE.small)+text(101,74,WORDS.new,'df-ok',TYPE.small))+
 `<path class="ld-loop" d="M27 29L24 28C1 25 -1 53 7 53L5 60L24 60.5" fill="none" stroke="${ROLE.abstract}" stroke-width=".8"/>`+
 `<path class="ld-out-head" d="M12.8 58.9L15 60.3L12.6 61.5" fill="none" stroke="${ROLE.abstract}" stroke-width=".8"/>`+
 `<path class="ld-through" d="M24 60.5C0 65 0 42 24 45" fill="none" stroke="${ROLE.abstract}" stroke-width=".8"/>`+
 `<path class="ld-in-head" d="M9.6 45.5L12.5 45.9L10.5 48.1" fill="none" stroke="${ROLE.abstract}" stroke-width=".8"/>`+
 packet('ld-k',WORDS.k))
 const clock=tools(ctx),{q,tl,T}=clock
 ctx.gsap.set(q('.it-focus,.ld-follow,.ld-out,.ld-operation,.ld-result,.ld-out-head,.ld-in-head'),{opacity:0})
 ctx.gsap.set(q('.ld-loop,.ld-through'),{drawSVG:'0%'});ctx.gsap.set(q('.ld-k'),{x:27,y:29})
 focusBlock(clock,'B2',0,.08)
 tl.to(q('.ld-before'),{opacity:0,duration:.15},T(1,0))
 tl.to(q('.ld-k'),{motionPath:{path:'M27 29L24 28C1 25 -1 53 7 53L5 60L24 60.5',alignOrigin:[.5,.5]},duration:.85,ease:'power2.inOut'},T(1,.16))
 tl.to(q('.ld-loop'),{drawSVG:'100%',duration:.85,ease:'power2.inOut'},T(1,.16))
 // Keep the control-flow curve neutral; hide its head while the demand
 // follows its own explicit reverse arrow into OUT.
 tl.to(q('.g-loop .df-head'),{opacity:0,duration:.25},T(1,.12))
 tl.to(q('.ld-out-head'),{opacity:1,duration:.2},T(1,.45))
 focusBlock(clock,'B4',1,.46)
 tl.to(q('.ld-follow'),{opacity:1,duration:.3},T(1,.58))
 tl.to(q('.ld-follow,.ld-old'),{opacity:0,duration:.15},T(2,.03))
 tl.to(q('.ld-out'),{opacity:1,duration:.35},T(2,.18))
 tl.to(q('.ld-operation'),{opacity:1,duration:.3},T(2,.43))
 tl.to(q('.ld-operation'),{opacity:0,duration:.15},T(3,0))
 tl.to(q('.ld-k'),{motionPath:{path:'M24 60.5C0 65 0 42 24 45',alignOrigin:[.5,.5]},duration:.8,ease:'power2.inOut'},T(3,.17))
 tl.to(q('.ld-through'),{drawSVG:'100%',duration:.8,ease:'power2.inOut'},T(3,.17))
 tl.to(q('.ld-in-head'),{opacity:1,duration:.2},T(3,.45))
 tl.to(q('.ld-result'),{opacity:1,duration:.35},T(3,.55))
 return tl
})
