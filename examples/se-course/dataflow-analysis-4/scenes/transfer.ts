import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const fact=(cls:string,x:number,y:number,s:string,role:string)=>group(cls,`<rect x="${x}" y="${y}" width="25" height="8" rx="1" fill="${ROLE.surface}" stroke="${role}" stroke-width=".6"/>`+text(x+12.5,y+5.5,s,'df-mono',TYPE.body,'middle'))
export default gsapScene(ctx=>{
  frame(ctx.root,
    text(17,15,'IN[B]','df-muted',TYPE.body)+text(17,62,'OUT[B]','df-muted',TYPE.body)+
    group('tf-statement',rect(53,28,54,14)+text(80,37,'a = x op y','df-mono',TYPE.lead,'middle'))+
    arrow('M80 20V28',80,28,'tf-in')+arrow('M80 42V54',80,54,'tf-out')+
    rect(53,54,54,14)+
    group('tf-kill-tray',rect(117,28,36,21)+text(135,34,'kill','df-danger',TYPE.body,'middle'))+
    group('tf-kill-note',text(135,55,'involves a','df-danger',TYPE.small,'middle'))+
    // Moving facts are painted above the receiving tray, so their arrival stays visible.
    fact('tf-old',67.5,9,'a+b',ROLE.warn)+
    fact('tf-new',67.5,44,'x op y',ROLE.ok)+
    group('tf-gen-label',text(28,48,'gen','df-ok',TYPE.body))+
    group('tf-eq',text(80,73,'OUT[B] = genB ∪ (IN[B] − killB)','df-mono',TYPE.lead,'middle'))+
    group('tf-assigned',`<rect x="66.5" y="32" width="4" height="7" fill="none" stroke="${ROLE.danger}" stroke-width=".6"/>`))
  const {tl,q,T,D,hideAtStart,show,move}=tools(ctx)
  hideAtStart('.tf-kill-tray,.tf-kill-note,.tf-new,.tf-gen-label,.tf-eq,.tf-assigned')
  show('.tf-assigned,.tf-kill-tray',1,.07)
  move('.tf-old',55,29,1,.27);show('.tf-kill-note',1,.61)
  // The generated fact appears only after evaluating the right-hand side.
  show('.tf-gen-label',2,.08);show('.tf-new',2,.21)
  move('.tf-new',0,13,2,.43)
  show('.tf-eq',3,.12)
  tl.to(q('.tf-statement rect'),{stroke:ctx.color('accent'),duration:D(3,.18)},T(3,.36))
  return tl
})
