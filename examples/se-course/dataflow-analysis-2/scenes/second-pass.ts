import { gsapScene } from '@lincyaw/addon-motion/scene'
import { after, bits, PASSES, type Block } from './data.ts'
import { cfg, frame, group, outTable, POS, ROLE, text, tools, TYPE } from './kit.ts'

const VISITS=[{block:'B2',n:7,note:'OUT[B2] + D5, D6',path:[[6,54.5],[2,54.5],[2,33.5],[28,33.5]]},{block:'B3',n:8,note:'OUT[B3] + D6',path:[[52,40],[52,44],[66,44],[66,48]]},{block:'B4',n:9,note:'IN[B4] + D5, D6; OUT unchanged',path:[[36,40],[36,44],[22,44],[22,48]]},{block:'B5',n:10,note:'B5: IN and OUT unchanged',path:[[66,61],[66,64],[52,64],[52,67]]}] as const
export default gsapScene(ctx => {
  const p=POS.B2
  frame(ctx.root,cfg()+text(94,6,'Pass 2','rd-accent rd-heavy',TYPE.lead)+outTable(PASSES[1]!.outgoing,'sp-table',94,25)+
    `<rect class="sp-focus" x="${p.x-1}" y="${p.y-1}" width="${p.w+2}" height="${p.h+2}" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`+
    '<circle class="sp-packet" cx="0" cy="0" r=".8" fill="var(--pm-color-accent)"/>'+
    VISITS.map((v,k)=>group(`sp-note sp-n${k}`,text(94,71,v.note,k<2?'rd-ok':'rd-muted',TYPE.body))).join(''))
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.sp-packet, .sp-note')
  VISITS.forEach((v,k)=>{
    const block:Block=v.block,p=POS[block],path=v.path
    if(k)hide(`.sp-n${k-1}`,k,0)
    tl.to(q('.sp-focus'),{attr:{x:p.x-1,y:p.y-1,width:p.w+2,height:p.h+2},duration:D(k,.12),ease:'power2.inOut'},T(k,.03))
    tl.set(q('.sp-packet'),{x:path[0][0],y:path[0][1]},T(k,.08))
    show('.sp-packet',k,.09)
    path.slice(1).forEach((point,i)=>tl.to(q('.sp-packet'),{x:point[0],y:point[1],duration:D(k,.10),ease:'none'},T(k,.13+i*.10)))
    hide('.sp-packet',k,.48)
    const row=q(`.sp-table .out-${block} text`),value=row[1]
    if(value)tl.set(value,{text:{value:bits(after(v.n).outgoing[block])},fill:ctx.color(k<2?'ok':'ink')},T(k,.52))
    show(`.sp-n${k}`,k,.55)
  })
  return tl
})
