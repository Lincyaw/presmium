import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORD={tuple:'Two coordinates from P({a,b,c})',first:'Coordinate 1',second:'Coordinate 2',order:'Order: compare every coordinate',incomparable:'These two tuples are incomparable',join:'Join: combine matching coordinates',meet:'Meet: combine matching coordinates',joinResult:'({a,b}, {c})',meetResult:'(∅, ∅)',complete:'Complete factors → complete product'}
const cell=(x:number,y:number,s:string,cls:string,role:string)=>group(cls,`<rect x="${x-18}" y="${y-5}" width="36" height="10" rx="2" fill="${ROLE.surface}" stroke="${role}" stroke-width=".5"/>`+text(x,y+1.3,s,'',TYPE.lead,'middle'))

export default gsapScene(ctx=>{
  frame(ctx.root,text(80,7,WORD.tuple,'df5-muted',TYPE.small,'middle')+
    text(55,17,WORD.first,'df5-first',TYPE.body,'middle')+text(115,17,WORD.second,'df5-second',TYPE.body,'middle')+
    text(10,30,'x =','',TYPE.lead)+text(10,48,'y =','',TYPE.lead)+
    cell(55,29,'{a}','pr-a',ROLE.first)+cell(115,29,'∅','pr-zero',ROLE.second)+cell(55,47,'{b}','pr-b',ROLE.first)+cell(115,47,'{c}','pr-c',ROLE.second)+
    group('pr-order',text(55,40,'∥','df5-warn',TYPE.body,'middle')+text(115,40,'⊆','df5-ok',TYPE.body,'middle')+text(80,64,WORD.order,'',TYPE.body,'middle')+text(80,73,WORD.incomparable,'df5-warn',TYPE.small,'middle'))+
    group('pr-join-label',text(80,63,WORD.join,'df5-muted',TYPE.small,'middle'))+
    group('pr-meet-label',text(80,63,WORD.meet,'df5-muted',TYPE.small,'middle'))+
    group('pr-join-result',text(80,74,WORD.joinResult,'df5-heavy',TYPE.lead,'middle'))+
    group('pr-meet-result',text(80,74,WORD.meetResult,'df5-heavy',TYPE.lead,'middle'))+
    group('pr-complete',rect(14,59,132,16)+text(80,69,WORD.complete,'df5-heavy',TYPE.lead,'middle'))+
    `<circle class="pr-t1a" cx="32" cy="29" r="1.6" fill="${ROLE.first}"/><circle class="pr-t1b" cx="32" cy="47" r="1.6" fill="${ROLE.first}"/><circle class="pr-t2a" cx="138" cy="29" r="1.6" fill="${ROLE.second}"/><circle class="pr-t2b" cx="138" cy="47" r="1.6" fill="${ROLE.second}"/>`)
  const{tl,q,T,D,hideAtStart,show,hide,move}=tools(ctx)
  hideAtStart('.pr-order,.pr-join-label,.pr-meet-label,.pr-join-result,.pr-meet-result,.pr-complete,.pr-t1a,.pr-t1b,.pr-t2a,.pr-t2b')
  tl.to(q('.pr-a rect,.pr-b rect'),{attr:{'stroke-width':1},duration:D(1,.15)},T(1,.05))
  tl.to(q('.pr-zero rect,.pr-c rect'),{attr:{'stroke-width':1},duration:D(1,.15)},T(1,.32))
  show('.pr-order',1,.64)
  hide('.pr-order',2,.02);show('.pr-join-label',2,.20)
  tl.fromTo(q('.pr-t1a,.pr-t1b,.pr-t2a,.pr-t2b'),{opacity:0},{opacity:1,duration:D(2,.15),immediateRender:false},T(2,.26))
  move('.pr-t1a',23,25,2,.40);move('.pr-t1b',23,7,2,.40)
  move('.pr-t2a',-23,25,2,.40);move('.pr-t2b',-23,7,2,.40)
  hide('.pr-t1a,.pr-t1b,.pr-t2a,.pr-t2b',2,.68);show('.pr-join-result',2,.76)
  hide('.pr-join-label,.pr-join-result',3,.02);show('.pr-meet-label',3,.22)
  // Return the hidden carriers to their input rows before demonstrating meet.
  tl.set(q('.pr-t1a,.pr-t1b,.pr-t2a,.pr-t2b'),{x:0,y:0,opacity:0},T(3,.18))
  tl.fromTo(q('.pr-t1a,.pr-t1b,.pr-t2a,.pr-t2b'),{opacity:0},{opacity:1,duration:D(3,.15),immediateRender:false},T(3,.28))
  move('.pr-t1a',23,25,3,.43);move('.pr-t1b',23,7,3,.43)
  move('.pr-t2a',-23,25,3,.43);move('.pr-t2b',-23,7,3,.43)
  hide('.pr-t1a,.pr-t1b,.pr-t2a,.pr-t2b',3,.69);show('.pr-meet-result',3,.77)
  hide('.pr-meet-label,.pr-meet-result',4,.02);show('.pr-complete',4,.32)
  return tl
})
